import { DEG2RAD } from 'three/src/math/MathUtils.js';
import { DevelopmentModule, DevelopmentState } from '@/sim/buildings/modules/development';
import { Building } from '../building.js';
import type { City } from '@/sim/city.js';
import { Mesh } from 'three';

/**
 * Represents a zoned building such as residential, commercial or industrial
 */
export class Zone extends Building {
    /**
     * The mesh style to use when rendering
     */
    style = ['A', 'B', 'C'][Math.floor(3 * Math.random())];

    /**
     * @type {DevelopmentModule}
     */
    development: DevelopmentModule = new DevelopmentModule(this);

    constructor(x = 0, y = 0) {
        super(x, y);

        this.name = 'Zone';
        this.power.required = 10;

        // Randomize the building rotation
        this.rotation.y = 90 * Math.floor(4 * Math.random()) * DEG2RAD;
    }

    refreshView() {
        let modelName;
        switch (this.development.state) {
            case DevelopmentState.underConstruction:
            case DevelopmentState.undeveloped:
                modelName = 'under-construction';
                break;
            default:
                modelName = `${this.type}-${this.style}${this.development.level}`;
                break;
        }

        let mesh = window.assetManager.getModel(modelName, this);

        // Tint building a dark color if it is abandoned
        if (this.development.state === DevelopmentState.abandoned) {
            mesh.traverse((obj) => {
                if (obj instanceof Mesh) {
                    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
                    materials.forEach((material) => {
                        material.color.setHex(0x707070);
                    });
                }
            });
        }

        this.setMesh(mesh);
    }

    simulate(city: City) {
        super.simulate(city);
        this.development.simulate(city);
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        let html = super.toHTML();
        html += this.development.toHTML();
        return html;
    }
}