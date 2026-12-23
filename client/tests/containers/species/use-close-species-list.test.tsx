import { act, renderHook } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import type { PropsWithChildren } from "react";
import { describe, expect, it } from "vitest";
import { speciesListAtom } from "@/containers/species/store";
import { useCloseSpeciesList } from "@/containers/species/use-close-species-list";
import { tourStepIndexAtom } from "@/containers/tour/store";
import { HEXAGON } from "./fixtures";

const hidden = encodeURIComponent(
  JSON.stringify({ richness: { visibility: false } }),
);

function renderAt(searchParams: string) {
  const store = createStore();
  store.set(speciesListAtom, HEXAGON);
  const wrapper = ({ children }: PropsWithChildren) => (
    <NuqsTestingAdapter searchParams={searchParams}>
      <Provider store={store}>{children}</Provider>
    </NuqsTestingAdapter>
  );
  renderHook(() => useCloseSpeciesList(), { wrapper });
  return store;
}

describe("useCloseSpeciesList", () => {
  it("keeps the list open while its layer is visible", () => {
    const store = renderAt("?layers=richness");

    expect(store.get(speciesListAtom)).toBe(HEXAGON);
  });

  it.each([
    ["its layer is removed", "?layers=other"],
    ["its layer is hidden", `?layers=richness&layers-settings=${hidden}`],
    ["an upload starts", "?layers=richness&mapStatus=upload"],
    ["an analysis is open", "?layers=richness&mapStatus=analysis"],
  ])("closes the list when %s", (_, searchParams) => {
    expect(renderAt(searchParams).get(speciesListAtom)).toBeNull();
  });

  it("closes the list when the map tour starts", () => {
    const store = renderAt("?layers=richness");

    act(() => store.set(tourStepIndexAtom, 0));

    expect(store.get(speciesListAtom)).toBeNull();
  });
});
