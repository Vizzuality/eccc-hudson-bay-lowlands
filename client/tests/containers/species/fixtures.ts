import type { SpeciesHexagon } from "@/containers/species/types";

export const HEXAGON: SpeciesHexagon = {
  dataLayerId: "richness",
  styleId: "richness-coarse",
  cellCode: "5656052749090174515",
  areaKm2: 96.435,
  firstYear: 2000,
  lastYear: 2025,
  kingdoms: [
    { kingdom: "animalia", count: 2 },
    { kingdom: "plantae", count: 1 },
  ],
  species: [
    {
      key: "CAR",
      scientificName: "Rangifer tarandus",
      kingdom: "animalia",
      records: 128,
      iucn: "VU",
    },
    {
      key: "GOO",
      scientificName: "Branta canadensis",
      kingdom: "animalia",
      records: 1,
      iucn: null,
    },
    {
      key: "SPR",
      scientificName: "Picea mariana",
      kingdom: "plantae",
      records: 88,
      iucn: "XX",
    },
  ],
};
