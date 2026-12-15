import type { PopupOptions } from "mapbox-gl";

export type PopupAnchor = NonNullable<PopupOptions["anchor"]>;

export const POPUP_MAX_HEIGHT = 450;
const TIP_HEIGHT = 16;
const EDGE_MARGIN = 8;

export interface PopupPlacementInput {
  point: { x: number; y: number };
  map: { width: number; height: number; insetLeft: number };
  content: { width: number; height: number };
}

export interface PopupPlacement {
  anchor: PopupAnchor;
  maxHeight: number;
}

export function getPopupPlacement({
  point,
  map,
  content,
}: PopupPlacementInput): PopupPlacement {
  const height = Math.min(content.height, POPUP_MAX_HEIGHT);
  const spaceAbove = point.y - TIP_HEIGHT - EDGE_MARGIN;
  const spaceBelow = map.height - point.y - TIP_HEIGHT - EDGE_MARGIN;
  const placeBelow =
    height > spaceAbove && (height <= spaceBelow || spaceBelow > spaceAbove);

  const halfWidth = content.width / 2;
  const leftEdge = map.insetLeft + EDGE_MARGIN;
  const rightEdge = map.width - EDGE_MARGIN;
  const side =
    point.x - halfWidth < leftEdge
      ? "-left"
      : point.x + halfWidth > rightEdge
        ? "-right"
        : "";

  return {
    anchor: `${placeBelow ? "top" : "bottom"}${side}` as PopupAnchor,
    maxHeight: Math.max(
      0,
      Math.min(POPUP_MAX_HEIGHT, placeBelow ? spaceBelow : spaceAbove),
    ),
  };
}
