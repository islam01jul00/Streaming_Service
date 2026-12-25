import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

/** A hill seen from above, which is also a signal spreading out. */
export function LogoMark({ className }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M15.6 2.4c5.9-.6 11.7 2.7 13.4 8.3 1.5 5-.5 9.2-3.4 13.1-2.9 4-8 6.6-13.1 5.3C7.2 27.8 3.6 24 2.7 18.8 1.9 14 3.4 9.5 6.7 6.2c2.4-2.3 5.5-3.5 8.9-3.8Z" />
      <path d="M17.3 8.3c3.7.1 6.7 2.7 7 6.3.3 3.5-1.5 6.3-4.2 8.2-2.9 2-6.7 1.9-9.3-.4-2.5-2.2-3.2-5.6-1.9-8.6 1.4-3.3 4.7-5.6 8.4-5.5Z" />
      <circle cx="17" cy="15.8" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Logo({ className }) {
  const { t } = useI18n();

  return (
    <span className={cn("flex items-center gap-2.5 text-primary", className)}>
      <LogoMark className="size-8" />
      <span className="display text-[2rem] leading-none">{t("brand")}</span>
    </span>
  );
}
