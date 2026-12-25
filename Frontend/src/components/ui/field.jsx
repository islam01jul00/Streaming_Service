import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";

/** A labelled input. `note` sits beside the label, `hint` below the input. */
export function Field({ label, note, hint, error, ...props }) {
  const id = useId();
  const description = error || hint;

  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {note && (
          <span className="text-base text-muted-foreground">{note}</span>
        )}
      </div>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={description ? `${id}-description` : undefined}
        {...props}
      />
      {description && (
        <p
          id={`${id}-description`}
          className={error ? "text-destructive" : "text-muted-foreground"}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function PasswordField({ label, ...props }) {
  const id = useId();
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          dir="ltr"
          className="pr-12"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-muted-foreground hover:text-primary"
        >
          <Icon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
