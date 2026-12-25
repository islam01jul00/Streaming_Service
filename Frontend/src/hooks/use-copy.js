import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/hooks/use-i18n";

const COPIED_FOR_MS = 2000;

/** Copy text, with `copied` true for a moment afterwards. */
export function useCopy() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Refused, or missing altogether on a page without HTTPS
      toast.error(t("copyFailed"));
      return false;
    }
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPIED_FOR_MS);
    return true;
  };

  return { copy, copied };
}
