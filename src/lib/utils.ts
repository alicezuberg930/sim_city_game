import type { Building, TerrainType } from "../@types/city";

type Tile = {
    x: number; y: number,
    building: Building | undefined,
    terrainId: TerrainType, update: () => void
}

const initializeTiles = (size: number) => {
    const data: Tile[][] = []

    // const initialize = () => {
    // for (let x = 0; x < size; x++) {
    // const col: { x: number; y: number }[] = []
    // for (let y = 0; y < size; y++) {
    // const tile = { x, y }
    // col.push(tile)
    // }
    // data.push(col)
    // }
    // }

    // initialize()

    for (let x = 0; x < size; x++) {
        const col: Tile[] = []
        for (let y = 0; y < size; y++) {
            col.push(createTile(x, y))
        }
        data.push(col)
    }

    const update = () => {
        for (let x = 0; x < size; x++) {
            for (let y = 0; y < size; y++) {
                data[x][y].update()
            }
        }
    }

    return {
        size,
        data,
        update
    }
}

const createTile = (x: number, y: number) => {
    return {
        x, y, terrainId: 'grass',
        building: undefined,
        update() {
            // const x = Math.random()
            // if (x < 0.01) {
            //     if (this.building === 'undeveloped') {
            //         this.building = 'small-house'
            //     } else if (this.building === 'small-house') {
            //         this.building = 'large-house'
            //     } else if (this.building === 'large-house') {
            //         this.building = 'small-apartment'
            //     } else if (this.building === 'small-apartment') {
            //         this.building = 'large-apartment'
            //     } else if (this.building === 'large-apartment') {
            //         this.building = 'small-skyscraper'
            //     } else if (this.building === 'small-skyscraper') {
            //         this.building = 'large-skyscraper'
            //     }
            // }
        }
    } as Tile
}

type City = ReturnType<typeof initializeTiles>

export { initializeTiles, type City, type Tile }