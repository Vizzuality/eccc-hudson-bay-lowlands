import { render, screen } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { speciesListAtom } from "@/containers/species/store";
import messages from "@/i18n/messages/en.json";
import { HEXAGON } from "@/tests/containers/species/fixtures";
import { DATA_LAYERS } from "@/tests/helpers/mocks";

const mockIsMobile = vi.hoisted(() => vi.fn(() => false));

vi.mock("@/hooks/use-is-mobile", () => ({ useIsMobile: mockIsMobile }));

vi.mock("@/containers/species/list", () => ({
  default: ({ backTo }: { backTo?: string }) => (
    <div data-testid="species-list" data-back-to={backTo} />
  ),
}));

vi.mock("@/hooks/use-datasets", () => ({
  useTranslatedDatasets: vi.fn(() => ({
    data: DATA_LAYERS,
    isFetching: false,
  })),
}));

let capturedListProps: Record<string, unknown> = {};

vi.mock("@/containers/data-layers/list", () => ({
  default: (props: Record<string, unknown>) => {
    capturedListProps = props;
    return <div data-testid="data-layers-list" />;
  },
}));

vi.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="scroll-area" className={className}>
      {children}
    </div>
  ),
}));

const renderPanel = async (
  searchParams = "?datasets=true",
  store = createStore(),
) => {
  const { default: DataLayersPanel } = await import(
    "@/containers/data-layers/panel"
  );
  return render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <Provider store={store}>
        <NextIntlClientProvider locale="en" messages={messages}>
          <DataLayersPanel />
        </NextIntlClientProvider>
      </Provider>
    </NuqsTestingAdapter>,
  );
};

describe("@containers/data-layers/panel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedListProps = {};
    mockIsMobile.mockReturnValue(false);
  });

  it.each([
    ["open", "?mapStatus=analysis&datasets=true", "datasets"],
    ["closed", "?mapStatus=analysis", "map"],
  ])(
    "shows the species list during an analysis, then goes back to %s",
    async (state, searchParams, backTo) => {
      const store = createStore();
      store.set(speciesListAtom, HEXAGON);
      const { container } = await renderPanel(searchParams, store);
      const panel = container.firstElementChild;

      expect(screen.getByTestId("species-list")).toHaveAttribute(
        "data-back-to",
        backTo,
      );
      expect(screen.queryByTestId("data-layers-list")).not.toBeInTheDocument();
      expect(panel).toHaveAttribute("data-state", "open");

      act(() => store.set(speciesListAtom, null));

      expect(screen.queryByTestId("species-list")).not.toBeInTheDocument();
      expect(panel).toHaveAttribute("data-state", state);
    },
  );

  it.each([
    ["outside an analysis", "?datasets=true", false],
    ["on mobile", "?mapStatus=analysis", true],
  ])(
    "does not mount a second species list %s",
    async (_, searchParams, isMobile) => {
      mockIsMobile.mockReturnValue(isMobile);
      const store = createStore();
      store.set(speciesListAtom, HEXAGON);
      await renderPanel(searchParams, store);

      expect(screen.queryByTestId("species-list")).not.toBeInTheDocument();
    },
  );

  it("renders DataLayersList with fetched datasets", async () => {
    await renderPanel();

    expect(screen.getByTestId("data-layers-list")).toBeInTheDocument();
    expect(capturedListProps.datasets).toEqual(DATA_LAYERS);
    expect(capturedListProps.isLoading).toBe(false);
  });

  it("passes empty array when data is undefined", async () => {
    const { useTranslatedDatasets } = await import("@/hooks/use-datasets");
    vi.mocked(useTranslatedDatasets).mockReturnValue({
      data: undefined,
      isFetching: true,
    } as ReturnType<typeof useTranslatedDatasets>);

    await renderPanel();

    expect(capturedListProps.datasets).toEqual([]);
    expect(capturedListProps.isLoading).toBe(true);
  });
});
