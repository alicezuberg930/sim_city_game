// Tier 1: Small house or single-family dwelling.
// Tier 2: Large house.
// Tier 3: Small apartment building.
// Tier 4: Large apartment block.
// Tier 5: Small skyscraper.

import type { createCity } from "@/lib/city"

export type TerrainType = 'grass'

export type Tool = 'bulldoze' | 'residential' | 'commercial' | 'industrial' | 'road' | 'select'

export type City = ReturnType<typeof createCity> 