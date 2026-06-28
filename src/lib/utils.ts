import type { BuildingType, TerrainType } from "../@types/city";

type Tile = { x: number; y: number, buildingId: BuildingType, terrainId: TerrainType, update: () => void }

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
        x, y, buildingId: 'undeveloped', terrainId: 'grass',
        update() {
            // const x = Math.random()
            // if (x < 0.01) {
            //     if (this.buildingId === 'undeveloped') {
            //         this.buildingId = 'small-house'
            //     } else if (this.buildingId === 'small-house') {
            //         this.buildingId = 'large-house'
            //     } else if (this.buildingId === 'large-house') {
            //         this.buildingId = 'small-apartment'
            //     } else if (this.buildingId === 'small-apartment') {
            //         this.buildingId = 'large-apartment'
            //     } else if (this.buildingId === 'large-apartment') {
            //         this.buildingId = 'small-skyscraper'
            //     } else if (this.buildingId === 'small-skyscraper') {
            //         this.buildingId = 'large-skyscraper'
            //     }
            // }
        }
    } as Tile
}

type City = ReturnType<typeof initializeTiles>

const getHeightBasedOnBuildingType = (type: BuildingType) => {
    switch (type) {
        case 'undeveloped':
            return 0
        case 'small-house':
            return 1
        case 'large-house':
            return 2
        case 'small-apartment':
            return 3
        case 'large-apartment':
            return 4
        case 'small-skyscraper':
            return 5
        case 'large-skyscraper':
            return 8
        default:
            return 0
    }
}

export { initializeTiles, type City, getHeightBasedOnBuildingType, type Tile }