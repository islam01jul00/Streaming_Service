import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useI18n } from "@/hooks/use-i18n";
import { deleteStream } from "@/lib/api";
import { toastFailure } from "@/lib/toast-failure";

export function DeleteStreamDialog({ stream, open, onOpenChange, onDeleted }) {
  const { t, streamName } = useI18n();

  const handleDelete = async () => {
    try {
      await deleteStream(stream.id);
      toast.success(t("deleted"));
      onDeleted();
      return true;
    } catch (error) {
      toastFailure(
        error,
        t(error.status === 409 ? "cannotDeleteLive" : "deleteFailed"),
      );
      return false;
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("deleteTitle", { name: stream ? streamName(stream) : "" })}
      description={t("deleteBody")}
      confirmLabel={t("deleteConfirm")}
      busyLabel={t("deleting")}
      destructive
      onConfirm={handleDelete}
    />
  );
}
