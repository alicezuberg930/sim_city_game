import type { Tile } from "../@types/tile";
import { createTile } from "./tile";
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

const cn = (...inputs: ClassValue[]) => {
    return twMerge(clsx(inputs))
}

const createCity = (size: number) => {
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

    return {
        size,
        data,
        update() {
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    data[x][y].building?.update()
                }
            }
        }
    }
}
type City = ReturnType<typeof createCity>

export { createCity, type City, type Tile, cn }