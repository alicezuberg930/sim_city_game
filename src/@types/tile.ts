import type { Building, TerrainType } from "./city";

export type Tile = {
    x: number; y: number,
    building: Building | undefined,
    terrainId: TerrainType
}
