import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import SpeciesAvatar from "@/containers/species/list/avatar";
import type { SpeciesRow as SpeciesRowData } from "@/containers/species/types";

const ROW_STYLES = "flex h-18 items-center gap-3 rounded-2xl p-3";

const SpeciesRow: FC<{ row: SpeciesRowData }> = ({ row }) => {
  const t = useTranslations("species");
  const { commonName, scientificName, kingdom, records, iucn, gbifKey } = row;
  const iucnKey = `iucn.${iucn}`;
  const meta = [
    t(`kingdoms.${kingdom}`),
    t("records", { count: records }),
    iucn && (t.has(iucnKey) ? t(iucnKey) : iucn),
  ].filter(Boolean);

  const content = (
    <>
      <SpeciesAvatar kingdom={kingdom} />
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <p className="truncate text-sm leading-5 font-bold">
          {commonName ?? <i lang="la">{scientificName}</i>}
        </p>
        {commonName && (
          <p
            lang="la"
            className="truncate text-sm leading-5 font-medium text-muted-foreground italic"
          >
            {scientificName}
          </p>
        )}
        <p className="truncate pt-[3px] text-2xs leading-normal font-medium text-muted-foreground">
          {meta.join(" · ")}
        </p>
      </div>
    </>
  );

  if (gbifKey === null) return <div className={ROW_STYLES}>{content}</div>;

  return (
    <a
      href={`https://www.gbif.org/species/${gbifKey}`}
      target="_blank"
      rel="noreferrer"
      className={`${ROW_STYLES} outline-none hover:bg-slate-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset`}
    >
      {content}
      <span className="flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2.5 py-1.5 text-2xs leading-3 font-bold tracking-[1.2px] uppercase">
        GBIF
        <ExternalLinkIcon aria-hidden className="size-3" />
      </span>
    </a>
  );
};

export default SpeciesRow;
