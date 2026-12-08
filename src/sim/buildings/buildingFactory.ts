import { BuildingType } from './buildingType';
import { CommercialZone } from './zones/commercial.js';
import { ResidentialZone } from './zones/residential.js';
import { IndustrialZone } from './zones/industrial.js';
import { Road } from './transportation/road.js';
import { Building } from './building';
import { PowerPlant } from './power/powerPlant';
import { PowerLine } from './power/powerLine';

/**
 * Creates a new building object
 * @param {number} x The x-coordinate of the building
 * @param {number} y The y-coordinate of the building
 * @param {string} type The building type
 * @returns {Building} A new building object
 */
export function createBuilding(x: number, y: number, type: string): Building | null {
    switch (type) {
        case BuildingType.residential:
            return new ResidentialZone();
        case BuildingType.commercial:
            return new CommercialZone();
        case BuildingType.industrial:
            return new IndustrialZone();
        case BuildingType.road:
            return new Road();
        case BuildingType.powerPlant:
            return new PowerPlant();
        case BuildingType.powerLine:
            return new PowerLine();
        default:
            console.error(`${type} is not a recognized building type.`);
            return null
    }
}