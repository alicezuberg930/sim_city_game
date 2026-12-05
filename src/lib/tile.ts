import type { Tile } from "./utils"

const createTile = (x: number, y: number) => {
    return {
        x, y,
        terrainId: 'grass',
        building: undefined,
    } as Tile
}

export { createTile }