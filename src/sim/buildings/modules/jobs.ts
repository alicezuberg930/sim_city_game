import config from '@/config';
import { Citizen } from '@/sim/citizen';
import { City } from '@/sim/city';
import { Zone } from '@/sim/buildings/zones/zone';
import { DevelopmentState } from './development';
import { SimModule } from './simModule';

export class JobsModule extends SimModule {
    /**
     * @type {Zone}
     */
    #zone: Zone;

    /**
     * @type {Citizen[]}
     */
    workers: Citizen[] = [];

    constructor(zone: Zone) {
        super();
        this.#zone = zone;
    }

    /**
     * Maximuim number of workers that can work at this building
     * @returns {number}
     */
    get maxWorkers(): number {
        // If building is not developed, there are no available jobs
        if (this.#zone.development.state !== DevelopmentState.developed) {
            return 0;
        } else {
            return Math.pow(config.modules.jobs.maxWorkers, this.#zone.development.level);
        }
    }

    /**
     * Returns the number of job openings
     * @returns {number}
     */
    get availableJobs(): number {
        return this.maxWorkers - this.workers.length;
    }

    /**
     * Returns the number of positions that are filled
     * @returns {number}
     */
    get filledJobs(): number {
        return this.workers.length;
    }

    /**
     * Steps the state of the zone forward in time by one simulation step
     * @param {City} _city 
     */
    simulate(_city: City) {
        // If building is abandoned, all workers are laid off and no
        // more workers are allowed to work here
        if (this.#zone.development.state === DevelopmentState.abandoned) {
            this.#layOffWorkers();
        }
    }

    /**
     * Lay off all existing workers
     */
    #layOffWorkers() {
        for (const worker of this.workers) {
            worker.setWorkplace(null);
        }
        this.workers = [];
    }

    /**
     * Handles any clean up needed before a building is removed
     */
    dispose() {
        this.#layOffWorkers();
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        let html = `<div class="info-heading">Workers (${this.filledJobs}/${this.maxWorkers})</div>`;

        html += '<ul class="info-citizen-list">';
        for (const worker of this.workers) {
            html += worker.toHTML();
        }
        html += '</ul>';

        return html;
    }
}