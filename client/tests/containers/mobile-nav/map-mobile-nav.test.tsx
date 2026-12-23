import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from "nuqs/adapters/testing";
import { describe, expect, it, vi } from "vitest";
import { MapMobileNav } from "@/containers/mobile-nav/map-mobile-nav";
import { speciesListAtom } from "@/containers/species/store";
import messages from "@/i18n/messages/en.json";
import { HEXAGON } from "@/tests/containers/species/fixtures";

describe("@containers/mobile-nav/map-mobile-nav", () => {
  it("enters upload mode and clears the view when Analysis is tapped from the data view", async () => {
    const user = userEvent.setup();
    const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
    render(
      <NuqsTestingAdapter searchParams="?view=data" onUrlUpdate={onUrlUpdate}>
        <NextIntlClientProvider locale="en" messages={messages}>
          <MapMobileNav />
        </NextIntlClientProvider>
      </NuqsTestingAdapter>,
    );

    await user.click(screen.getByRole("button", { name: "Analysis" }));

    const searchParams = onUrlUpdate.mock.lastCall?.[0].searchParams;
    expect(searchParams?.get("mapStatus")).toBe("upload");
    expect(searchParams?.has("view")).toBe(false);
  });

  it.each(["Map", "Data"])("closes the species list from %s", async (name) => {
    const user = userEvent.setup();
    const store = createStore();
    store.set(speciesListAtom, HEXAGON);
    render(
      <NuqsTestingAdapter>
        <Provider store={store}>
          <NextIntlClientProvider locale="en" messages={messages}>
            <MapMobileNav />
          </NextIntlClientProvider>
        </Provider>
      </NuqsTestingAdapter>,
    );

    await user.click(screen.getByRole("button", { name }));

    expect(store.get(speciesListAtom)).toBeNull();
  });
});
