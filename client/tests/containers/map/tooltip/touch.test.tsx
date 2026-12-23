import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, waitFor } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { interactiveLayerAtom } from "@/containers/map/store";
import MapTooltip from "@/containers/map/tooltip";
import messages from "@/i18n/messages/en.json";
import { getHblAreaConfig } from "@/lib/api/config";

type Listener = (event: unknown) => void;
type Point = { x: number; y: number };

const { fakeMap, listeners } = vi.hoisted(() => {
  const listeners = new Map<string, Set<Listener>>();
  const fakeMap = {
    getMap: () => null,
    on: (type: string, ...rest: unknown[]) => {
      if (rest.length > 1) return;
      const set = listeners.get(type) ?? new Set();
      listeners.set(type, set.add(rest[0] as Listener));
    },
    off: (type: string, ...rest: unknown[]) => {
      listeners.get(type)?.delete(rest[0] as Listener);
    },
    queryRenderedFeatures: () => [
      {
        layer: { id: "lakes" },
        geometry: { type: "Point", coordinates: [-82, 53] },
        properties: { name: "Hawley Lake" },
      },
    ],
  };
  return { fakeMap, listeners };
});

vi.mock("react-map-gl/mapbox", () => ({
  useMap: () => ({ current: fakeMap }),
  Popup: () => null,
}));

const HBL_AREA = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-95, 45],
        [-75, 45],
        [-75, 60],
        [-95, 60],
        [-95, 45],
      ],
    ],
  },
};

const LAYERS = [
  {
    id: "lakes",
    format: "vector",
    path: null,
    metadata: { title: { en: "Lakes", fr: "Lacs" } },
    config: {
      styles: [],
      interaction_config: { type: "feature-value", keys: ["name"] },
    },
  },
];

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  API: async (config: unknown) => {
    if (config === getHblAreaConfig) return HBL_AREA;
    return { data: LAYERS };
  },
}));

function emit(type: string, points: Point[]) {
  const originalEvent = new Event(type, { cancelable: true });
  act(() => {
    for (const listener of listeners.get(type) ?? []) {
      listener({
        type,
        originalEvent,
        points,
        point: points[0],
        lngLat: { lng: -82, lat: 53 },
      });
    }
  });
  return originalEvent;
}

async function renderTooltip() {
  const store = createStore();
  render(
    <NuqsTestingAdapter searchParams="?layers=lakes">
      <QueryClientProvider client={new QueryClient()}>
        <Provider store={store}>
          <NextIntlClientProvider locale="en" messages={messages}>
            <MapTooltip />
          </NextIntlClientProvider>
        </Provider>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );
  await waitFor(() => expect(listeners.get("click")?.size).toBe(1));
  return () => store.get(interactiveLayerAtom)?.layers[0].layerId ?? null;
}

const FINGER = { x: 100, y: 100 };

describe("MapTooltip on touch screens", () => {
  beforeEach(() => listeners.clear());
  afterEach(() => vi.restoreAllMocks());

  it("opens on a tap that emits no click", async () => {
    const openLayer = await renderTooltip();

    emit("touchstart", [FINGER]);
    emit("touchend", [{ x: 103, y: 102 }]);

    expect(openLayer()).toBe("lakes");
  });

  it("stops the browser from sending a second event for the same tap", async () => {
    await renderTooltip();

    emit("touchstart", [FINGER]);

    expect(emit("touchend", [FINGER]).defaultPrevented).toBe(true);
  });

  it("stays closed after a pan, even one that ends where it started", async () => {
    const openLayer = await renderTooltip();

    emit("touchstart", [FINGER]);
    emit("touchmove", [{ x: 160, y: 100 }]);
    emit("touchmove", [FINGER]);
    emit("touchend", [FINGER]);

    expect(openLayer()).toBeNull();
  });

  it("stays closed after a pinch", async () => {
    const openLayer = await renderTooltip();

    emit("touchstart", [FINGER]);
    emit("touchstart", [FINGER, { x: 200, y: 200 }]);
    emit("touchend", [{ x: 200, y: 200 }]);
    emit("touchend", [FINGER]);

    expect(openLayer()).toBeNull();
  });

  it("stays closed after a long press", async () => {
    const openLayer = await renderTooltip();
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000);

    emit("touchstart", [FINGER]);
    now.mockReturnValue(2_000);
    emit("touchend", [FINGER]);

    expect(openLayer()).toBeNull();
  });
});
