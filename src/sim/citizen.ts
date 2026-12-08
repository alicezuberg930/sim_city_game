import { CommercialZone } from '@/sim/buildings/zones/commercial';
import { IndustrialZone } from '@/sim/buildings/zones/industrial';
import { ResidentialZone } from '@/sim/buildings/zones/residential';
import config from '../config';
import type { City } from './city';
import { generateRandomName } from '@/lib/utils';

export class Citizen {
    id: string;
    name: string;
    age: number;
    state: string;
    stateCounter: number;
    residence: ResidentialZone;
    workplace: CommercialZone | IndustrialZone | null;
    /**
     * @param {ResidentialZone} residence 
     */
    constructor(residence: ResidentialZone) {
        /**
         * Unique identifier for the citizen
         * @type {string}
         */
        this.id = crypto.randomUUID();

        /**
         * Name of this citizen
         * @type {string}
         */
        this.name = generateRandomName();

        /**
         * Age of the citizen in years
         * @type {number}
         */
        this.age = 1 + Math.floor(100 * Math.random());

        /**
         * The current state of the citizen
         * @type {'idle' | 'school' | 'employed' | 'unemployed' | 'retired'}
         */
        this.state = 'idle';

        /**
         * Number of simulation steps in the current state
         */
        this.stateCounter = 0;

        /**
         * Reference to the building the citizen lives at
         * @type {ResidentialZone}
         */
        this.residence = residence;

        /**
         * Reference to the building the citizen works at
         * @type {CommercialZone | IndustrialZone}
         */
        this.workplace = null;

        this.#initializeState();
    }

    /**
     * Sets the initial state of the citizen
     */
    #initializeState() {
        if (this.age < config.citizen.minWorkingAge) {
            this.state = 'school';
        } else if (this.age >= config.citizen.retirementAge) {
            this.state = 'retired';
        } else {
            this.state = 'unemployed';
        }
    }

    /**
     * Steps the state of the citizen forward in time by one simulation step
     * @param {object} city 
     */
    simulate(city: City) {
        switch (this.state) {
            case 'idle':
            case 'school':
            case 'retired':
                // Action - None

                // Transitions - None

                break;
            case 'unemployed':
                // Action - Look for a job
                this.workplace = this.#findJob(city);

                // Transitions
                if (this.workplace) {
                    this.state = 'employed';
                }

                break;
            case 'employed':
                // Actions - None

                // Transitions
                if (!this.workplace) {
                    this.state = 'unemployed';
                }

                break;
            default:
                console.error(`Citizen ${this.id} is in an unknown state (${this.state})`);
        }
    }

    /**
     * Handles any clean up needed before a building is removed
     */
    dispose() {
        // Remove resident from its  workplace
        const workerIndex = this.workplace?.jobs.workers.indexOf(this);

        if (this.workplace && workerIndex !== undefined && workerIndex > -1) {
            this.workplace.jobs.workers.splice(workerIndex);
        }
    }

    /**
     * Search for a job nearby
     * @param {object} city 
     * @returns 
     */
    #findJob(city: City): CommercialZone | IndustrialZone | null {
        const tile = city.findTile(this.residence, (tile) => {
            // Search for an industrial or commercial building with at least one available job
            if (tile.building instanceof CommercialZone || tile.building instanceof IndustrialZone) {
                if (tile.building.jobs.availableJobs > 0) {
                    return true;
                }
            }
            return false;
        }, config.citizen.maxJobSearchDistance);

        if (tile) {
            // Employ the citizen at the building
            if (tile.building instanceof CommercialZone || tile.building instanceof IndustrialZone) {
                tile.building.jobs.workers.push(this);
                return tile.building;
            }
            return null
        } else {
            return null;
        }
    }

    /**
     * Sets the workplace for the citizen
     * @param {CommercialZone | IndustrialZone} workplace 
     */
    setWorkplace(workplace: CommercialZone | IndustrialZone | null) {
        this.workplace = workplace;
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        return `
      <li class="info-citizen">
        <span class="info-citizen-name">${this.name}</span>
        <br>
        <span class="info-citizen-details">
          <span>
            <img class="info-citizen-icon" src="/icons/calendar.png">
            ${this.age} 
          </span>
          <span>
            <img class="info-citizen-icon" src="/icons/job.png">
            ${this.state}
          </span>
        </span>
      </li>
    `;
    }
}