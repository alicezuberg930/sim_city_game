import type { Building, City } from "./city";

export type CitizenState = 'employed' | 'unemployed'

export type Citizen = {
    name: string
    age: number
    house: Building
    update: (city: City) => void
    toHTML: () => string
    state: CitizenState
    stateCounter: number
    job: Building | null
    findJob: (city: City) => Building | null
    setJob: (job: Building | null) => void
}