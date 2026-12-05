// Tier 1: Small house or single-family dwelling.
// Tier 2: Large house.
// Tier 3: Small apartment building.
// Tier 4: Large apartment block.
// Tier 5: Small skyscraper.
// Tier 6: Large, fully developed skyscraper
export type BuildingType = 'residential' | 'commercial' | 'industrial' | 'road'

export type TerrainType = 'grass'

export type Tool = 'bulldoze' | 'residential' | 'commercial' | 'industrial' | 'road' | 'select'

export type Building = {
    id: BuildingType
    height: number
    update: () => void
    isUpdated: boolean
    type?: BuildingType
    style?: number
}