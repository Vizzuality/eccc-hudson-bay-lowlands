"use client";

import { useAtomValue } from "jotai";
import { PAGE_BACKGROUND } from "@/containers/map-layout/constants";
import SpeciesList from "@/containers/species/list";
import { speciesListAtom } from "@/containers/species/store";
import { useIsMobile } from "@/hooks/use-is-mobile";

export default function MobileSpeciesView() {
  const speciesList = useAtomValue(speciesListAtom);
  const isMobile = useIsMobile();

  if (!speciesList || !isMobile) return null;

  return (
    <div
      className="absolute inset-0 flex min-h-0 flex-col pt-4 lg:hidden"
      style={PAGE_BACKGROUND}
    >
      <SpeciesList key={speciesList.cellCode} hexagon={speciesList} />
    </div>
  );
}
