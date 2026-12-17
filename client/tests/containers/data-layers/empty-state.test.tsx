import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from "nuqs/adapters/testing";
import { describe, expect, it, vi } from "vitest";
import DataLayersEmptyState from "@/containers/data-layers/empty-state";
import messages from "@/i18n/messages/en.json";

const renderEmptyState = () => {
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>();
  render(
    <NuqsTestingAdapter
      searchParams="?category=2&dataLayersSearch=permafrost"
      onUrlUpdate={onUrlUpdate}
    >
      <NextIntlClientProvider locale="en" messages={messages}>
        <DataLayersEmptyState search="permafrost" />
      </NextIntlClientProvider>
    </NuqsTestingAdapter>,
  );
  return { onUrlUpdate };
};

describe("@containers/data-layers/empty-state", () => {
  it("names the search that found nothing", () => {
    renderEmptyState();

    expect(screen.getByRole("status")).toHaveTextContent(
      "No data layers match “permafrost”",
    );
  });

  it("searches a popular term across all categories", async () => {
    const user = userEvent.setup();
    const { onUrlUpdate } = renderEmptyState();

    await user.click(screen.getByRole("button", { name: "Treaties" }));

    const { searchParams } = onUrlUpdate.mock.lastCall?.[0] ?? {};
    expect(searchParams?.get("dataLayersSearch")).toBe("Treaties");
    expect(searchParams?.has("category")).toBe(false);
  });

  it("clears the search but keeps the category", async () => {
    const user = userEvent.setup();
    const { onUrlUpdate } = renderEmptyState();

    await user.click(screen.getByRole("button", { name: "Clear search" }));

    const { searchParams } = onUrlUpdate.mock.lastCall?.[0] ?? {};
    expect(searchParams?.has("dataLayersSearch")).toBe(false);
    expect(searchParams?.get("category")).toBe("2");
  });
});
