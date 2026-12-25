import { useEffect, useId, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { useI18n } from "@/hooks/use-i18n";
import { renameStream } from "@/lib/api";
import { MAX_NAME_LENGTH } from "@/lib/limits";
import { toastFailure } from "@/lib/toast-failure";

/** The page heading, which its owner can edit in place. */
export function StreamName({ stream, onChange }) {
  const { t, streamName } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const { validate, clearError, errorFor } = useFieldErrors();
  const errorId = useId();
  const error = errorFor("name");
  const [saving, setSaving] = useState(false);
  const editButtonRef = useRef(null);
  const wasEditing = useRef(false);

  // Give the focus back to the button that opened the form
  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current.focus();
    wasEditing.current = editing;
  }, [editing]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate(event.currentTarget)) return;

    const name = draft.trim();
    if (name === stream.name) {
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      const updated = await renameStream(stream.id, name);
      onChange({ name: updated.name });
      setEditing(false);
      toast.success(t("renamed"));
    } catch (error) {
      toastFailure(error, t("renameFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form
        noValidate
        onSubmit={handleSubmit}
        onChange={clearError}
        onKeyDown={(event) => event.key === "Escape" && setEditing(false)}
        className="flex w-full max-w-2xl flex-wrap gap-2"
      >
        <Input
          autoFocus
          name="name"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          required
          pattern=".*\S.*"
          maxLength={MAX_NAME_LENGTH}
          aria-label={t("nameLabel")}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-w-52 flex-1"
        />
        <Button type="submit" disabled={saving}>
          {t(saving ? "saving" : "save")}
        </Button>
        <Button variant="ghost" onClick={() => setEditing(false)}>
          {t("cancel")}
        </Button>
        {error && (
          <p id={errorId} className="w-full font-semibold text-destructive">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <h1 className="display min-w-0 text-4xl break-words text-primary sm:text-5xl">
        {streamName(stream)}
      </h1>
      <Button
        ref={editButtonRef}
        variant="ghost"
        size="icon"
        className="mt-1 sm:mt-2"
        aria-label={t("rename")}
        title={t("rename")}
        onClick={() => {
          setDraft(streamName(stream));
          setEditing(true);
        }}
      >
        <Pencil />
      </Button>
    </div>
  );
}
