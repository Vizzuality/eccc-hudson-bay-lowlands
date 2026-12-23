import { useSetAtom } from "jotai";
import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Button } from "@/components/ui/button";
import { interactiveLayerAtom } from "@/containers/map/store";
import { speciesListAtom } from "@/containers/species/store";
import type { SpeciesHexagon } from "@/containers/species/types";

const SpeciesRichnessTooltip: FC<{ hexagon: SpeciesHexagon }> = ({
  hexagon,
}) => {
  const t = useTranslations("species");
  const setSpeciesList = useSetAtom(speciesListAtom);
  const setInteractiveLayer = useSetAtom(interactiveLayerAtom);
  const { species, kingdoms } = hexagon;
  const count = species.length;
  const largest = kingdoms[0]?.count ?? 0;

  return (
    <div className="w-[288px] max-w-full space-y-4">
      <p className="flex items-baseline gap-2">
        <span className="text-2xl leading-8 font-extrabold">{count}</span>
        <span className="text-sm leading-5 font-medium text-muted-foreground">
          {t("observed", { count })}
        </span>
      </p>
      <div className="space-y-2.5">
        <p className="text-2xs leading-4 font-bold tracking-[1px] text-muted-foreground uppercase">
          {t("by-kingdom")}
        </p>
        <ul className="space-y-2.5">
          {kingdoms.map((item) => (
            <li
              key={item.kingdom}
              className="flex h-5 items-center gap-2.5 text-sm leading-5"
            >
              <span className="w-[78px] shrink-0 font-semibold">
                {t(`kingdoms.${item.kingdom}`)}
              </span>
              <span
                aria-hidden="true"
                className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
              >
                <span
                  data-slot="kingdom-bar"
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${(item.count / largest) * 100}%` }}
                />
              </span>
              <span className="w-8 shrink-0 text-right font-bold">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant="secondary"
        size="lg"
        className="h-11 w-full text-xs font-bold tracking-[1.8px]"
        onClick={() => {
          setSpeciesList(hexagon);
          setInteractiveLayer(null);
        }}
      >
        {t("view-all", { count })}
        <ArrowRightIcon aria-hidden />
      </Button>
    </div>
  );
};

export default SpeciesRichnessTooltip;
