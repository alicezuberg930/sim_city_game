import type { Building, City } from "@/@types/city"
import { firstNames, lastNames } from "./constants";

const createCitizen = (house: Building) => {
    const generateRandomName = () => {
        const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];

        return randomFirstName + ' ' + randomLastName;
    }

    return {
        name: generateRandomName(),
        age: 1 + Math.floor(Math.random() * 100),
        house,
        update: (_city: City) => {

        },
        toHTML() {
            return `<span>${this.name} (Age: ${this.age})</span>`;
        }
    }
}

export { createCitizen }