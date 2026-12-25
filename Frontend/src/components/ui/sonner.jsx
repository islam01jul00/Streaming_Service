import { Toaster as Sonner } from "sonner";
import { useI18n } from "@/hooks/use-i18n";
import { useTheme } from "@/hooks/use-theme";

export function Toaster() {
  const { theme } = useTheme();
  const { dir } = useI18n();

  return (
    <Sonner
      theme={theme}
      dir={dir}
      position="bottom-center"
      toastOptions={{ style: { fontFamily: "inherit", fontSize: "1rem" } }}
      style={{
        fontFamily: "inherit",
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--foreground)",
        "--normal-border": "var(--field-rule)",
        "--border-radius": "8px",
      }}
    />
  );
}
