import { City } from '@/sim/city';
import { Zone } from './zone.js';
import { ResidentsModule } from '@/sim/buildings/modules/residents';
import { BuildingType } from '../buildingType';
import { generateBuildingName } from '@/lib/utils.js';

export class ResidentialZone extends Zone {
    /**
     * @type {ResidentsModule}
     */
    residents: ResidentsModule = new ResidentsModule(this);

    constructor(x: number | undefined, y: number | undefined) {
        super(x, y);
        this.name = generateBuildingName();
        this.type = BuildingType.residential;
    }

    /**
     * Steps the state of the zone forward in time by one simulation step
     * @param {City} city 
     */
    simulate(city: City) {
        super.simulate(city);
        this.residents.simulate(city);
    }

    /**
     * Handles any clean up needed before a building is removed
     */
    dispose() {
        this.residents.dispose();
        super.dispose();
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        let html = super.toHTML();
        html += this.residents.toHTML();
        return html;
    }
}