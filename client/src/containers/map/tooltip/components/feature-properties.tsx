import { useFormatter, useLocale, useTranslations } from "next-intl";
import { type FC, Fragment } from "react";
import type { InteractionKeyFormat } from "@/types";

const LOCALE_SUFFIX = /_(EN|FR)$/;

interface FeaturePropertiesTooltipProps {
  properties: Record<string, unknown>;
  formats?: Record<string, InteractionKeyFormat> | null;
}

function localizedRows(
  properties: Record<string, unknown>,
  locale: string,
): [string, unknown][] {
  const rows = new Map<string, unknown>();
  for (const key of Object.keys(properties)) {
    const baseKey = key.replace(LOCALE_SUFFIX, "");
    if (baseKey === key) {
      rows.set(key, properties[key]);
      continue;
    }
    if (rows.has(baseKey)) continue;
    rows.set(
      baseKey,
      properties[`${baseKey}_${locale.toUpperCase()}`] ??
        properties[`${baseKey}_EN`],
    );
  }
  return [...rows];
}

const FeaturePropertiesTooltip: FC<FeaturePropertiesTooltipProps> = ({
  properties,
  formats,
}) => {
  const t = useTranslations("map.popup-properties");
  const locale = useLocale();
  const format = useFormatter();

  const formatValue = (key: string, rawValue: unknown): string => {
    const keyFormat = formats?.[key];
    const numeric = Number(rawValue);
    if (
      !keyFormat ||
      rawValue === null ||
      rawValue === "" ||
      Number.isNaN(numeric)
    ) {
      return String(rawValue ?? "");
    }
    const maximumFractionDigits = keyFormat.maximum_fraction_digits ?? 2;
    if (keyFormat.style === "percent") {
      return format.number(numeric / 100, {
        style: "percent",
        maximumFractionDigits,
      });
    }
    const number = format.number(numeric, { maximumFractionDigits });
    return keyFormat.unit ? `${number} ${keyFormat.unit}` : number;
  };

  return (
    <dl className="grid grid-cols-[100px_minmax(0,1fr)] items-baseline gap-x-2 gap-y-3">
      {localizedRows(properties, locale).map(([key, rawValue]) => {
        const value = formatValue(key, rawValue);
        return (
          <Fragment key={key}>
            <dt className="w-[100px] text-xs font-bold uppercase leading-4 tracking-[1.2px] text-muted-foreground">
              {t(key)}
            </dt>
            <dd className="min-w-0 break-words text-sm font-normal leading-5 text-popover-foreground">
              {value || "-"}
            </dd>
          </Fragment>
        );
      })}
    </dl>
  );
};

export default FeaturePropertiesTooltip;
