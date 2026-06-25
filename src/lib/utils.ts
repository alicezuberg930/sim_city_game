import type { BuildingType } from "../@types/city";

const initializeTiles = (size: number) => {
    const data: { x: number; y: number, building: BuildingType, update: () => void }[][] = []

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
        const col: { x: number; y: number, building: BuildingType, update: () => void }[] = []
        for (let y = 0; y < size; y++) {
            const tile = {
                x, y, building: 'undeveloped',
                update() {
                    const x = Math.random()
                    if (x < 0.01) {
                        if (this.building === 'undeveloped') {
                            this.building = 'small-house'
                        } else if (this.building === 'small-house') {
                            this.building = 'large-house'
                        } else if (this.building === 'large-house') {
                            this.building = 'small-apartment'
                        } else if (this.building === 'small-apartment') {
                            this.building = 'large-apartment'
                        } else if (this.building === 'large-apartment') {
                            this.building = 'small-skyscraper'
                        } else if (this.building === 'small-skyscraper') {
                            this.building = 'large-skyscraper'
                        }

                    }
                }
            } as { x: number; y: number, building: BuildingType, update: () => void }
            col.push(tile)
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

type CityTile = ReturnType<typeof initializeTiles>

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

export { initializeTiles, type CityTile, getHeightBasedOnBuildingType }