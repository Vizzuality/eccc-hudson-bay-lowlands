import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import FeaturePropertiesTooltip from "@/containers/map/tooltip/components/feature-properties";
import en from "@/i18n/messages/en.json";
import fr from "@/i18n/messages/fr.json";

const kba = {
  Name_EN: "Miinshtuk-Wiinebek",
  Name_FR: "Miinshtuk-Wiinebek (fr)",
  Level_EN: "National",
  Level_FR: "Nationale",
  Area: 7599.1327,
  PercentProtected: 5.2,
};

const formats = {
  Area: { style: "unit" as const, unit: "km²", maximum_fraction_digits: 2 },
  PercentProtected: { style: "percent" as const, maximum_fraction_digits: 0 },
};

function renderIn(locale: "en" | "fr") {
  render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : fr}
    >
      <FeaturePropertiesTooltip properties={kba} formats={formats} />
    </NextIntlClientProvider>,
  );
}

describe("@containers/map/tooltip/components/feature-properties", () => {
  it("shows one row per locale pair with the active locale's value", () => {
    renderIn("fr");

    expect(screen.getAllByRole("term").map((el) => el.textContent)).toEqual([
      "Nom",
      "Niveau",
      "Superficie",
      "Protégée",
    ]);
    expect(screen.getByText("Miinshtuk-Wiinebek (fr)")).toBeInTheDocument();
    expect(screen.getByText("Nationale")).toBeInTheDocument();
  });

  it("formats unit and percent values", () => {
    renderIn("en");

    expect(screen.getByText("7,599.13 km²")).toBeInTheDocument();
    expect(screen.getByText("5%")).toBeInTheDocument();
  });
});
