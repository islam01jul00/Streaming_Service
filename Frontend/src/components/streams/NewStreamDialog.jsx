import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { createStream } from "@/lib/api";
import { MAX_NAME_LENGTH } from "@/lib/limits";
import { toastFailure } from "@/lib/toast-failure";

// The name typed when a session expired, for the same user to find again
let interrupted = { userId: null, name: "" };

/** Creates a stream, then opens its page, where its settings are. */
export function NewStreamDialog({ variant }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState(
    interrupted.userId === user.id ? interrupted.name : "",
  );
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCreating(true);
    try {
      const { id } = await createStream(name.trim() || undefined);
      interrupted = { userId: null, name: "" };
      navigate(`/stream/${id}`);
    } catch (error) {
      if (error.status === 401) interrupted = { userId: user.id, name };
      toastFailure(error, t("createFailed"));
      setCreating(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant}>
          <Plus aria-hidden="true" />
          {t("newStream")}
        </Button>
      </DialogTrigger>
      <DialogContent title={t("createTitle")} description={t("createBody")}>
        <form onSubmit={handleSubmit} className="grid gap-6">
          <Field
            label={t("nameLabel")}
            note={t("nameOptional")}
            placeholder={t("namePlaceholder")}
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <DialogActions>
            <Button type="submit" disabled={creating}>
              {t(creating ? "creating" : "create")}
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
