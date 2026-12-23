import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/api";
import { getSpeciesConfig } from "@/lib/api/config";
import { queryKeys } from "@/lib/query-keys";
import type { SpeciesResponse } from "@/types";

export function useSpecies(speciesKeys: string[]) {
  const keys = speciesKeys.toSorted((a, b) => a.localeCompare(b));

  return useQuery({
    queryKey: queryKeys.species.byKeys(keys).queryKey,
    queryFn: () => API<SpeciesResponse>(getSpeciesConfig(keys)),
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
    enabled: keys.length > 0,
  });
}
