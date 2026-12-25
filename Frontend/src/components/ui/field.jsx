import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";

/**
 * A labelled input. `note` sits beside the label, `hint` below the input until
 * an `error` replaces it, and `control` on top of the input.
 */
export function Field({ label, note, hint, error, control, ...props }) {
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
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          {...props}
        />
        {control}
      </div>
      {description && (
        <p
          id={`${id}-description`}
          className={
            error ? "font-semibold text-destructive" : "text-muted-foreground"
          }
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function PasswordField(props) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Field
      type={visible ? "text" : "password"}
      dir="ltr"
      className="pr-12"
      control={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-lg text-muted-foreground hover:text-primary"
        >
          <Icon className="size-5" aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
}
