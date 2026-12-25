import { Link } from "react-router-dom";
import { MessagePage } from "@/components/layout/MessagePage";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

export function NotFound() {
  const { t } = useI18n();

  return (
    <MessagePage title={t("pageMissingTitle")} body={t("pageMissingBody")}>
      <Button asChild>
        <Link to="/">{t("goHome")}</Link>
      </Button>
    </MessagePage>
  );
}
