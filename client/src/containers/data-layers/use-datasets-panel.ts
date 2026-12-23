import { useAtomValue } from "jotai";
import {
  MapStatus,
  useMapAnalysis,
  useMapStatus,
} from "@/app/[locale]/url-store";
import { speciesListAtom } from "@/containers/species/store";
import { useIsMobile } from "@/hooks/use-is-mobile";

export function useDatasetsPanel() {
  const { datasets } = useMapAnalysis();
  const { mapStatus } = useMapStatus();
  const speciesList = useAtomValue(speciesListAtom);
  const isMobile = useIsMobile();
  const hexagon =
    mapStatus === MapStatus.analysis && !isMobile ? speciesList : null;

  return { datasets, hexagon, isOpen: datasets || hexagon !== null };
}
