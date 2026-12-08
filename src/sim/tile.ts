import type { Building } from './buildings/building';
import type { City } from './city';
import { SimObject } from './simObject';

export class Tile extends SimObject {
    /**
     * The type of terrain
     * @type {string}
     */
    terrain: string = 'grass';
    /**
     * The building on this tile
     * @type {Building?}
     */
    #building: Building | null = null;

    constructor(x: number, y: number) {
        super(x, y);
        this.name = `Tile-${this.x}-${this.y}`;
    }

    /**
     * @type {Building}
     */
    get building() {
        return this.#building;
    }

    /**
     * @type {Building} value
     */
    setBuilding(value: Building | null) {
        // Remove and dispose resources for existing building
        if (this.#building) {
            this.#building.dispose();
            this.remove(this.#building);
        }

        this.#building = value;

        // Add to scene graph
        if (value && this.#building) {
            this.add(this.#building);
        }
    }

    refreshView(city: City) {
        this.building?.refreshView(city);
        if (this.building?.hideTerrain) {
            this.setMesh(null);
        } else {
            const mesh = window.assetManager.getModel(this.terrain, this);
            mesh.name = this.terrain;
            this.setMesh(mesh);
        }
    }

    simulate(city: City) {
        this.building?.simulate(city);
    }

    /**
     * Gets the Manhattan distance between two tiles
     * @param {Tile} tile 
     * @returns 
     */
    distanceTo(tile: Tile) {
        return Math.abs(this.x - tile.x) + Math.abs(this.y - tile.y);
    }

    /**
     * 
     * @returns {string} HTML representation of this object
     */
    toHTML(): string {
        let html = `
            <div class="info-heading">Tile</div>
            <span class="info-label">Coordinates </span>
            <span class="info-value">X: ${this.x}, Y: ${this.y}</span>
            <br>
            <span class="info-label">Terrain </span>
            <span class="info-value">${this.terrain}</span>
            <br>
        `;
        if (this.building) {
            html += this.building.toHTML();
        }
        return html;
    }
};