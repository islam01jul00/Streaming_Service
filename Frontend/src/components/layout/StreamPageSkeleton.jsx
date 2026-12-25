import { useI18n } from "@/hooks/use-i18n";

export function StreamPageSkeleton() {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="mx-auto grid max-w-7xl animate-pulse gap-6 px-4 py-10 sm:px-8"
    >
      <div className="h-14 w-72 max-w-full rounded-lg bg-tint" />
      <div className="aspect-video max-w-4xl rounded-xl bg-tint" />
    </div>
  );
}
