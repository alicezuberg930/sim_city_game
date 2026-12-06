import type { Building, City } from "@/@types/city"
import { firstNames, lastNames } from "./constants"
import type { Citizen } from "@/@types/citizen"

const createCitizen = (house: Building) => {
    const generateRandomName = () => {
        const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)]
        const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)]
        return randomFirstName + ' ' + randomLastName
    }

    return {
        name: generateRandomName(),
        age: 1 + Math.floor(Math.random() * 100),
        house, // a reference to the building object where the citizen lives
        state: 'unemployed',
        stateCounter: 0,
        job: null, // a reference to the building object where the citizen works
        update(city: City) {
            switch (this.state) {
                case 'unemployed':
                    this.job = this.findJob(city)
                    if (this.job) {
                        this.state = 'employed'
                    }
                    break
                case 'employed':
                    if (!this.job) {
                        this.state = 'unemployed'
                    }
                    break
                default:
                    console.error(`Unknown state: ${this.state}`)
            }
        },
        /**
         * Returns an HTML representation of this object
         * @returns {string}
         */
        toHTML(): string {
            return `<li>${this.name}<ul class="pl-2 text-xs"><li>Age: ${this.age}</li><li>Job: ${this.job?.name ?? 'Unemployed'}</li></ul></li>`;
        },
        /**
        * Search the city for a job
        * @param {object} city
        * @returns {object} Returns a building with a job opening if one is found
        */
        findJob(city: City): Building | null {
            const tile = city.findTile(
                { x: this.house.x, y: this.house.y },
                (tile) => {
                    if (!tile.building) return false
                    const buildingType = tile.building?.type
                    if (buildingType === 'industrial' || buildingType === 'commercial') {
                        if (tile.building.numberOfJobsAvailable!() > 0) {
                            return true
                        }
                    }
                    return false
                },
                20
            )
            if (tile) {
                tile.building?.workers?.push(this)
                return tile.building!
            }
            return null
        },
        setJob(job: Building | null) {
            this.job = job
        },
    } as Citizen
}

export { createCitizen }