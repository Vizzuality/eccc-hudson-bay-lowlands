import type { FC, PropsWithChildren } from "react";
import { Popup } from "react-map-gl/mapbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { POPUP_MAX_HEIGHT } from "@/containers/map/tooltip/placement";
import usePopupPlacement from "@/containers/map/tooltip/use-popup-placement";
import useScrollFade from "@/containers/map/tooltip/use-scroll-fade";

interface MapTooltipProps {
  longitude: number;
  latitude: number;
  className?: string;
  title?: string;
  onClose: () => void;
}

const MapPopup: FC<PropsWithChildren<MapTooltipProps>> = ({
  longitude,
  latitude,
  children,
  className,
  title,
  onClose,
}) => {
  const { viewportRef, showFade } = useScrollFade();
  const { popupRef, contentRef, frameRef } = usePopupPlacement();

  return (
    <Popup
      ref={popupRef}
      className={className}
      longitude={longitude}
      latitude={latitude}
      onClose={onClose}
      closeButton={false}
      maxWidth="320px"
      style={{ zIndex: 10 }}
    >
      <div className="relative min-w-[200px] font-sans">
        <ScrollArea
          ref={frameRef}
          viewportRef={viewportRef}
          style={{ maxHeight: POPUP_MAX_HEIGHT }}
          className="[&>[data-slot=scroll-area-viewport]]:max-h-[inherit]"
        >
          <div ref={contentRef} className="px-3 pt-3 pb-2.5 space-y-1.5">
            {title && <h3 className="text-sm font-bold leading-6">{title}</h3>}
            {children}
          </div>
        </ScrollArea>
        {showFade && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-2xl bg-linear-to-t from-popover to-transparent"
          />
        )}
      </div>
    </Popup>
  );
};

export default MapPopup;
