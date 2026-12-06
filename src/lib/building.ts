import type { Building, City, Tool } from "@/@types/city"
import { createCitizen } from "./citizen"

export default {
    'residential': () => {
        return {
            id: crypto.randomUUID(),
            height: 2,
            type: 'residential',
            style: Math.floor(3 * Math.random()) + 1,
            isUpdated: true,
            residents: [] as NonNullable<Building['residents']>,
            maxResidents: 10,
            update(city: City) {
                if (this.residents && this.residents.length < this.maxResidents!) {
                    const resident = createCitizen(this)
                    this.residents.push(resident)
                    city.citizens.push(resident)
                }
                if (Math.random() < 0.01) {
                    if (this.height < 50) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'commercial': () => {
        return {
            id: crypto.randomUUID(),
            height: 2,
            isUpdated: true,
            type: 'commercial',
            style: Math.floor(3 * Math.random()) + 1,
            update(_: City) {
                if (Math.random() < 0.01) {
                    if (this.height < 10) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'industrial': () => {
        return {
            id: crypto.randomUUID(),
            height: 2,
            isUpdated: true,
            type: 'industrial',
            style: Math.floor(3 * Math.random()) + 1,
            update(_: City) {
                if (Math.random() < 0.01) {
                    if (this.height < 5) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'road': () => {
        return {
            id: crypto.randomUUID(),
            type: 'road',
            height: 0.5,
            isUpdated: true,
            update(_: City) {
                // Roads do not change over time
                this.isUpdated = false
            }
        }
    }
} as Record<Tool, () => Building>
