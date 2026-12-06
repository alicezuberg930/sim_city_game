import type { Tile } from "@/@types/tile"

const createTile = (x: number, y: number) => {
    return {
        x, y,
        terrainId: 'grass',
        building: undefined,
        removeBuilding() {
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
                html += `<b>Building Info</b><br>`
                html += `Building Type: ${this.building.type}<br>`
                html += `Building Height: ${this.building.height}<br>`
                html += `Building Style: ${this.building.style}<br>`
                html += `Building Residents: ${this.building.residents?.length ?? 0}/${this.building.maxResidents ?? 0}<br>`
                if (this.building.residents && this.building.residents.length > 0) {
                    html += `<b>Residents</b><br/>`
                    html += `<ul>`
                    this.building.residents.forEach(resident => {
                        html += `<li> - ${resident.toHTML()}</li>`
                    })
                    html += `</ul>`
                }
            }
            return html
        }
    } as Tile
}

export { createTile }