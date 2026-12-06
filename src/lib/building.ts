import type { Building, City, Tool } from "@/@types/city"
import { createCitizen } from "./citizen"
import { generateCommercialName, generateCompanyName } from "./utils"

export default {
    'residential': (x: number, y: number) => {
        return {
            id: crypto.randomUUID(),
            x,
            y,
            name: 'Cunnings Estate',
            height: 2,
            type: 'residential',
            style: Math.floor(3 * Math.random()) + 1,
            isUpdated: true,
            residents: [] as NonNullable<Building['residents']>,
            maxResidents: 10,
            update(_: City) {
                if (this.residents && this.residents.length < this.maxResidents!) {
                    const resident = createCitizen(this)
                    this.residents.push(resident)
                }
                if (Math.random() < 0.01) {
                    if (this.height < 50) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            },
            dispose() { }
        }
    },
    'commercial': (x: number, y: number) => {
        return {
            id: crypto.randomUUID(),
            x,
            y,
            name: generateCommercialName(),
            height: 2,
            isUpdated: true,
            type: 'commercial',
            style: Math.floor(3 * Math.random()) + 1,
            workers: [] as NonNullable<Building['residents']>,
            maxWorkers: 12,
            numberOfJobsAvailable() {
                return this.maxWorkers! - this.workers!.length
            },
            numberOfJobsFilled() {
                return this.workers!.length
            },
            update(_: City) {
                if (Math.random() < 0.01) {
                    if (this.height < 10) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            },
            dispose() {
                if (this.workers) {
                    for (const worker of this.workers) {
                        worker.setJob(null)
                    }
                }
            }
        }
    },
    'industrial': (x: number, y: number) => {
        return {
            id: crypto.randomUUID(),
            x,
            y,
            name: generateCompanyName(),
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
            },
            dispose() {
                if (this.workers) {
                    for (const worker of this.workers) {
                        worker.setJob(null)
                    }
                }
            }
        }
    },
    'road': (x: number, y: number) => {
        return {
            id: crypto.randomUUID(),
            x,
            y,
            name: '2 Lane road',
            type: 'road',
            height: 0.5,
            isUpdated: true,
            update(_: City) {
                // Roads do not change over time
                this.isUpdated = false
            },
            dispose() { }
        }
    }
} as Record<Tool, (x: number, y: number) => Building>
