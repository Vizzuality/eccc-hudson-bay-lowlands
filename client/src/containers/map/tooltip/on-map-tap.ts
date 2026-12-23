import type { MapRef } from "react-map-gl/mapbox";

const TAP_MAX_MOVE_PX = 10;
const TAP_MAX_DURATION_MS = 500;

// mapbox-gl-draw calls preventDefault on touchend, so taps never emit click.
export function onMapTap(
  map: MapRef,
  onTap: (event: mapboxgl.MapTouchEvent) => void,
): () => void {
  let start: { point: mapboxgl.Point; time: number } | null = null;

  const cancel = () => {
    start = null;
  };

  const handleTouchStart = (event: mapboxgl.MapTouchEvent) => {
    start =
      event.points.length === 1
        ? { point: event.point, time: Date.now() }
        : null;
  };

  const handleTouchMove = ({ point }: mapboxgl.MapTouchEvent) => {
    if (!start) return;
    const distance = Math.hypot(
      point.x - start.point.x,
      point.y - start.point.y,
    );
    if (distance > TAP_MAX_MOVE_PX) cancel();
  };

  const handleTouchEnd = (event: mapboxgl.MapTouchEvent) => {
    handleTouchMove(event);
    if (!start) return;
    const duration = Date.now() - start.time;
    cancel();
    if (duration > TAP_MAX_DURATION_MS) return;

    event.originalEvent.preventDefault();
    onTap(event);
  };

  map.on("touchstart", handleTouchStart);
  map.on("touchmove", handleTouchMove);
  map.on("touchend", handleTouchEnd);
  map.on("touchcancel", cancel);

  return () => {
    map.off("touchstart", handleTouchStart);
    map.off("touchmove", handleTouchMove);
    map.off("touchend", handleTouchEnd);
    map.off("touchcancel", cancel);
  };
}
