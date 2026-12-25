import { Link } from "react-router-dom";
import { MessagePage } from "@/components/layout/MessagePage";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

export function StreamLoadError({ error, onRetry }) {
  const { t } = useI18n();

  if (error.status === 404) {
    return (
      <MessagePage title={t("notFoundTitle")} body={t("notFoundBody")}>
        <Button asChild>
          <Link to="/">{t("goHome")}</Link>
        </Button>
      </MessagePage>
    );
  }

  return (
    <MessagePage title={t("loadFailedTitle")} body={t("loadFailedBody")}>
      <Button onClick={onRetry}>{t("tryAgain")}</Button>
    </MessagePage>
  );
}
