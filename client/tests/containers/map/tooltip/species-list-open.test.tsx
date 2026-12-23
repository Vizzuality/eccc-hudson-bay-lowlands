import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, waitFor } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { expect, it, vi } from "vitest";
import { interactiveLayerAtom } from "@/containers/map/store";
import MapTooltip from "@/containers/map/tooltip";
import { speciesListAtom } from "@/containers/species/store";
import messages from "@/i18n/messages/en.json";
import { getHblAreaConfig } from "@/lib/api/config";
import { HEXAGON } from "@/tests/containers/species/fixtures";

const { fakeMap, clickListeners } = vi.hoisted(() => {
  const clickListeners = new Set<(event: unknown) => void>();
  const fakeMap = {
    getMap: () => null,
    on: (type: string, listener: (event: unknown) => void) => {
      if (type === "click") clickListeners.add(listener);
    },
    off: (type: string, listener: (event: unknown) => void) => {
      if (type === "click") clickListeners.delete(listener);
    },
    queryRenderedFeatures: () => [
      {
        layer: { id: "richness-coarse" },
        geometry: { type: "Point", coordinates: [-82, 53] },
        properties: { isea3h_cell_code: "1111111111111111111" },
      },
    ],
  };
  return { fakeMap, clickListeners };
});

vi.mock("react-map-gl/mapbox", () => ({
  useMap: () => ({ current: fakeMap }),
  Popup: () => null,
}));

const LAYERS = [
  {
    id: "richness",
    format: "vector",
    path: null,
    metadata: { title: { en: "Species Richness", fr: "Richesse" } },
    config: {
      styles: [{ id: "richness-coarse", type: "fill" }],
      interaction_config: {
        type: "species-richness",
        keys: ["isea3h_cell_code"],
      },
    },
  },
];

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  API: async (config: unknown) =>
    config === getHblAreaConfig ? null : { data: LAYERS },
}));

it("opens the tooltip of a clicked hexagon and leaves the open species list unchanged", async () => {
  const store = createStore();
  store.set(speciesListAtom, HEXAGON);
  render(
    <NuqsTestingAdapter searchParams="?layers=richness">
      <QueryClientProvider client={new QueryClient()}>
        <Provider store={store}>
          <NextIntlClientProvider locale="en" messages={messages}>
            <MapTooltip />
          </NextIntlClientProvider>
        </Provider>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );
  await waitFor(() => expect(clickListeners.size).toBe(1));

  act(() => {
    for (const listener of clickListeners) {
      listener({ point: { x: 100, y: 100 }, lngLat: { lng: -82, lat: 53 } });
    }
  });

  expect(store.get(speciesListAtom)).toBe(HEXAGON);
  expect(store.get(interactiveLayerAtom)?.layers).toMatchObject([
    { features: [{ properties: { isea3h_cell_code: "1111111111111111111" } }] },
  ]);
});
