import { City } from '@/sim/city';
import { Zone } from './zone';
import { JobsModule } from '@/sim/buildings/modules/jobs';
import { BuildingType } from '@/sim/buildings/buildingType';
import { generateCommercialName } from '@/lib/utils';

export class CommercialZone extends Zone {
    /**
     * @type {JobsModule}
     */
    jobs: JobsModule = new JobsModule(this);

    constructor(x: number | undefined, y: number | undefined) {
        super(x, y);
        this.name = generateCommercialName();
        this.type = BuildingType.commercial;
    }

    /**
     * Steps the state of the zone forward in time by one simulation step
     * @param {City} city 
     */
    simulate(city: City) {
        super.simulate(city);
        this.jobs.simulate(city);
    }

    /**
     * Handles any clean up needed before a building is removed
     */
    dispose() {
        this.jobs.dispose();
        super.dispose();
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        let html = super.toHTML();
        html += this.jobs.toHTML();
        return html;
    }
}