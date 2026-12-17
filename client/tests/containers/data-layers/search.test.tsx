import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { describe, expect, it } from "vitest";
import { useDataLayersSearch } from "@/app/[locale]/url-store";
import DataLayersSearch from "@/containers/data-layers/search";
import messages from "@/i18n/messages/en.json";

const SetSearchButton = ({ value }: { value: string | null }) => {
  const { setDataLayersSearch } = useDataLayersSearch();
  return (
    <button type="button" onClick={() => setDataLayersSearch(value)}>
      set search
    </button>
  );
};

const renderSearch = (value: string | null) =>
  render(
    <NuqsTestingAdapter searchParams="?dataLayersSearch=permafrost" hasMemory>
      <NextIntlClientProvider locale="en" messages={messages}>
        <DataLayersSearch />
        <SetSearchButton value={value} />
      </NextIntlClientProvider>
    </NuqsTestingAdapter>,
  );

describe("@containers/data-layers/search", () => {
  it("shows a search set from outside the input", async () => {
    const user = userEvent.setup();
    renderSearch("Treaties");

    await user.click(screen.getByRole("button", { name: "set search" }));

    expect(screen.getByRole("textbox")).toHaveValue("Treaties");
  });

  it("empties the input when the search is cleared from outside", async () => {
    const user = userEvent.setup();
    renderSearch(null);

    await user.click(screen.getByRole("button", { name: "set search" }));

    expect(screen.getByRole("textbox")).toHaveValue("");
  });
});
