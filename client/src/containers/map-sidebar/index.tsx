"use client";
import { useAtomValue } from "jotai";
import { MapStatus, useMapStatus } from "@/app/[locale]/url-store";
import DataLayersPanel from "@/containers/data-layers/panel";
import Analysis from "@/containers/map-sidebar/analysis";
import Main from "@/containers/map-sidebar/main";
import SpeciesList from "@/containers/species/list";
import { speciesListAtom } from "@/containers/species/store";
import MapTour from "@/containers/tour";
import AnalysisTour from "@/containers/tour/analysis-tour";
import { useIsMobile } from "@/hooks/use-is-mobile";

const MapSidebar = () => {
  const { mapStatus } = useMapStatus();
  const isAnalysis = mapStatus === MapStatus.analysis;
  const isMobile = useIsMobile();
  const speciesList = useAtomValue(speciesListAtom);

  const renderContent = () => {
    if (isAnalysis) return { key: "analysis", content: <Analysis /> };
    if (speciesList && !isMobile) {
      return {
        key: "species",
        content: (
          <SpeciesList key={speciesList.cellCode} hexagon={speciesList} />
        ),
      };
    }
    return { key: "main", content: <Main /> };
  };
  const { key, content } = renderContent();

  return (
    <aside
      className="isolate flex h-full shrink-0 overflow-hidden"
      inert={mapStatus === MapStatus.upload}
    >
      <div className="h-full w-(--sidebar-width) shrink-0 overflow-hidden">
        <div
          key={key}
          data-tour="main-sidebar"
          data-sidebar-content
          className="flex h-full min-h-0 flex-col animate-in fade-in duration-200 motion-reduce:animate-none"
        >
          {content}
        </div>
      </div>
      <DataLayersPanel />
      <MapTour />
      <AnalysisTour />
    </aside>
  );
};

export default MapSidebar;
