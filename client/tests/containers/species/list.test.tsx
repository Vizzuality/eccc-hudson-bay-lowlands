import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SpeciesList from "@/containers/species/list";
import { speciesListAtom } from "@/containers/species/store";
import type { SpeciesHexagon } from "@/containers/species/types";
import en from "@/i18n/messages/en.json";
import fr from "@/i18n/messages/fr.json";
import { HEXAGON } from "./fixtures";

const mockAPI = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, API: mockAPI };
});

const RESPONSE = {
  CAR: { name: { en: "Caribou", fr: "Caribou" }, gbif_key: 5220114 },
  GOO: { name: { en: "Canada goose", fr: null }, gbif_key: null },
  SPR: { name: { en: "Black spruce", fr: "Épinette noire" }, gbif_key: 5284 },
};

function renderList(hexagon: SpeciesHexagon = HEXAGON, locale = "en") {
  const store = createStore();
  store.set(speciesListAtom, hexagon);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retryDelay: 1 } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <NextIntlClientProvider
          locale={locale}
          messages={locale === "fr" ? fr : en}
        >
          <SpeciesList hexagon={hexagon} />
        </NextIntlClientProvider>
      </Provider>
    </QueryClientProvider>,
  );
  return store;
}

const rowOf = async (text: string) => {
  const item = (await screen.findByText(text)).closest("li");
  if (!item) throw new Error(`No row for ${text}`);
  return within(item);
};

describe("@containers/species/list", () => {
  beforeEach(() => {
    mockAPI.mockReset();
    mockAPI.mockResolvedValue(RESPONSE);
  });

  it("shows the common name above the scientific name, most recorded first", async () => {
    renderList();

    const caribou = await rowOf("Caribou");
    expect(caribou.getByText("Rangifer tarandus")).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("listitem")
        .map((item) => item.querySelector("p")?.textContent),
    ).toEqual(["Caribou", "Black spruce", "Canada goose"]);
  });

  it("shows the scientific name once when the locale has no common name", async () => {
    renderList(HEXAGON, "fr");
    await screen.findByText("Épinette noire");

    expect(screen.getAllByText("Branta canadensis")).toHaveLength(1);
    expect(screen.queryByText("Canada goose")).not.toBeInTheDocument();
  });

  it("still lists every species when the lookup fails", async () => {
    mockAPI.mockRejectedValue(new Error("down"));
    renderList();

    expect(await screen.findByText("Rangifer tarandus")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("narrows the rows and the count by search and kingdom", async () => {
    const user = userEvent.setup();
    renderList();
    await screen.findByText("Caribou");

    await user.click(screen.getByRole("button", { name: "Animalia (2)" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("2 species");

    await user.type(screen.getByRole("textbox"), "goose");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("1 species");
  });

  it("says so when nothing matches", async () => {
    const user = userEvent.setup();
    renderList();
    await screen.findByText("Caribou");

    await user.type(screen.getByRole("textbox"), "zzz");

    expect(
      screen.getByText("No species match your search."),
    ).toBeInTheDocument();
  });

  it("links to GBIF only the species with a GBIF key", async () => {
    renderList();

    const caribou = await rowOf("Caribou");
    const link = caribou.getByRole("link", { name: /^View Caribou on GBIF/ });
    expect(link).toHaveAttribute(
      "href",
      "https://www.gbif.org/species/5220114",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).not.toContainElement(caribou.getByText("Caribou"));
    expect(
      (await rowOf("Canada goose")).queryByRole("link"),
    ).not.toBeInTheDocument();
  });

  it("names known IUCN categories and shows unknown codes as they are", async () => {
    renderList();

    expect(
      (await rowOf("Caribou")).getByText(
        /^Animalia · 128 records · Vulnerable$/,
      ),
    ).toBeInTheDocument();
    expect(
      (await rowOf("Black spruce")).getByText(/· XX$/),
    ).toBeInTheDocument();
    expect(
      (await rowOf("Canada goose")).getByText(/^Animalia · 1 record$/),
    ).toBeInTheDocument();
  });

  it.each([
    [2025, "from 2000–2025."],
    [2000, "from 2000."],
  ])("describes records up to %i as %s", (lastYear, text) => {
    renderList({ ...HEXAGON, lastYear });

    expect(screen.getByText(new RegExp(text))).toBeInTheDocument();
  });

  it("closes from Back to map", async () => {
    const user = userEvent.setup();
    const store = renderList();

    await user.click(screen.getByRole("button", { name: "Back to map" }));

    expect(store.get(speciesListAtom)).toBeNull();
  });

  it("moves focus to the heading when it opens", async () => {
    renderList();

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Species in active hexagon" }),
      ).toHaveFocus(),
    );
  });
});
