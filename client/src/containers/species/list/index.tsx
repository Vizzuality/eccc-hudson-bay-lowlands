"use client";

import { useSetAtom } from "jotai";
import { ArrowLeftIcon, SearchIcon, XIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { type FC, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import SpeciesRow from "@/containers/species/list/row";
import { speciesListAtom } from "@/containers/species/store";
import {
  type Kingdom,
  SPECIES_SORTS,
  type SpeciesHexagon,
  type SpeciesSort,
} from "@/containers/species/types";
import { buildRows, filterRows, sortRows } from "@/containers/species/utils";
import { useSpecies } from "@/hooks/use-species";
import { cn } from "@/lib/utils";

const MAX_SKELETON_ROWS = 8;

const SpeciesList: FC<{
  hexagon: SpeciesHexagon;
  backTo?: "map" | "datasets";
}> = ({ hexagon, backTo = "map" }) => {
  const t = useTranslations("species");
  const locale = useLocale();
  const format = useFormatter();
  const setSpeciesList = useSetAtom(speciesListAtom);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [search, setSearch] = useState("");
  const [kingdom, setKingdom] = useState<Kingdom | null>(null);
  const [sort, setSort] = useState<SpeciesSort>("records");
  const { species, kingdoms, areaKm2, firstYear, lastYear } = hexagon;
  const { data: info, isLoading } = useSpecies(species.map(({ key }) => key));

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const rows = sortRows(
    filterRows(buildRows(species, info, locale), { search, kingdom }),
    sort,
    locale,
  );
  const filters = [
    { value: null, label: t("all", { count: species.length }) },
    ...kingdoms.map(({ kingdom: value, count }) => ({
      value,
      label: t("kingdom-count", { kingdom: t(`kingdoms.${value}`), count }),
    })),
  ];

  return (
    <ScrollArea className="@container min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!">
      <div className="space-y-4 px-6 pb-12 max-lg:pb-32">
        <Button
          variant="clean"
          onClick={() => setSpeciesList(null)}
          className="h-5 rounded-sm text-xs font-bold tracking-[1.8px] uppercase"
        >
          <ArrowLeftIcon aria-hidden />
          {t(`back-to.${backTo}`)}
        </Button>
        <header className="space-y-3">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-xl outline-none lg:@md:text-4xl"
          >
            {t("title")}
          </h1>
          <p className="text-sm leading-5 font-medium text-muted-foreground">
            {t("description", {
              count: species.length,
              area: format.number(areaKm2, { maximumFractionDigits: 1 }),
              years:
                firstYear === lastYear
                  ? String(firstYear)
                  : `${firstYear}–${lastYear}`,
            })}
          </p>
        </header>
        <InputGroup className="h-12 rounded-full bg-white p-4">
          <InputGroupInput
            aria-label={t("search")}
            placeholder={t("search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search !== "" && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={t("clear")}
                onClick={() => setSearch("")}
              >
                <XIcon className="size-4" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
        <fieldset
          aria-label={t("by-kingdom")}
          className="sticky top-0 z-10 flex flex-wrap gap-1"
        >
          {filters.map(({ value, label }) => {
            const isActive = kingdom === value;
            return (
              <Button
                key={label}
                size="sm"
                aria-pressed={isActive}
                onClick={() => setKingdom(value)}
                className={cn(
                  "text-xs leading-5 font-bold tracking-normal normal-case",
                  isActive
                    ? "shadow-md"
                    : "border bg-white/80 text-muted-foreground shadow-sm backdrop-blur-lg hover:bg-white",
                )}
              >
                {label}
              </Button>
            );
          })}
        </fieldset>
        <div className="rounded-3xl bg-card p-2">
          <div className="flex items-center justify-between px-3 py-2 text-2xs font-medium">
            <Select
              value={sort}
              onValueChange={(value) => setSort(value as SpeciesSort)}
            >
              <SelectTrigger
                aria-label={t("sort.label")}
                className="gap-1 rounded-sm border-0 p-0 text-2xs shadow-none data-[size=default]:h-4 [&_svg]:size-3!"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="start">
                {SPECIES_SORTS.map((value) => (
                  <SelectItem key={value} value={value} className="text-xs">
                    {t(`sort.${value}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <output className="text-muted-foreground">
              {t("count", { count: rows.length })}
            </output>
          </div>
          {isLoading ? (
            <div aria-hidden="true">
              {species.slice(0, MAX_SKELETON_ROWS).map(({ key }) => (
                <div key={key} className="flex h-18 items-center gap-3 p-3">
                  <Skeleton className="size-12 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2 bg-slate-200" />
                    <Skeleton className="h-3 w-1/3 bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {rows.map((row) => (
                <li key={row.key}>
                  <SpeciesRow row={row} />
                </li>
              ))}
            </ul>
          )}
          {!isLoading && rows.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              {t("empty")}
            </p>
          )}
        </div>
        <p className="text-2xs leading-normal font-medium text-muted-foreground">
          {t("attribution")}
        </p>
      </div>
    </ScrollArea>
  );
};

export default SpeciesList;
