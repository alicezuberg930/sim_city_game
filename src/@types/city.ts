// Tier 1: Small house or single-family dwelling.
// Tier 2: Large house.
// Tier 3: Small apartment building.
// Tier 4: Large apartment block.
// Tier 5: Small skyscraper.

import type { createCity } from "@/lib/city"
import type { Citizen } from "./citizen"

// Tier 6: Large, fully developed skyscraper
export type BuildingType = 'residential' | 'commercial' | 'industrial' | 'road'

export type TerrainType = 'grass'

export type Tool = 'bulldoze' | 'residential' | 'commercial' | 'industrial' | 'road' | 'select'

export type Building = {
    id: string
    x: number
    y: number
    name: string
    height: number
    update: (city: City) => void
    isUpdated: boolean
    type?: BuildingType
    style?: number,
    residents?: Citizen[],
    maxResidents?: number,
    workers?: Citizen[],
    maxWorkers?: number
    numberOfJobsAvailable?: () => number
    numberOfJobsFilled?: () => number
    dispose: () => void
}

export type City = ReturnType<typeof createCity> 