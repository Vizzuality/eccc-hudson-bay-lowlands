import { useTranslations } from "next-intl";
import { type FC, Fragment } from "react";

interface FeaturePropertiesTooltipProps {
  properties: Record<string, unknown>;
}

const FeaturePropertiesTooltip: FC<FeaturePropertiesTooltipProps> = ({
  properties,
}) => {
  const t = useTranslations("map.popup-properties");

  return (
    <dl className="grid grid-cols-[100px_minmax(0,1fr)] items-baseline gap-x-2 gap-y-3">
      {Object.entries(properties).map(([key, rawValue]) => {
        const value = String(rawValue ?? "");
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
