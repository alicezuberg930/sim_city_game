import { Mesh, Object3D, Vector3 } from "three";
import type { City } from "./city";

const SELECTED_COLOR = 0xaaaa55;
const HIGHLIGHTED_COLOR = 0x555555;

export class SimObject extends Object3D {
    /**
     * @type {THREE.Object3D?}
     */
    #mesh: Object3D | null = null;
    /**
     * World position of the object
     * @type {THREE.Vector3}
     */
    #worldPos: Vector3 = new Vector3();

    /**
     * @param {number} x The x-coordinate of the object 
     * @param {number} y The y-coordinate of the object
     */
    constructor(x: number = 0, y: number = 0) {
        super();
        this.name = 'SimObject';
        this.position.x = x;
        this.position.z = y;
    }

    get x() {
        this.getWorldPosition(this.#worldPos);
        return Math.floor(this.#worldPos.x);
    }

    get y() {
        this.getWorldPosition(this.#worldPos);
        return Math.floor(this.#worldPos.z);
    }

    /**
     * @type {THREE.Object3D?}
     */
    get mesh() {
        return this.#mesh;
    }

    /**
     * @type {THREE.Object3D?} value
     */
    setMesh(value: Object3D | null) {
        // Remove resources for existing mesh
        if (this.#mesh) {
            this.dispose();
            this.remove(this.#mesh);
        }

        this.#mesh = value;

        // Add to scene graph
        if (this.#mesh) {
            this.add(this.#mesh);
        }
    }

    /**
     * Updates the state of this object by one simulation step
     * @param {City} city
     */
    simulate(_city: City) {
        // Override in subclass
    }

    setSelected(value: boolean) {
        if (value) {
            this.#setMeshEmission(SELECTED_COLOR);
        } else {
            this.#setMeshEmission(0);
        }
    }

    setFocused(value: boolean) {
        if (value) {
            this.#setMeshEmission(HIGHLIGHTED_COLOR);
        } else {
            this.#setMeshEmission(0);
        }
    }

    /**
     * Sets the emission color of the mesh 
     * @param {number} color 
     */
    #setMeshEmission(color: number) {
        if (!this.mesh) return;
        this.mesh.traverse((obj) => {
            if (!(obj instanceof Mesh)) return;
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach((material) => {
                material.emissive.setHex(color);
            });
        });
    }

    /**
     * Handles any clean up needed before an object is removed
     */
    dispose() {
        if (!this.#mesh) return
        this.#mesh.traverse((obj) => {
            if (!(obj instanceof Mesh)) return;
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach((material) => material.dispose());
        })
    }
}