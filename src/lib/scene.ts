import {
    type Object3DEventMap,
    Color,
    Scene,
    WebGLRenderer,
    BoxGeometry,
    Mesh,
    AmbientLight,
    DirectionalLight,
    Object3D,
    Raycaster,
    Vector2,
    MeshLambertMaterial,
    PCFSoftShadowMap,
    CameraHelper
} from 'three'
import type { City } from '@/@types/city'
import { createAssetInstance, terrainAssets } from './assets'
import { setupCamera } from './camera-manager'

const createScene = (renderTarget: React.RefObject<HTMLDivElement | null>, isLeftMouseDown: React.MutableRefObject<boolean>, isRightMouseDown: React.MutableRefObject<boolean>) => {
    const scene = new Scene()
    scene.background = new Color(0x777777)

    const cameraManager = setupCamera(renderTarget.current!, isLeftMouseDown, isRightMouseDown)

    const renderer = new WebGLRenderer({ antialias: true })
    renderer.setSize(renderTarget.current!.offsetWidth!, renderTarget.current!.offsetHeight!)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    renderTarget.current!.appendChild(renderer.domElement)

    const raycaster = new Raycaster()
    const mouse = new Vector2()

    let activeObject: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined = undefined
    let hoverObject: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined = undefined

    let terrainMeshes: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[][] = []
    let buildingMeshes: (Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | Mesh<BoxGeometry, MeshLambertMaterial[], Object3DEventMap> | undefined)[][] = []

    const initializeTerrain = (city: City) => {
        scene.clear()
        terrainMeshes = []
        buildingMeshes = []
        for (let x = 0; x < city.size; x++) {
            const col: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>[] = []
            for (let y = 0; y < city.size; y++) {
                const terrainId = city.tiles[x][y].terrainId
                // load the mesh/3D object corresponding to the tile at {x,y}
                // add that mesh to the scene & the meshes array
                // grass geometry
                const grassMesh = terrainAssets[terrainId](x, y)
                scene.add(grassMesh)
                col.push(grassMesh)
            }
            terrainMeshes.push(col)
            buildingMeshes.push([...Array(city.size)])
        }
        setupLightings(city.size)
    }

    const setupLightings = (mapSize: number) => {
        const center = (mapSize - 1) / 2
        // A diagonal view needs extra shadow-camera width to cover the map's corners.
        const shadowHalfSize = (mapSize * Math.SQRT2) / 2
        const sun = new DirectionalLight(0xffffff, 1)
        sun.position.set(center + mapSize, mapSize, center + mapSize)
        sun.target.position.set(center, 0, center)
        sun.castShadow = true
        sun.shadow.camera.left = -shadowHalfSize
        sun.shadow.camera.right = shadowHalfSize
        sun.shadow.camera.top = shadowHalfSize
        sun.shadow.camera.bottom = -shadowHalfSize
        sun.shadow.mapSize.width = 1024
        sun.shadow.mapSize.height = 1024
        sun.shadow.camera.near = 0.5
        sun.shadow.camera.far = mapSize * 3
        sun.shadow.camera.updateProjectionMatrix()
        scene.add(sun, sun.target)
        scene.add(new AmbientLight(0xffffff, 0.3))
        const helper = new CameraHelper(sun.shadow.camera)
        scene.add(helper)
    }

    const update = (city: City) => {
        for (let x = 0; x < city.size; x++) {
            for (let y = 0; y < city.size; y++) {
                const existingBuildingMesh = buildingMeshes[x][y]
                const tile = city.tiles[x][y]
                if (existingBuildingMesh && !tile.building) {
                    scene.remove(buildingMeshes[x][y] as Object3D<Object3DEventMap>)
                    buildingMeshes[x][y] = undefined
                }

                if (tile.building && tile.building.isUpdated) {
                    scene.remove(existingBuildingMesh as Object3D<Object3DEventMap>)
                    buildingMeshes[x][y] = createAssetInstance(tile.building.type!, x, y, tile.building)
                    // buildingMeshes[x][y]!.castShadow = true
                    // buildingMeshes[x][y]!.receiveShadow = true
                    scene.add(buildingMeshes[x][y] as Object3D<Object3DEventMap>)
                    tile.building.isUpdated = false
                }
            }
        }
    }

    const draw = () => renderer.render(scene, cameraManager.camera)

    const start = () => renderer.setAnimationLoop(draw)

    const stop = () => renderer.setAnimationLoop(null)

    // resize the renderer and update the camera aspect ratio when the window is resized
    const onResize = () => {
        if (!renderTarget.current) return
        cameraManager.camera.aspect = renderTarget.current.offsetWidth / renderTarget.current.offsetHeight
        cameraManager.camera.updateProjectionMatrix()
        renderer.setSize(renderTarget.current.offsetWidth!, renderTarget.current.offsetHeight!)
    }

    const setObjectEmissive = (object: Mesh, color: number) => {
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) {
            if (material instanceof MeshLambertMaterial) {
                material.emissive.setHex(color)
            }
        }
    }

    // SET THE HIGHLIGHTED OBJECT (HOVERED OVER) AND UNHIGHLIGHT THE PREVIOUSLY HIGHLIGHTED OBJECT
    const setHighlightedObject = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined) => {
        // if the hovered object is the same as the currently highlighted object, do nothing
        if (hoverObject === object) return
        // unhighlight the previously highlighted object, if any
        if (hoverObject && hoverObject !== activeObject) {
            setObjectEmissive(hoverObject, 0)
        }
        hoverObject = object
        // highlight the new object, if any
        if (hoverObject && hoverObject !== activeObject) {
            setObjectEmissive(hoverObject, 0x555555)
        }
    }

    const setActiveObject = (object: Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap> | undefined) => {
        // unhighlight the previously active object, if any
        if (activeObject) {
            setObjectEmissive(activeObject, 0)
        }
        activeObject = object
        // highlight the new active object, if any
        if (activeObject) {
            setObjectEmissive(activeObject, 0x555555)
        }
    }

    // gets the object under the mouse cursor, if any, and returns it. Otherwise, returns null.
    const getSelectedObject = (event: MouseEvent) => {
        // compute mouse position in normalized device coordinates (-1 to +1) for both components
        mouse.x = (event.clientX / renderer.domElement.clientWidth) * 2 - 1
        mouse.y = -(event.clientY / renderer.domElement.clientHeight) * 2 + 1
        // update the picking ray with the camera and mouse position
        raycaster.setFromCamera(mouse, cameraManager.camera)
        let intersection = raycaster.intersectObjects(scene.children, false)
        if (intersection.length > 0) {
            return intersection[0].object as Mesh<BoxGeometry, MeshLambertMaterial, Object3DEventMap>
        } else {
            return undefined
        }
    }

    return {
        scene,
        renderer,
        start,
        stop,
        onResize,
        cameraManager,
        initializeTerrain,
        update,
        getSelectedObject,
        setHighlightedObject,
        setActiveObject,
    }
}

export { createScene }