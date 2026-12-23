export const KINGDOMS = [
  "animalia",
  "plantae",
  "fungi",
  "chromista",
  "bacillati",
] as const;

export type Kingdom = (typeof KINGDOMS)[number];

export interface HexagonSpecies {
  key: string;
  scientificName: string;
  kingdom: Kingdom;
  records: number;
  iucn: string | null;
}

export interface SpeciesHexagon {
  dataLayerId: string;
  styleId: string;
  cellCode: string;
  areaKm2: number;
  firstYear: number;
  lastYear: number;
  kingdoms: { kingdom: Kingdom; count: number }[];
  species: HexagonSpecies[];
}

export interface SpeciesRow extends HexagonSpecies {
  commonName: string | null;
  gbifKey: number | null;
}

export const SPECIES_SORTS = ["records", "name"] as const;

export type SpeciesSort = (typeof SPECIES_SORTS)[number];
