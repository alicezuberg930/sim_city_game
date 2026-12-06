import type { Tile } from "@/@types/tile"
import { createTile } from "./tile"
import type { Citizen } from "@/@types/citizen"

const createCity = (size: number) => {
    const tiles: Tile[][] = []
    const citizens: Citizen[] = []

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
        tiles.push(col)
    }

    return {
        size,
        tiles,
        getPopulation() {
            let population = 0
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    const tile = this.tiles[x][y]
                    population += tile.building?.residents?.length ?? 0
                }
            }
            return population
        },
        update() {
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    tiles[x][y].building?.update(this)
                }
            }
            for (const citizen of citizens) {
                citizen.update(this)
            }
        },
        /**
        * Finds the first tile where `searchCriteria` evaluates to true
        * @param {{x: number, y: number}} start The starting coordinates of the search
        * @param {(object) => (boolean)} searchCriteria This function is called on each
        * tile in the search field until `searchCriteria` returns true, or there are
        * no more tiles left to search.
        * @param {number} maxDistance The maximum distance to search from the starting tile
        * @returns {object} The first tile matching `searchCriteria`, otherwise `null`
        */
        findTile(start: { x: number, y: number }, searchCriteria: (tile: Tile) => boolean, maxDistance: number): Tile | null {
            const { x, y } = start
            const startTile = this.tiles[x][y]
            const visited: Set<string> = new Set()
            // initiliaze our search boundary with the starting tile
            const tilesToSearch: Tile[] = [startTile]
            while (tilesToSearch.length > 0) {
                const currentTile = tilesToSearch.shift()
                if (currentTile) {
                    if (!visited.has(currentTile.id)) {
                        visited.add(currentTile.id)
                    } else {
                        continue
                    }
                    const distance = startTile.distanceTo(currentTile)
                    if (distance > maxDistance) continue
                    if (searchCriteria(currentTile)) {
                        return currentTile
                    } else {
                        tilesToSearch.push(...this.getTileNeighbors(currentTile.x, currentTile.y))
                    }
                }
            }
            return null
        },
        /**
         * Finds and returns the neighbors of this tile
         * @param {number} x The x-coordinate of the tile
         * @param {number} y The y-coordinate of the tile
         */
        getTileNeighbors(x: number, y: number) {
            const neighbors: Tile[] = [];

            if (x > 0) {
                neighbors.push(tiles[x - 1][y]);
            }
            if (x < this.size - 1) {
                neighbors.push(tiles[x + 1][y]);
            }
            if (y > 0) {
                neighbors.push(tiles[x][y - 1]);
            }
            if (y < this.size - 1) {
                neighbors.push(tiles[x][y + 1]);
            }

            return neighbors;
        }
    }
}

export { createCity }
