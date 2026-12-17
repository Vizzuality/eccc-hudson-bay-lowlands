import { Search, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useDataLayersSearch } from "@/app/[locale]/url-store";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

const DataLayersSearch = () => {
  const t = useTranslations("data-layers");
  const { dataLayersSearch, setDataLayersSearch } = useDataLayersSearch();
  const [search, setSearch] = useState(dataLayersSearch);
  const [syncedSearch, setSyncedSearch] = useState(dataLayersSearch);
  if (dataLayersSearch !== syncedSearch) {
    setSyncedSearch(dataLayersSearch);
    setSearch(dataLayersSearch);
  }
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDataLayersSearch(search);
  };
  const handleReset = () => {
    setSearch("");
    setDataLayersSearch("");
  };

  return (
    <form onSubmit={handleSubmit} className="sticky top-4 z-20 px-6">
      <InputGroup className="bg-white/80 focus-within:bg-white rounded-full p-4 h-12">
        <InputGroupInput
          placeholder={t("search.placeholder")}
          value={search ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            setSearch(value);
            if (value === "") setDataLayersSearch("");
          }}
        />
        {(search ?? "") !== "" && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="button"
              size="icon-xs"
              onClick={handleReset}
              aria-label={t("search.clear")}
            >
              <XIcon className="size-4" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
};

export default DataLayersSearch;
