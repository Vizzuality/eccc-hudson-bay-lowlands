import { booleanPointInPolygon } from "@turf/turf";
import type { Feature, MultiPolygon, Point, Polygon } from "geojson";
import type { LayersSettings } from "@/app/[locale]/url-store";
import type { InteractiveLayerEntry } from "@/containers/map/store";
import type { Layer } from "@/types";

export function featureAt<T extends Feature>(
  features: T[],
  clickPoint: Feature<Point>,
): T {
  const underPointer = features.find(
    ({ geometry }) =>
      (geometry.type === "Polygon" || geometry.type === "MultiPolygon") &&
      booleanPointInPolygon(clickPoint, geometry),
  );
  return underPointer ?? features[0];
}

export function isCompactEntry(entry: InteractiveLayerEntry): boolean {
  return entry.type === "feature-value" || entry.type === "raster-point";
}

export function orderEntries(
  entries: InteractiveLayerEntry[],
): InteractiveLayerEntry[] {
  return [
    ...entries.filter((entry) => !isCompactEntry(entry)),
    ...entries.filter(isCompactEntry),
  ];
}

export function rasterEntriesAt(
  rasterLayers: Layer[],
  layersSettings: LayersSettings<unknown> | null,
  clickPoint: Feature<Point>,
  hblArea: Feature<Polygon | MultiPolygon> | undefined,
): InteractiveLayerEntry[] {
  if (hblArea && !booleanPointInPolygon(clickPoint, hblArea)) return [];

  return rasterLayers
    .filter(
      (layer) => (layersSettings?.[layer.id]?.visibility as boolean) ?? true,
    )
    .map((layer) => ({
      layerId: layer.id,
      dataLayerId: layer.id,
      layerTitle: layer.metadata.title,
      legendItems:
        layer.config?.legend_config.type === "basic"
          ? layer.config.legend_config.items
          : null,
      type: "raster-point",
      path: layer.path,
      unit: layer.unit,
      categories: layer.categories,
    }));
}
