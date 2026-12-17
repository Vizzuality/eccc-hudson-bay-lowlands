import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { useDataLayersSearch, useLayerIds } from "@/app/[locale]/url-store";
import Main from "@/containers/map-sidebar/main";
import { useTranslatedDatasets } from "@/hooks/use-datasets";
import messages from "@/i18n/messages/en.json";
import {
  CATEGORIES,
  DATA_LAYERS,
  TOTAL_LAYER_COUNT,
} from "@/tests/helpers/mocks";

const mockSetLayerIds = vi.fn();
const mockSetDataLayersSearch = vi.fn();

vi.mock("@/app/[locale]/url-store", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/app/[locale]/url-store")>();
  return {
    ...actual,
    useLayerIds: vi.fn(),
    useDataLayersSearch: vi.fn(() => ({
      dataLayersSearch: null as string | null,
      setDataLayersSearch: mockSetDataLayersSearch,
    })),
  };
});

vi.mock("@/hooks/use-categories", () => ({
  useCategories: vi.fn(() => ({
    categoryItems: CATEGORIES,
    totalLayerCount: TOTAL_LAYER_COUNT,
    isCategoriesLoading: false,
    category: null,
  })),
}));

vi.mock("@/hooks/use-datasets", () => ({
  useTranslatedDatasets: vi.fn(() => ({
    data: DATA_LAYERS,
    isFetching: false,
  })),
}));

let capturedListProps: Record<string, unknown> = {};
let capturedBottomBarProps: Record<string, unknown> = {};

vi.mock("@/containers/data-layers/search", () => ({
  default: () => <div data-testid="search" />,
}));

vi.mock("@/containers/data-layers/category-selector", () => ({
  default: () => <div data-testid="category-selector" />,
}));

vi.mock("@/containers/data-layers/list", () => ({
  default: (props: Record<string, unknown>) => {
    capturedListProps = props;
    return <div data-testid="data-layers-list" />;
  },
}));

vi.mock("@/containers/data-layers/bottom-bar", () => ({
  default: (props: Record<string, unknown>) => {
    capturedBottomBarProps = props;
    return <div data-testid="bottom-bar" />;
  },
}));

vi.mock("@/containers/data-layers/empty-state", () => ({
  default: ({ search }: { search: string }) => (
    <div data-testid="empty-state">{search}</div>
  ),
}));

vi.mock("@/containers/feedback/cta", () => ({
  default: () => <div data-testid="feedback-cta" />,
}));

vi.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

function setupHooks(layerIds: string[] = []) {
  (useLayerIds as Mock).mockReturnValue({
    layerIds,
    setLayerIds: mockSetLayerIds,
  });
}

const renderMain = () => {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <Main />
    </NextIntlClientProvider>,
  );
};

describe("@containers/map-sidebar/main", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedListProps = {};
    capturedBottomBarProps = {};
    (useDataLayersSearch as Mock).mockReturnValue({
      dataLayersSearch: null,
      setDataLayersSearch: mockSetDataLayersSearch,
    });
    (useTranslatedDatasets as Mock).mockReturnValue({
      data: DATA_LAYERS,
      isFetching: false,
    });
  });

  it("renders the title and description", () => {
    setupHooks();
    renderMain();

    expect(
      screen.getByRole("heading", { name: /discover the hudson/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/explore and combine/i)).toBeInTheDocument();
  });

  it("renders a passed header instead of the title and description", () => {
    setupHooks();
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <Main header={<h1>Custom header</h1>} />
      </NextIntlClientProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Custom header" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /discover the hudson/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/explore and combine/i)).not.toBeInTheDocument();
  });

  it("passes datasets to DataLayersList", () => {
    setupHooks(["layer-a", "layer-b"]);
    renderMain();

    expect(capturedListProps.datasets).toBeDefined();
    expect(Array.isArray(capturedListProps.datasets)).toBe(true);
  });

  it("passes active layer count to DataLayersBottomBar", () => {
    setupHooks(["layer-a", "layer-b", "layer-c"]);
    renderMain();

    expect(capturedBottomBarProps.activeDataCount).toBe(3);
  });

  it("clears all layers when onRemoveAll is called", () => {
    setupHooks(["layer-a", "layer-b"]);
    renderMain();

    const onRemoveAll = capturedBottomBarProps.onRemoveAll as () => void;
    onRemoveAll();

    expect(mockSetLayerIds).toHaveBeenCalledWith([]);
  });

  it("shows the empty state instead of the list when a search finds nothing", () => {
    setupHooks();
    (useDataLayersSearch as Mock).mockReturnValue({
      dataLayersSearch: "permafrost",
      setDataLayersSearch: mockSetDataLayersSearch,
    });
    (useTranslatedDatasets as Mock).mockReturnValue({
      data: [],
      isFetching: false,
    });
    renderMain();

    expect(screen.getByTestId("empty-state")).toHaveTextContent("permafrost");
    expect(screen.queryByTestId("data-layers-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("feedback-cta")).toBeInTheDocument();
  });

  it("shows the feedback card after the list once datasets are loaded", () => {
    setupHooks();
    renderMain();

    const list = screen.getByTestId("data-layers-list");
    const cta = screen.getByTestId("feedback-cta");
    expect(
      list.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("hides the feedback card while datasets load", () => {
    setupHooks();
    (useTranslatedDatasets as Mock).mockReturnValue({
      data: undefined,
      isFetching: true,
    });
    renderMain();

    expect(screen.queryByTestId("feedback-cta")).not.toBeInTheDocument();
  });
});
