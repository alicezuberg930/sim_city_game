import config from '@/config';
import { Building } from '../building';
import type { City } from '@/sim/city';
import { SimModule } from './simModule';

/**
 * Logic for determining whether or not a tile has road access
 */
export class RoadAccessModule extends SimModule {
    /**
     * @type {Building}
     */
    building: Building;
    /**
     * @type {boolean}
     */
    enabled: boolean = true;
    /**
     * Whether or not the tile has access to a road
     * @type {boolean}
     */
    value: boolean | undefined;

    /**
     * @param {Building} building 
     */
    constructor(building: Building) {
        super();
        this.building = building;
    }

    /**
     * Updates the state of this attribute
     * @param {City} city 
     */
    simulate(city: City) {
        if (!this.enabled) {
            this.value = true;
        } else {
            const road = city.findTile(
                this.building,
                (tile) => tile.building?.type === 'road',
                config.modules.roadAccess.searchDistance);

            this.value = (road !== null);
        }
    }
}