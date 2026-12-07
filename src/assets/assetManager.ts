import {
    Group,
    MathUtils,
    Mesh,
    MeshLambertMaterial,
    type Object3DEventMap,
    SRGBColorSpace,
    type Texture,
    type TextureEventMap,
    TextureLoader
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import models from './models'

export class AssetManager {
    private textureLoader = new TextureLoader()
    private modelLoader = new GLTFLoader()
    public modelCount: number
    public loadedModelCount: number
    public onLoad: () => void

    private textures = {
        'base': this.#loadTexture(`./textures/base.png`),
        'specular': this.#loadTexture(`./textures/specular.png`),
        'grid': this.#loadTexture(`./textures/grid.png`),
    }

    public statusIcons = {
        'no-power': this.#loadTexture(`./statusIcons/no-power.png`, true),
        'no-road-access': this.#loadTexture(`./statusIcons/no-road-access.png`, true)
    }

    private models: Record<string, Group<Object3DEventMap>> = {}

    sprites = {}

    constructor(onLoad: () => void) {
        this.modelCount = Object.keys(models).length
        this.loadedModelCount = 0
        for (const [name, meta] of Object.entries(models)) {
            this.#loadModel(name, meta)
        }
        this.onLoad = onLoad
    }

    /**
     * Returns a cloned copy of a mesh
     * @param {string} name The name of the mesh to retrieve
     * @param {Object} simObject The SimObject object that corresponds to this mesh
     * @param {boolean} transparent True if materials should be transparent. Default is false.
     * @returns {THREE.Mesh}
     */
    getModel(name: string, simObject: Object, transparent: boolean = false) {
        const mesh = this.models[name].clone()

        // Clone materials so each object has a unique material
        // This is so we can set the modify the texture of each
        // mesh independently (e.g. highlight on mouse over, abandoned buildings, etc.))
        mesh.traverse((obj) => {
            obj.userData = simObject
            if (obj instanceof Mesh) {
                obj.material = Array.isArray(obj.material)
                    ? obj.material.map((material) => material.clone())
                    : obj.material.clone()
                const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
                materials.forEach((material) => {
                    material.transparent = transparent
                })
            }
        })

        return mesh
    }

    /**
     * Loads the texture at the specified URL
     * @param {string} url 
     * @returns {THREE.Texture} A texture object
     */
    #loadTexture(url: string, flipY: boolean = false): Texture<HTMLImageElement, TextureEventMap> {
        const texture = this.textureLoader.load(url)
        texture.colorSpace = SRGBColorSpace
        texture.flipY = flipY
        return texture
    }

    /**
     * Load the 3D models
     * @param {string} url The URL of the model to load
     */
    #loadModel(name: string, {
        filename, scale = 1, rotation = 0, receiveShadow = true, castShadow = true
    }: {
        filename: string, scale?: number, rotation?: number, receiveShadow?: boolean, castShadow?: boolean
    }) {
        this.modelLoader.load(`./models/${filename}`, (glb) => {
            let mesh = glb.scene

            mesh.name = filename

            mesh.traverse((obj) => {
                if (obj instanceof Mesh) {
                    obj.material = new MeshLambertMaterial({
                        map: this.textures.base,
                        specularMap: this.textures.specular
                    })
                    obj.receiveShadow = receiveShadow
                    obj.castShadow = castShadow
                }
            })

            mesh.rotation.set(0, MathUtils.degToRad(rotation), 0)
            mesh.scale.set(scale / 30, scale / 30, scale / 30)

            this.models[name] = mesh

            // Once all models are loaded
            this.loadedModelCount++
            if (this.loadedModelCount == this.modelCount) {
                this.onLoad()
            }
        }, (xhr) => {
            console.log(`${name} ${(xhr.loaded / xhr.total) * 100}% loaded`)
        }, (error) => {
            console.error(error)
        })
    }
}