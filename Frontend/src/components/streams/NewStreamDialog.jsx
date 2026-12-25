import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useI18n } from "@/hooks/use-i18n";
import { createStream } from "@/lib/api";
import { MAX_NAME_LENGTH } from "@/lib/limits";

/** Creates a stream, then opens its page, where its settings are. */
export function NewStreamDialog({ variant }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCreating(true);
    try {
      const { id } = await createStream(name.trim() || undefined);
      navigate(`/stream/${id}`);
    } catch {
      toast.error(t("createFailed"));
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
