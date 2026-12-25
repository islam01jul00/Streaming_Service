import { useI18n } from "@/hooks/use-i18n";

/** For `reached`: a course to look at, with no broadcast on it. */
export const NOT_RUN = -2;

export function useCourseLabels() {
  const { t } = useI18n();

  return [
    t("reachedReady"),
    t("reachedSignal"),
    t("reachedPicture"),
    t("reachedViewers"),
  ];
}
