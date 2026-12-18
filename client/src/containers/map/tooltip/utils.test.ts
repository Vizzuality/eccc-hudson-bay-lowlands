import { describe, expect, it } from "vitest";
import type { InteractiveLayerEntry } from "@/containers/map/store";
import { orderEntries } from "@/containers/map/tooltip/utils";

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
