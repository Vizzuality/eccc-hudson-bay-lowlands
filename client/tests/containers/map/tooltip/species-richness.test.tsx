import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { interactiveLayerAtom } from "@/containers/map/store";
import SpeciesRichnessTooltip from "@/containers/map/tooltip/components/species-richness";
import { speciesListAtom } from "@/containers/species/store";
import messages from "@/i18n/messages/en.json";
import { HEXAGON } from "@/tests/containers/species/fixtures";

function renderTooltip(hexagon = HEXAGON) {
  const store = createStore();
  store.set(interactiveLayerAtom, { longitude: 0, latitude: 0, layers: [] });
  render(
    <Provider store={store}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <SpeciesRichnessTooltip hexagon={hexagon} />
      </NextIntlClientProvider>
    </Provider>,
  );
  return store;
}

describe("SpeciesRichnessTooltip", () => {
  it("scales the bars to the largest kingdom", () => {
    renderTooltip();

    const barOf = (kingdom: string) =>
      screen
        .getByText(kingdom)
        .closest("li")
        ?.querySelector<HTMLElement>("[data-slot=kingdom-bar]")?.style.width;
    expect(barOf("Animalia")).toBe("100%");
    expect(barOf("Plantae")).toBe("50%");
  });

  it('leaves "all" out of the button when the hexagon has one species', () => {
    renderTooltip({
      ...HEXAGON,
      kingdoms: [{ kingdom: "animalia", count: 1 }],
      species: HEXAGON.species.slice(0, 1),
    });

    expect(
      screen.getByRole("button", { name: "View 1 species" }),
    ).toBeInTheDocument();
  });

  it("opens the list of its hexagon and closes the tooltip", async () => {
    const user = userEvent.setup();
    const store = renderTooltip();

    await user.click(
      screen.getByRole("button", { name: "View all 3 species" }),
    );

    expect(store.get(speciesListAtom)).toBe(HEXAGON);
    expect(store.get(interactiveLayerAtom)).toBeNull();
  });
});
