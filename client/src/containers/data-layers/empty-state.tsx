import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId } from "react";
import {
  useDataLayersSearch,
  useSearchAllCategories,
} from "@/app/[locale]/url-store";
import { Button } from "@/components/ui/button";

const POPULAR_SEARCHES = ["peat-depth", "flood", "snow", "treaties"] as const;

interface DataLayersEmptyStateProps {
  search: string;
}

const DataLayersEmptyState = ({ search }: DataLayersEmptyStateProps) => {
  const t = useTranslations("data-layers");
  const { setDataLayersSearch } = useDataLayersSearch();
  const searchAllCategories = useSearchAllCategories();
  const popularLabelId = useId();

  return (
    <section
      aria-label={t("empty.aria-label")}
      className="flex flex-col items-center gap-4 px-6 py-2"
    >
      <div className="rounded-full border border-secondary bg-white/40 p-4">
        <Image src="/images/file-search.svg" alt="" width={20} height={20} />
      </div>
      <div className="flex w-full flex-col gap-8 text-center">
        <output className="block space-y-2">
          <p className="text-[17px] font-bold text-foreground wrap-anywhere">
            {t("empty.title", { search })}
          </p>
          <p className="text-sm text-muted-foreground">
            {t("empty.description")}
          </p>
        </output>
        <div className="space-y-2">
          <p id={popularLabelId} className="text-sm text-muted-foreground">
            {t("empty.popular")}
          </p>
          <ul
            aria-labelledby={popularLabelId}
            className="flex flex-wrap items-center justify-center gap-[3px]"
          >
            {POPULAR_SEARCHES.map((key) => (
              <li key={`popular-search-${key}`}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="border border-white bg-white/40 font-normal tracking-normal normal-case backdrop-blur-sm"
                  onClick={() => searchAllCategories(t(`empty.terms.${key}`))}
                >
                  {t(`empty.terms.${key}`)}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-xs font-bold tracking-[1px]"
        onClick={() => setDataLayersSearch(null)}
      >
        {t("search.clear")}
      </Button>
    </section>
  );
};

export default DataLayersEmptyState;
