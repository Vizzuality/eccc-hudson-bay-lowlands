import { point, polygon } from "@turf/turf";
import { describe, expect, it } from "vitest";
import type { InteractiveLayerEntry } from "@/containers/map/store";
import {
  featureAt,
  orderEntries,
  rasterEntriesAt,
} from "@/containers/map/tooltip/utils";
import type { Layer } from "@/types";

function entry(
  layerId: string,
  type: InteractiveLayerEntry["type"],
): InteractiveLayerEntry {
  const base = {
    layerId,
    dataLayerId: layerId,
    layerTitle: { en: layerId, fr: layerId },
    legendItems: null,
  };
  if (type === "raster-point") {
    return { ...base, type, path: "", unit: "", categories: null };
  }
  return { ...base, type, features: [], formats: null };
}

describe("orderEntries", () => {
  it("puts blocks before compact rows and keeps hit order in each group", () => {
    const input = [
      entry("ecozones", "feature-value"),
      entry("alienations", "feature-detail"),
      entry("peat", "raster-point"),
      entry("tenure", "feature-properties"),
    ];
    expect(orderEntries(input).map((e) => e.layerId)).toEqual([
      "alienations",
      "tenure",
      "ecozones",
      "peat",
    ]);
  });

  it("keeps hit order when every entry is a compact row", () => {
    const input = [
      entry("peat", "raster-point"),
      entry("ecozones", "feature-value"),
    ];
    expect(orderEntries(input).map((e) => e.layerId)).toEqual([
      "peat",
      "ecozones",
    ]);
  });
});

describe("rasterEntriesAt", () => {
  const hblArea = polygon([
    [
      [-90, 50],
      [-80, 50],
      [-80, 56],
      [-90, 56],
      [-90, 50],
    ],
  ]);
  const raster = (id: string) =>
    ({
      id,
      format: "raster",
      path: `${id}.tif`,
      unit: "",
      categories: null,
      metadata: { title: { en: id, fr: id } },
      config: { legend_config: { type: "gradient", items: [] } },
    }) as unknown as Layer;
  const layers = [raster("carbon"), raster("peat")];
  const hiddenPeat = { peat: { visibility: false } };

  it("returns no entries for a click outside the HBL study area", () => {
    expect(rasterEntriesAt(layers, null, point([-70, 53]), hblArea)).toEqual(
      [],
    );
  });

  it("returns an entry per visible raster for a click inside the HBL study area", () => {
    const entries = rasterEntriesAt(
      layers,
      hiddenPeat,
      point([-85, 53]),
      hblArea,
    );
    expect(entries.map((e) => e.layerId)).toEqual(["carbon"]);
  });

  it("returns an entry per visible raster while the HBL study area has not loaded", () => {
    const entries = rasterEntriesAt(layers, null, point([-70, 53]), undefined);
    expect(entries.map((e) => e.layerId)).toEqual(["carbon", "peat"]);
  });
});

describe("featureAt", () => {
  const square = (id: string, west: number) => ({
    type: "Feature" as const,
    properties: { id },
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [west, 0],
          [west + 1, 0],
          [west + 1, 1],
          [west, 1],
          [west, 0],
        ],
      ],
    },
  });
  const features = [square("west", 0), square("east", 1)];

  it("picks the feature under the pointer, not the first one nearby", () => {
    expect(featureAt(features, point([1.1, 0.5])).properties.id).toBe("east");
  });

  it("falls back to the first one when the pointer is just outside", () => {
    expect(featureAt(features, point([1.1, 1.1])).properties.id).toBe("west");
  });
});
