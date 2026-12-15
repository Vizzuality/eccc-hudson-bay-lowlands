import type { InteractiveLayerEntry } from "@/containers/map/store";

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
