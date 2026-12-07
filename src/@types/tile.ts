import type { Building } from "./building";
import type { TerrainType } from "./city";

export type Tile = {
    id: string
    x: number
    y: number
    building: Building | undefined
    terrainId: TerrainType
    removeBuilding: () => void
    placeBuilding: (building: Building | undefined) => void
    toHTML: () => string
    findTile: (
        start: { x: number, y: number },
        searchCriteria: (tile: Tile) => boolean,
        maxDistance: number
    ) => Tile | undefined
    distanceTo: (tile: Tile) => number
}
