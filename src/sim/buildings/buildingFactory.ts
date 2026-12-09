import { BuildingType } from './buildingType';
import { CommercialZone } from './zones/commercial';
import { ResidentialZone } from './zones/residential';
import { IndustrialZone } from './zones/industrial';
import { Road } from './transportation/road.js';
import { Building } from './building';
import { PowerPlant } from './power/powerPlant';
import { PowerLine } from './power/powerLine';

/**
 * Creates a new building object
 * @param {string} type The building type
 * @returns {Building} A new building object
 */
export function createBuilding(type: string): Building | null {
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