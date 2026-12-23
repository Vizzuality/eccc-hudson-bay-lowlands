"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import DataLayersList from "@/containers/data-layers/list";
import { useDatasetsPanel } from "@/containers/data-layers/use-datasets-panel";
import { MAP_INSET_TRANSITION } from "@/containers/map-layout/constants";
import SpeciesList from "@/containers/species/list";
import { useTranslatedDatasets } from "@/hooks/use-datasets";
import { ALL_DATASETS_FILTERS } from "@/lib/api/config";
import { cn } from "@/lib/utils";

const DataLayersPanel = () => {
  const { datasets, hexagon, isOpen } = useDatasetsPanel();
  const { data: allDatasets, isFetching: isDatasetsLoading } =
    useTranslatedDatasets(ALL_DATASETS_FILTERS);

  return (
    <div
      data-state={isOpen ? "open" : "closed"}
      className={cn(
        "h-full min-h-0 shrink-0 overflow-hidden transition-[width,opacity]",
        MAP_INSET_TRANSITION,
        isOpen ? "w-(--datasets-panel-width) opacity-100" : "w-0 opacity-0",
      )}
    >
      {hexagon ? (
        <div className="flex h-full w-(--datasets-panel-width) flex-col border-l border-l-secondary pt-6">
          <SpeciesList
            key={hexagon.cellCode}
            hexagon={hexagon}
            backTo={datasets ? "datasets" : "map"}
          />
        </div>
      ) : (
        <ScrollArea className="h-full w-full pt-6 border-l border-l-secondary">
          <DataLayersList
            datasets={allDatasets ?? []}
            isLoading={isDatasetsLoading}
            className="pb-6"
          />
        </ScrollArea>
      )}
    </div>
  );
};

export default DataLayersPanel;
