import type { Building, Tool } from "../@types/city"

export default {
    'residential': () => {
        return {
            id: 'residential',
            height: 2,
            type: 'residential',
            style: Math.floor(3 * Math.random()) + 1,
            isUpdated: true,
            update() {
                if (Math.random() < 0.01) {
                    if (this.height < 50) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'commercial': () => {
        return {
            id: 'commercial',
            height: 2,
            isUpdated: true,
            type: 'commercial',
            style: Math.floor(3 * Math.random()) + 1,
            update() {
                if (Math.random() < 0.01) {
                    if (this.height < 10) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'industrial': () => {
        return {
            id: 'industrial',
            height: 2,
            isUpdated: true,
            type: 'industrial',
            style: Math.floor(3 * Math.random()) + 1,
            update() {
                if (Math.random() < 0.01) {
                    if (this.height < 5) {
                        this.height += 1
                        this.isUpdated = true
                    }
                }
            }
        }
    },
    'road': () => {
        return {
            id: 'road',
            height: 0.5,
            isUpdated: true,
            update() {
                // Roads do not change over time
                this.isUpdated = false
            }
        }
    }
} as Record<Tool, () => Building>
