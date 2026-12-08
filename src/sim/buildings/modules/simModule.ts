import type { City } from "@/sim/city";

export class SimModule {
    /**
     * Simulates one day passing
     * @param {City} _city 
     */
    simulate(_city: City) {
        // Implement in subclass
    }

    /**
     * Cleans up this module, disposing of any assets and unlinking any references
     */
    dispose() {
        // Implement in subclass
    }

    /**
     * Returns an HTML representation of this object
     * @returns {string}
     */
    toHTML(): string {
        // Implement in subclass
        return ''
    }
}