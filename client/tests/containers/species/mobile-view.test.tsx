import { render, screen } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import MobileSpeciesView from "@/containers/species/mobile-view";
import { speciesListAtom } from "@/containers/species/store";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { HEXAGON } from "./fixtures";

vi.mock("@/hooks/use-is-mobile", () => ({ useIsMobile: vi.fn() }));
vi.mock("@/containers/species/list", () => ({
  default: () => <div data-testid="species-list" />,
}));

function renderView(open: boolean) {
  const store = createStore();
  if (open) store.set(speciesListAtom, HEXAGON);
  render(
    <Provider store={store}>
      <MobileSpeciesView />
    </Provider>,
  );
}

describe("@containers/species/mobile-view", () => {
  beforeEach(() => (useIsMobile as Mock).mockReturnValue(true));

  it("shows the open list on mobile", () => {
    renderView(true);

    expect(screen.getByTestId("species-list")).toBeInTheDocument();
  });

  it("does not mount a second list on desktop", () => {
    (useIsMobile as Mock).mockReturnValue(false);
    renderView(true);

    expect(screen.queryByTestId("species-list")).not.toBeInTheDocument();
  });

  it("shows nothing while the list is closed", () => {
    renderView(false);

    expect(screen.queryByTestId("species-list")).not.toBeInTheDocument();
  });
});
