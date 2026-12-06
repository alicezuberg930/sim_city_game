import type { Building, City } from "./city";

export type Citizen = {
    name: string;
    age: number;
    house: Building;
    update: (city: City) => void;
    toHTML: () => string;
}