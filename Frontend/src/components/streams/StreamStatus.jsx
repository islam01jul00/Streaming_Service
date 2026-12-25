import { useElapsed } from "@/hooks/use-elapsed";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

/** An orienteering control flag, half white and half orange. */
function ControlFlag({ className }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path d="M1 1h14v14H1z" fill="#fff" />
      <path d="M15 1v14H1z" fill="#f26a1b" />
      <path d="M1 1h14v14H1z" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function StatusLabel({ status, className }) {
  const { t } = useI18n();

  return status === "live" ? (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md bg-live px-2.5 py-0.5 font-bold text-live-foreground forced-colors:border",
        className,
      )}
    >
      <ControlFlag className="size-3.5" />
      {t("live")}
    </span>
  ) : (
    <span className={cn("text-muted-foreground", className)}>{t("idle")}</span>
  );
}

function OnAirClock({ since }) {
  return (
    <span dir="ltr" className="figures">
      {useElapsed(since)}
    </span>
  );
}

/** Time on air and viewers, for a live stream. */
export function BroadcastFigures({ stream, hasPicture, className }) {
  const { t } = useI18n();
  const figure = "display block text-4xl text-primary";

  return (
    // Each figure has a rule before it, and the first in a row has its rule
    // clipped away, so they can wrap when the text is large
    <div className={cn("overflow-x-clip", className)}>
      <dl className="-ms-[calc(2rem+1px)] flex flex-wrap gap-y-3">
        {stream.liveSince && (
          <div className="flex flex-col-reverse justify-end border-s px-8">
            <dt>{t("onAirFor")}</dt>
            <dd className={cn(figure, "min-w-28")}>
              <OnAirClock since={stream.liveSince} />
            </dd>
          </div>
        )}
        <div className="flex flex-col-reverse justify-end border-s ps-8">
          <dt>{t(hasPicture ? "watchingNow" : "waitingNow")}</dt>
          <dd className={cn(figure, "figures")}>{stream.viewers ?? 0}</dd>
        </div>
      </dl>
    </div>
  );
}
