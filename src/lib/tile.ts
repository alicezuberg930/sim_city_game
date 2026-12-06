import type { Tile } from "@/@types/tile"

const createTile = (x: number, y: number) => {
    return {
        id: crypto.randomUUID(),
        x, y,
        terrainId: 'grass',
        building: undefined,
        removeBuilding() {
            this.building?.dispose()
            this.building = undefined
        },
        placeBuilding(building: Tile['building']) {
            this.building = building
        },
        toHTML() {
            let html = `<b>Tile Info</b><br>`
            html += `Cordinates: (X: ${this.x}, Y: ${this.y})<br>`
            html += `Terrain: ${this.terrainId}<br>`
            if (this.building) {
                html += `<strong>Building Info</strong><br>`
                html += `Building Type: ${this.building.type}<br>`
                html += `Building Height: ${this.building.height}<br>`
                if (this.building.type === 'residential') {
                    html += `<strong>Residents: </strong> ${this.building.residents?.length ?? 0}/${this.building.maxResidents ?? 0}<br>`
                    if (this.building.residents && this.building.residents.length > 0) {
                        html += `<ul class='pl-3'>`
                        this.building.residents.forEach(resident => {
                            html += `<li>${resident.toHTML()}</li>`
                        })
                        html += `</ul>`
                    }
                }
                if (this.building.type === 'industrial' || this.building.type === 'commercial') {
                    html += `<strong>Workers: </strong> ${this.building.numberOfJobsFilled?.() ?? 0}/${this.building.maxWorkers ?? 0}<br>`
                    if (this.building.workers && this.building.workers.length > 0) {
                        html += `<ul class='pl-3'>`
                        this.building.workers.forEach(worker => {
                            html += `<li>${worker.toHTML()}</li>`
                        })
                        html += `</ul>`
                    }
                }

            }
            return html
        },
        distanceTo(tile: Tile) {
            return Math.abs(this.x - tile.x) + Math.abs(this.y - tile.y)
        }
    } as Tile
}

export { createTile }