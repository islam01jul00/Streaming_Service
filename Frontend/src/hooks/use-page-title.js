import { useEffect } from "react";
import { useI18n } from "@/hooks/use-i18n";

export function usePageTitle(title) {
  const { t } = useI18n();
  const brand = t("brand");

  useEffect(() => {
    document.title = title ? `${title} · ${brand}` : brand;
  }, [title, brand]);
}
