import { useId, useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { useCopy } from "@/hooks/use-copy";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

const MASK = "•".repeat(12);

/**
 * A value to paste into other software. Pass `reveal`, as the labels for
 * showing and hiding, to keep a secret covered until asked for.
 */
export function CopyField({ label, value, hint, reveal, action }) {
  const id = useId();
  const { t } = useI18n();
  const { copy, copied } = useCopy();
  const [shown, setShown] = useState(!reveal);
  const EyeIcon = shown ? EyeOff : Eye;

  return (
    <div className="grid gap-1.5">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <span id={id} className="font-semibold">
          {label}
        </span>
        {action}
      </div>
      {/* Addresses and keys read left to right in every language */}
      <div
        dir="ltr"
        className="flex min-h-12 items-stretch overflow-hidden rounded-lg border border-input"
      >
        <code
          aria-labelledby={id}
          tabIndex={0}
          title={reveal ? undefined : value}
          className={cn(
            "min-w-0 flex-1 self-center px-3.5 py-2 font-mono text-sm select-all focus-visible:outline-offset-0",
            // Asked to be seen, so show all of it. Selecting a shortened one
            // still selects the whole value.
            reveal && shown ? "break-all" : "truncate",
          )}
        >
          {shown ? value : MASK}
        </code>
        {reveal && (
          <button
            type="button"
            onClick={() => setShown((current) => !current)}
            aria-label={shown ? reveal.hide : reveal.show}
            className="grid w-11 shrink-0 place-items-center text-muted-foreground hover:bg-tint hover:text-primary focus-visible:-outline-offset-3"
          >
            <EyeIcon className="size-5" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => copy(value)}
          aria-describedby={id}
          className="flex w-24 shrink-0 items-center justify-center gap-2 border-l border-input font-semibold text-primary hover:bg-tint focus-visible:-outline-offset-3"
        >
          {copied ? (
            <Check className="size-5" aria-hidden="true" />
          ) : (
            <Copy className="size-5" aria-hidden="true" />
          )}
          <span aria-live="polite">{t(copied ? "copied" : "copy")}</span>
        </button>
      </div>
      {hint && <p className="text-muted-foreground">{hint}</p>}
    </div>
  );
}
