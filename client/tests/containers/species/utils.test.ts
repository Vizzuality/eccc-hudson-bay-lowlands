import { describe, expect, it } from "vitest";
import type { SpeciesRow } from "@/containers/species/types";
import {
  buildRows,
  filterRows,
  getActiveHexagonLayer,
  parseHexagon,
  sortRows,
} from "@/containers/species/utils";
import { HEXAGON } from "./fixtures";

const SOURCE = { dataLayerId: "richness", styleId: "richness-coarse" };

const tileSpecies = (key: string, records: number, iucn: string | null) => ({
  specieskey: key,
  species: `Species ${key}`,
  iucn,
  records,
});

const row = (overrides: Partial<SpeciesRow>): SpeciesRow => ({
  key: "A",
  scientificName: "Picea mariana",
  kingdom: "plantae",
  records: 1,
  iucn: null,
  commonName: null,
  gbifKey: null,
  ...overrides,
});

describe("parseHexagon", () => {
  it("reads species with the kingdom of their property", () => {
    const { species } = parseHexagon(
      { species_animalia: JSON.stringify([tileSpecies("A", 3, "LC")]) },
      SOURCE,
    );

    expect(species).toEqual([
      {
        key: "A",
        scientificName: "Species A",
        kingdom: "animalia",
        records: 3,
        iucn: "LC",
      },
    ]);
  });

  it.each(["None", undefined, null, '[{"bad', "{}"])(
    "reads no species from %s",
    (value) => {
      const hexagon = parseHexagon({ species_fungi: value }, SOURCE);

      expect(hexagon.species).toEqual([]);
      expect(hexagon.kingdoms).toEqual([]);
    },
  );

  it.each([
    ["NE", "LC"],
    ["LC", "NE"],
  ])("merges a species listed as both %s and %s", (first, second) => {
    const { species } = parseHexagon(
      {
        species_plantae: JSON.stringify([
          tileSpecies("A", 2, first),
          tileSpecies("A", 3, second),
        ]),
      },
      SOURCE,
    );

    expect(species).toHaveLength(1);
    expect(species[0]).toMatchObject({ records: 5, iucn: "LC" });
  });

  it("orders kingdoms by species count and leaves out empty ones", () => {
    const { kingdoms } = parseHexagon(
      {
        species_animalia: JSON.stringify([tileSpecies("A", 1, null)]),
        species_plantae: JSON.stringify([
          tileSpecies("B", 1, null),
          tileSpecies("C", 1, null),
        ]),
        species_fungi: "None",
      },
      SOURCE,
    );

    expect(kingdoms).toEqual([
      { kingdom: "plantae", count: 2 },
      { kingdom: "animalia", count: 1 },
    ]);
  });
});

describe("buildRows", () => {
  const info = {
    SPR: { name: { en: "Black spruce", fr: null }, gbif_key: 5284 },
  };

  it("uses the common name of the locale", () => {
    const rows = buildRows(HEXAGON.species, info, "en");

    expect(rows.find(({ key }) => key === "SPR")).toMatchObject({
      commonName: "Black spruce",
      gbifKey: 5284,
    });
  });

  it("does not fall back to the other language", () => {
    const rows = buildRows(HEXAGON.species, info, "fr");

    expect(rows.find(({ key }) => key === "SPR")?.commonName).toBeNull();
  });

  it("keeps every species when the lookup is missing", () => {
    const rows = buildRows(HEXAGON.species, undefined, "en");

    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ commonName: null, gbifKey: null });
  });
});

describe("filterRows", () => {
  const rows = [
    row({ key: "A", commonName: "Épinette noire" }),
    row({
      key: "B",
      scientificName: "Rangifer tarandus",
      kingdom: "animalia",
    }),
  ];
  const keysFor = (filters: Parameters<typeof filterRows>[1]) =>
    filterRows(rows, filters).map(({ key }) => key);

  it("ignores accents and case", () => {
    expect(keysFor({ search: " epinette ", kingdom: null })).toEqual(["A"]);
  });

  it("matches the scientific name", () => {
    expect(keysFor({ search: "tarandus", kingdom: null })).toEqual(["B"]);
  });

  it("applies the search and the kingdom together", () => {
    expect(keysFor({ search: "tarandus", kingdom: "plantae" })).toEqual([]);
  });
});

describe("sortRows", () => {
  const rows = [
    row({ key: "Z", commonName: "Zebra", records: 5 }),
    row({ key: "E", commonName: "Épinette", records: 5 }),
    row({ key: "F", scientificName: "Fagus", records: 9 }),
  ];

  it("sorts by records, then by the name shown", () => {
    expect(sortRows(rows, "records", "fr").map(({ key }) => key)).toEqual([
      "F",
      "E",
      "Z",
    ]);
  });

  it("sorts by the name shown, with accents in place", () => {
    expect(sortRows(rows, "name", "fr").map(({ key }) => key)).toEqual([
      "E",
      "F",
      "Z",
    ]);
  });
});

describe("getActiveHexagonLayer", () => {
  const styles = [
    {
      id: "richness-coarse",
      type: "fill" as const,
      "source-layer": "L12",
      minzoom: 3,
      maxzoom: 6,
    },
    {
      id: "richness-fine",
      type: "fill" as const,
      "source-layer": "L14",
      minzoom: 6,
      maxzoom: 9,
    },
  ];

  it("outlines the hexagon only at the zooms of its own grid", () => {
    expect(getActiveHexagonLayer(HEXAGON, "richness", styles)).toMatchObject({
      type: "line",
      "source-layer": "L12",
      minzoom: 3,
      maxzoom: 6,
      filter: ["==", ["get", "isea3h_cell_code"], HEXAGON.cellCode],
    });
  });

  it("gives no outline to other layers or without an active hexagon", () => {
    expect(getActiveHexagonLayer(HEXAGON, "other", styles)).toBeNull();
    expect(getActiveHexagonLayer(null, "richness", styles)).toBeNull();
  });
});
