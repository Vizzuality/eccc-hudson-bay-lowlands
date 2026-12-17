import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import FeedbackLink from "@/containers/feedback/link";

const FeedbackCta = () => {
  const t = useTranslations("feedback.cta");

  return (
    <section
      aria-label={t("title")}
      className="mx-6 flex items-center gap-4 rounded-[2rem] bg-white/40 p-6 shadow-lg"
    >
      <div className="min-w-0 flex-1 space-y-2 text-sm leading-5">
        <p className="font-semibold">{t("title")}</p>
        <p className="font-medium text-muted-foreground italic">
          {t("description")}
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="text-xs font-bold tracking-[1px]"
        asChild
      >
        <FeedbackLink />
      </Button>
    </section>
  );
};

export default FeedbackCta;
