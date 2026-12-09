import { AmbientLight, BoxGeometry, DirectionalLight, Mesh, MeshBasicMaterial, PCFShadowMap, Raycaster, RepeatWrapping, Scene, Vector2, WebGLRenderer, type Object3DEventMap } from 'three'
import { AssetManager } from './assets/assetManager'
import { CameraManager } from './camera'
import { InputManager } from './input'
import { City } from './sim/city'
import { SimObject } from './sim/simObject'
import { CITY_SIZE } from './lib/constants'

/** 
 * Manager for the Three.js scene. Handles rendering of a `City` object
 */
export class Game {
    /**
     * @type {City}
     */
    city!: City
    /**
     * Object that currently hs focus
     * @type {SimObject | null}
     */
    focusedObject: SimObject | null = null
    /**
     * Class for managing user input
     * @type {InputManager}
     */
    inputManager: InputManager
    /**
     * Object that is currently selected
     * @type {SimObject | null}
     */
    selectedObject: SimObject | null = null

    renderer: WebGLRenderer
    scene: Scene<Object3DEventMap>
    cameraManager: CameraManager
    renderTarget: HTMLDivElement
    raycaster: Raycaster
    isPaused: boolean = false
    activeToolId?: string
    onCityUpdate: (city: City) => void
    updateInfoPanel: (obj: SimObject | null) => void
    #disposed = false
    #simulationInterval: ReturnType<typeof setInterval> | null = null
    #boundOnResize = this.onResize.bind(this)

    constructor(renderTarget: HTMLDivElement, onCityUpdate: (city: City) => void, updateInfoPanel: (obj: SimObject | null) => void) {
        this.renderTarget = renderTarget
        this.onCityUpdate = onCityUpdate
        this.updateInfoPanel = updateInfoPanel

        this.renderer = new WebGLRenderer({ antialias: true })
        this.scene = new Scene()

        this.inputManager = new InputManager(this.renderTarget)
        this.cameraManager = new CameraManager(this.renderTarget)

        // Configure the renderer
        this.renderer.setSize(this.renderTarget.clientWidth, this.renderTarget.clientHeight)
        this.renderer.setClearColor(0x000000, 0)
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = PCFShadowMap

        // Add the renderer to the DOM
        this.renderTarget.appendChild(this.renderer.domElement)

        // Variables for object selection
        this.raycaster = new Raycaster()

        /**
         * Global instance of the asset manager
         */
        window.assetManager = new AssetManager(() => {
            if (this.#disposed) return

            this.city = new City(CITY_SIZE)
            this.initialize(this.city)
            this.start()
            this.#simulationInterval = setInterval(() => this.simulate(), 1000)
            this.onCityUpdate(this.city)
        })

        window.addEventListener('resize', this.#boundOnResize, false)
    }

    /**
     * Initalizes the scene, clearing all existing assets
     */
    initialize(city: City) {
        this.scene.clear()
        this.scene.add(city)
        this.#setupLights()
        this.#setupGrid(city)
    }

    #setupGrid(city: City) {
        // Add the grid
        const gridMaterial = new MeshBasicMaterial({
            color: 0x000000,
            map: window.assetManager.textures['grid'],
            transparent: true,
            opacity: 0.2
        })
        if (gridMaterial.map) {
            gridMaterial.map.repeat = new Vector2(city.size, city.size)
            gridMaterial.map.wrapS = RepeatWrapping
            gridMaterial.map.wrapT = RepeatWrapping
        }
        const grid = new Mesh(
            new BoxGeometry(city.size, 0.1, city.size),
            gridMaterial
        )
        grid.position.set(city.size / 2 - 0.5, -0.04, city.size / 2 - 0.5)
        this.scene.add(grid)
    }

    /**
     * Setup the lights for the scene
     */
    #setupLights() {
        const sun = new DirectionalLight(0xffffff, 2)
        sun.position.set(-10, 20, 0)
        sun.castShadow = true
        sun.shadow.camera.left = -20
        sun.shadow.camera.right = 20
        sun.shadow.camera.top = 20
        sun.shadow.camera.bottom = -20
        sun.shadow.mapSize.width = 2048
        sun.shadow.mapSize.height = 2048
        sun.shadow.camera.near = 10
        sun.shadow.camera.far = 50
        sun.shadow.normalBias = 0.01
        this.scene.add(sun)
        this.scene.add(new AmbientLight(0xffffff, 0.5))
    }

    /**
     * Starts the renderer
     */
    start() {
        this.renderer.setAnimationLoop(this.draw.bind(this))
    }

    /**
     * Stops the renderer
     */
    stop() {
        this.renderer.setAnimationLoop(null)
    }

    /**
     * Render the contents of the scene
     */
    draw() {
        this.city.draw()
        this.updateFocusedObject()

        if (this.inputManager.isLeftMouseDown) {
            this.useTool()
        }

        this.renderer.render(this.scene, this.cameraManager.camera)
    }

    /**
     * Moves the simulation forward by one step
     */
    simulate() {
        if (this.isPaused) return

        // Update the city data model first, then update the scene
        this.city.simulate(1)

        this.onCityUpdate(this.city)
        this.updateInfoPanel(this.selectedObject)
    }

    /**
     * Uses the currently active tool
     */
    useTool() {
        if (this.activeToolId)
            switch (this.activeToolId) {
                case 'select':
                    this.updateSelectedObject()
                    this.updateInfoPanel(this.selectedObject)
                    break
                case 'bulldoze':
                    if (this.focusedObject) {
                        const { x, y } = this.focusedObject
                        this.city.bulldoze(x, y)
                    }
                    break
                default:
                    if (this.focusedObject) {
                        const { x, y } = this.focusedObject
                        this.city.placeBuilding(x, y, this.activeToolId)
                    }
                    break
            }
    }

    /**
     * Sets the currently selected object and highlights it
     */
    updateSelectedObject() {
        if (this.selectedObject === this.focusedObject) return

        this.selectedObject?.setSelected(false)
        this.selectedObject = this.focusedObject
        this.selectedObject?.setSelected(true)
        this.updateInfoPanel(this.selectedObject)
    }

    /**
     * Sets the object that is currently highlighted
     */
    updateFocusedObject() {
        this.focusedObject?.setFocused(false)
        const newObject = this.#raycast()
        if (newObject !== this.focusedObject) {
            this.focusedObject = newObject
        }
        this.focusedObject?.setFocused(true)
    }

    /**
     * Gets the SimObject under the mouse cursor, or null if there is none
     */
    #raycast(): SimObject | null {
        const bounds = this.renderer.domElement.getBoundingClientRect()
        const coords = {
            x: ((this.inputManager.mouse.x - bounds.left) / bounds.width) * 2 - 1,
            y: -((this.inputManager.mouse.y - bounds.top) / bounds.height) * 2 + 1
        }
        const vector = new Vector2(coords.x, coords.y)

        this.raycaster.setFromCamera(vector, this.cameraManager.camera)

        const intersections = this.raycaster.intersectObjects(this.city.root.children, true)
        if (intersections.length > 0) {
            // The SimObject attached to the mesh is stored in the user data
            const selectedObject = intersections[0].object.userData
            return selectedObject instanceof SimObject ? selectedObject : null
        } else {
            return null
        }
    }

    /**
     * Resizes the renderer to fit the current game window
     */
    onResize() {
        this.cameraManager.resize()
        this.renderer.setSize(this.renderTarget.clientWidth, this.renderTarget.clientHeight)
    }

    dispose() {
        if (this.#disposed) return
        this.#disposed = true
        this.stop()
        if (this.#simulationInterval !== null) {
            clearInterval(this.#simulationInterval)
            this.#simulationInterval = null
        }
        window.removeEventListener('resize', this.#boundOnResize, false)
        this.inputManager.dispose()
        this.cameraManager.dispose()
        this.renderer.dispose()
        this.renderer.domElement.remove()
    }
}