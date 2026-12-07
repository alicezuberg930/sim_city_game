import type { Citizen } from "./citizen"
import type { City } from "./city"

export type BuildingType = 'residential' | 'commercial' | 'industrial' | 'road'

export type Building = {
    id: string
    x: number
    y: number
    name: string
    height: number
    update: (city: City) => void
    isUpdated: boolean
    type?: BuildingType
    style?: number
    residents?: Citizen[]
    maxResidents?: number
    workers?: Citizen[]
    maxWorkers?: number
    numberOfJobsAvailable?: () => number
    numberOfJobsFilled?: () => number
    dispose: () => void
}