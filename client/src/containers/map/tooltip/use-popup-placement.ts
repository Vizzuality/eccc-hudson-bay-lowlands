import { useEffect, useRef, useState } from "react";
import { type PopupInstance, useMap } from "react-map-gl/mapbox";
import { getPopupPlacement } from "@/containers/map/tooltip/placement";

const usePopupPlacement = () => {
  const { current: mapRef } = useMap();
  const popupRef = useRef<PopupInstance>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const map = mapRef?.getMap();
    const popup = popupRef.current;
    if (!map || !popup || !content || !frame) return;

    const update = () => {
      const container = map.getContainer();
      const { anchor, maxHeight, shiftX } = getPopupPlacement({
        point: map.project(popup.getLngLat()),
        map: {
          width: container.clientWidth,
          height: container.clientHeight,
          insetLeft: map.getPadding().left ?? 0,
        },
        content: { width: content.offsetWidth, height: content.offsetHeight },
      });

      frame.style.maxHeight = `${maxHeight}px`;
      const card = popup
        .getElement()
        ?.querySelector<HTMLElement>(".mapboxgl-popup-content");
      if (card) card.style.transform = shiftX ? `translateX(${shiftX}px)` : "";
      if (popup.options.anchor !== anchor) {
        popup.options.anchor = anchor;
        popup.setLngLat(popup.getLngLat());
      }
    };

    const observer = new ResizeObserver(update);
    observer.observe(content);
    map.on("move", update);
    map.on("resize", update);
    update();

    return () => {
      observer.disconnect();
      map.off("move", update);
      map.off("resize", update);
    };
  }, [mapRef, content, frame]);

  return { popupRef, contentRef: setContent, frameRef: setFrame };
};

export default usePopupPlacement;
