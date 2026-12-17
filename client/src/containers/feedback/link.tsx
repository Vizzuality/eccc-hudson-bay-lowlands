import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { FEEDBACK_FORM_URL } from "@/lib/constants";

type FeedbackLinkProps = Omit<
  ComponentProps<"a">,
  "href" | "target" | "rel" | "children"
>;

const FeedbackLink = (props: FeedbackLinkProps) => {
  const t = useTranslations("feedback");

  return (
    <a
      href={FEEDBACK_FORM_URL}
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {t("give-feedback")}
      <span className="sr-only"> {t("new-tab")}</span>
    </a>
  );
};

export default FeedbackLink;
