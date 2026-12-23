import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from "nuqs/adapters/testing";
import { describe, expect, it, vi } from "vitest";
import { AnalysisMobileNav } from "@/containers/mobile-nav/analysis-mobile-nav";
import { speciesListAtom } from "@/containers/species/store";
import messages from "@/i18n/messages/en.json";
import { HEXAGON } from "@/tests/containers/species/fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

const renderAt = (
  searchParams: string,
  onUrlUpdate?: OnUrlUpdateFunction,
  store = createStore(),
) =>
  render(
    <NuqsTestingAdapter searchParams={searchParams} onUrlUpdate={onUrlUpdate}>
      <Provider store={store}>
        <NextIntlClientProvider locale="en" messages={messages}>
          <AnalysisMobileNav />
        </NextIntlClientProvider>
      </Provider>
    </NuqsTestingAdapter>,
  );

describe("@containers/mobile-nav/analysis-mobile-nav", () => {
  it("clears the view when Map is tapped from the results", async () => {
    const user = userEvent.setup();
    const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
    renderAt("?mapStatus=analysis&view=results", onUrlUpdate);

    await user.click(screen.getByRole("button", { name: "Map" }));

    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.has("view")).toBe(false);
  });

  it("sets view=data when Data is tapped from the results", async () => {
    const user = userEvent.setup();
    const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
    renderAt("?mapStatus=analysis&view=results", onUrlUpdate);

    await user.click(screen.getByRole("button", { name: "Data" }));

    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get("view")).toBe(
      "data",
    );
  });

  it.each(["Analysis", "Map", "Data"])(
    "closes the species list from %s",
    async (name) => {
      const user = userEvent.setup();
      const store = createStore();
      store.set(speciesListAtom, HEXAGON);
      renderAt("?mapStatus=analysis", undefined, store);

      await user.click(screen.getByRole("button", { name }));

      expect(store.get(speciesListAtom)).toBeNull();
    },
  );

  it("closes the species list when the visitor leaves the analysis", async () => {
    const user = userEvent.setup();
    const store = createStore();
    store.set(speciesListAtom, HEXAGON);
    renderAt("?mapStatus=analysis", undefined, store);

    await user.click(screen.getByRole("button", { name: /leave analysis/i }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: messages.analysis["leave-dialog"].confirm,
      }),
    );

    await waitFor(() => expect(store.get(speciesListAtom)).toBeNull());
  });

  it("opens the leave dialog when the close button is tapped", async () => {
    const user = userEvent.setup();
    renderAt("?mapStatus=analysis&view=results");

    await user.click(screen.getByRole("button", { name: /leave analysis/i }));

    expect(
      screen.getByRole("dialog", { name: /leave current analysis/i }),
    ).toBeInTheDocument();
  });
});
