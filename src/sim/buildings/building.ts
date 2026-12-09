import { Sprite, SpriteMaterial } from 'three';
import { SimObject } from '@/sim/simObject';
import { BuildingStatus } from './buildingStatus';
import { PowerModule } from './modules/power';
import { RoadAccessModule } from './modules/roadAccess';
import type { City } from '@/sim/city';

export class Building extends SimObject {
    /**
     * The building type
     * @type {string}
     */
    type: string = 'building';
    /**
     * True if the terrain should not be rendered with this building type
     * @type {boolean}
     */
    hideTerrain: boolean = false;
    /**
     * @type {PowerModule}
     */
    power: PowerModule = new PowerModule(0);
    /**
     * @type {RoadAccessModule}
     */
    roadAccess: RoadAccessModule = new RoadAccessModule(this);
    /**
     * The current status of the building
     * @type {string}
     */
    status: string = BuildingStatus.Ok;
    /**
     * Icon displayed when building status
     * @type {Sprite}
     */
    #statusIcon: Sprite = new Sprite();

    constructor() {
        super();
        this.#statusIcon.visible = false;
        this.#statusIcon.material = new SpriteMaterial({ depthTest: false })
        this.#statusIcon.layers.set(1);
        this.#statusIcon.scale.set(0.5, 0.5, 0.5);
        this.add(this.#statusIcon);
    }

    /**
     * 
     * @param {*} status 
     */
    setStatus(status: string | null) {
        if (status !== this.status) {
            switch (status) {
                case BuildingStatus.NoPower:
                    this.#statusIcon.visible = true;
                    this.#statusIcon.material.map = window.assetManager.statusIcons['no-power'];
                    break;
                case BuildingStatus.NoRoadAccess:
                    this.#statusIcon.visible = true;
                    this.#statusIcon.material.map = window.assetManager.statusIcons['no-road-access'];
                    break;
                default:
                    this.#statusIcon.visible = false;
            }
        }
    }

    simulate(city: City) {
        super.simulate(city);

        this.power.simulate(city);
        this.roadAccess.simulate(city);

        if (!this.power.isFullyPowered) {
            this.setStatus(BuildingStatus.NoPower);
        } else if (!this.roadAccess.value) {
            this.setStatus(BuildingStatus.NoRoadAccess);
        } else {
            this.setStatus(null);
        }
    }

    refreshView(_city: City) {
        void _city;
    }

    dispose() {
        this.power.dispose();
        this.roadAccess.dispose();
        super.dispose();
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        let html = `
            <div class="info-heading">Building</div>
            <span class="info-label">Name </span>
            <span class="info-value">${this.name}</span>
            <br>
            <span class="info-label">Type </span>
            <span class="info-value">${this.type}</span>
            <br>
            <span class="info-label">Road Access </span>
            <span class="info-value">${this.roadAccess.value}</span>
            <br>`;

        if (this.power.required > 0) {
            html += `
            <span class="info-label">Power (kW)</span>
            <span class="info-value">${this.power.supplied}/${this.power.required}</span>
            <br>`;
        }
        return html;
    }
}