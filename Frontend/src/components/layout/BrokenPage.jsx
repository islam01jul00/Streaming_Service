import { MessagePage } from "@/components/layout/MessagePage";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

export function BrokenPage() {
  const { t } = useI18n();

  return (
    <MessagePage title={t("pageBrokenTitle")} body={t("pageBrokenBody")}>
      {/* Also fetches the new files, if these were replaced by an update */}
      <Button onClick={() => window.location.reload()}>{t("reload")}</Button>
    </MessagePage>
  );
}
