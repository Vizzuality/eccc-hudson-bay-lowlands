"use client";
import { useSetAtom } from "jotai";
import { FileChartLineIcon, LayersIcon, MapIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  MapStatus,
  MobileView,
  useMapStatus,
  useMobileView,
} from "@/app/[locale]/url-store";
import CloseDialog from "@/containers/analysis/close-dialog";
import { MobileNav } from "@/containers/mobile-nav";
import { speciesListAtom } from "@/containers/species/store";

export function AnalysisMobileNav() {
  const t = useTranslations("mobile-nav");
  const tAnalysis = useTranslations("analysis");
  const { mapStatus } = useMapStatus();
  const { mobileView, setMobileView } = useMobileView();
  const [showCloseDialog, setShowCloseDialog] = useState(false);

  const setSpeciesList = useSetAtom(speciesListAtom);

  const openView = (view: MobileView | null) => {
    setSpeciesList(null);
    setMobileView(view);
  };

  if (mapStatus !== MapStatus.analysis) return null;

  return (
    <>
      <MobileNav
        label={t("label")}
        items={[
          {
            id: "analysis",
            label: t("analysis"),
            icon: FileChartLineIcon,
            current: mobileView === MobileView.results,
            onClick: () => openView(MobileView.results),
          },
          {
            id: "map",
            label: t("map"),
            icon: MapIcon,
            current: mobileView === null,
            onClick: () => openView(null),
          },
          {
            id: "data",
            label: t("data"),
            icon: LayersIcon,
            current: mobileView === MobileView.data,
            onClick: () => openView(MobileView.data),
          },
        ]}
        trailingAction={{
          label: tAnalysis("leave-aria-label"),
          icon: XIcon,
          onClick: () => setShowCloseDialog(true),
        }}
      />
      <CloseDialog open={showCloseDialog} onOpenChange={setShowCloseDialog} />
    </>
  );
}
