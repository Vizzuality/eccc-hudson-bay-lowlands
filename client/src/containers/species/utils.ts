import type { LayerProps } from "react-map-gl/mapbox";
import {
  type HexagonSpecies,
  KINGDOMS,
  type Kingdom,
  type SpeciesHexagon,
  type SpeciesRow,
  type SpeciesSort,
} from "@/containers/species/types";
import type { SpeciesResponse } from "@/types";

const CELL_CODE = "isea3h_cell_code";
const NOT_EVALUATED = "NE";
const OUTLINE_COLOR = "#00bc7d";

interface TileSpecies {
  specieskey: string;
  species: string;
  iucn: string | null;
  records: number;
}

function parseTileSpecies(value: unknown): TileSpecies[] {
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function speciesOfKingdom(value: unknown, kingdom: Kingdom): HexagonSpecies[] {
  const byKey = new Map<string, HexagonSpecies>();
  for (const { specieskey, species, iucn, records } of parseTileSpecies(
    value,
  )) {
    const existing = byKey.get(specieskey);
    if (!existing) {
      byKey.set(specieskey, {
        key: specieskey,
        scientificName: species,
        kingdom,
        records,
        iucn,
      });
      continue;
    }
    existing.records += records;
    if (existing.iucn === null || existing.iucn === NOT_EVALUATED) {
      existing.iucn = iucn ?? existing.iucn;
    }
  }
  return [...byKey.values()];
}

export function parseHexagon(
  properties: Record<string, unknown>,
  source: { dataLayerId: string; styleId: string },
): SpeciesHexagon {
  const groups = KINGDOMS.map((kingdom) => ({
    kingdom,
    species: speciesOfKingdom(properties[`species_${kingdom}`], kingdom),
  }));

  return {
    ...source,
    cellCode: String(properties[CELL_CODE]),
    areaKm2: Number(properties.area_km2),
    firstYear: Number(properties.first_year),
    lastYear: Number(properties.last_year),
    kingdoms: groups
      .map(({ kingdom, species }) => ({ kingdom, count: species.length }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count),
    species: groups.flatMap(({ species }) => species),
  };
}

export function buildRows(
  species: HexagonSpecies[],
  info: SpeciesResponse | undefined,
  locale: string,
): SpeciesRow[] {
  return species.map((item) => {
    const details = info?.[item.key];
    return {
      ...item,
      commonName:
        (locale === "fr" ? details?.name.fr : details?.name.en) ?? null,
      gbifKey: details?.gbif_key ?? null,
    };
  });
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function filterRows(
  rows: SpeciesRow[],
  { search, kingdom }: { search: string; kingdom: Kingdom | null },
): SpeciesRow[] {
  const query = normalize(search);
  return rows.filter(
    (row) =>
      (kingdom === null || row.kingdom === kingdom) &&
      [row.commonName ?? "", row.scientificName].some((name) =>
        normalize(name).includes(query),
      ),
  );
}

export function sortRows(
  rows: SpeciesRow[],
  sort: SpeciesSort,
  locale: string,
): SpeciesRow[] {
  const title = (row: SpeciesRow) => row.commonName ?? row.scientificName;
  return rows.toSorted(
    (a, b) =>
      (sort === "records" ? b.records - a.records : 0) ||
      title(a).localeCompare(title(b), locale),
  );
}

export function getActiveHexagonLayer(
  hexagon: SpeciesHexagon | null,
  dataLayerId: string,
  styles: LayerProps[],
): LayerProps | null {
  if (hexagon?.dataLayerId !== dataLayerId) return null;
  const grid = styles.find(({ id }) => id === hexagon.styleId);
  if (!grid) return null;

  return {
    id: `${dataLayerId}-active-hexagon`,
    type: "line",
    "source-layer": "source-layer" in grid ? grid["source-layer"] : undefined,
    minzoom: grid.minzoom,
    maxzoom: grid.maxzoom,
    filter: ["==", ["get", CELL_CODE], hexagon.cellCode],
    paint: { "line-color": OUTLINE_COLOR, "line-width": 2 },
  };
}
