import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { useSocketConnection } from "@/hooks/use-socket-connection";

// Connecting, or signing in, takes a moment and isn't worth mentioning
const GRACE_PERIOD_MS = 4000;

function Notice() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), GRACE_PERIOD_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    visible && (
      <p
        role="status"
        className="bg-destructive px-4 py-2 text-center font-semibold text-background forced-colors:border-b"
      >
        {t("offline")}
      </p>
    )
  );
}

/** Says so when statuses and viewer counts may be out of date. */
export function ConnectionNotice() {
  return useSocketConnection() ? null : <Notice />;
}
