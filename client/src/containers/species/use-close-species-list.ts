import { useAtom, useAtomValue } from "jotai";
import { useEffect } from "react";
import {
  MapStatus,
  useLayerIds,
  useMapStatus,
  useSyncLayersSettings,
} from "@/app/[locale]/url-store";
import { speciesListAtom } from "@/containers/species/store";
import { tourStepIndexAtom } from "@/containers/tour/store";

export function useCloseSpeciesList() {
  const [speciesList, setSpeciesList] = useAtom(speciesListAtom);
  const isTourOpen = useAtomValue(tourStepIndexAtom) !== null;
  const { layerIds } = useLayerIds();
  const { layersSettings } = useSyncLayersSettings();
  const { mapStatus } = useMapStatus();

  const dataLayerId = speciesList?.dataLayerId;
  const canStayOpen =
    dataLayerId !== undefined &&
    layerIds.includes(dataLayerId) &&
    layersSettings?.[dataLayerId]?.visibility !== false &&
    mapStatus === MapStatus.default &&
    !isTourOpen;

  useEffect(() => {
    if (!canStayOpen) setSpeciesList(null);
  }, [canStayOpen, setSpeciesList]);
}
