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
  shiftX: number;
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
  const overflowLeft = Math.max(0, leftEdge - (point.x - halfWidth));
  const overflowRight = Math.max(0, point.x + halfWidth - rightEdge);
  const fitsOnLeftAnchor = point.x + content.width <= rightEdge;
  const fitsOnRightAnchor = point.x - content.width >= leftEdge;

  let side = "";
  let shiftX = 0;
  if (overflowLeft > 0) {
    if (fitsOnLeftAnchor) side = "-left";
    else shiftX = overflowLeft;
  } else if (overflowRight > 0) {
    if (fitsOnRightAnchor) side = "-right";
    else shiftX = -overflowRight;
  }

  return {
    anchor: `${placeBelow ? "top" : "bottom"}${side}` as PopupAnchor,
    maxHeight: Math.max(
      0,
      Math.min(POPUP_MAX_HEIGHT, placeBelow ? spaceBelow : spaceAbove),
    ),
    shiftX,
  };
}
