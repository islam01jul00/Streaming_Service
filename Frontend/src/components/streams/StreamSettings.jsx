import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { CopyField } from "@/components/streams/CopyField";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useI18n } from "@/hooks/use-i18n";
import {
  getPlaybackUrl,
  getRtmpServer,
  getRtmpUrl,
  getWatchUrl,
  resetStreamKey,
} from "@/lib/api";
import { toastFailure } from "@/lib/toast-failure";

/** Everything the owner moves into other software. */
export function StreamSettings({ stream, onChange }) {
  const { t } = useI18n();
  const [resetOpen, setResetOpen] = useState(false);
  const live = stream.status === "live";

  const handleReset = async () => {
    try {
      const { key } = await resetStreamKey(stream.id);
      onChange({ key });
      toast.success(t("resetDone"));
      return true;
    } catch (error) {
      toastFailure(
        error,
        t(error.status === 409 ? "resetWhileLive" : "resetFailed"),
      );
      return false;
    }
  };

  return (
    <div className="grid content-start gap-8">
      <CopyField
        label={t("watchLink")}
        value={getWatchUrl(stream.id)}
        hint={t("watchLinkHint")}
      />

      <section className="grid gap-5 border-t border-primary pt-6">
        <div>
          <h2 className="display text-2xl text-primary">
            {t("settingsTitle")}
          </h2>
          <p>{t("settingsBody")}</p>
        </div>
        <CopyField label={t("server")} value={getRtmpServer()} />
        <CopyField
          // Cover the new key again after changing it
          key={stream.key}
          label={t("streamKey")}
          value={stream.key}
          hint={live ? t("resetWhileLive") : t("keyHint")}
          reveal={{ show: t("showKey"), hide: t("hideKey") }}
          action={
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              disabled={live}
              className="text-link -my-2 min-h-11 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              {t("resetKey")}
            </button>
          }
        />
      </section>

      <details className="group border-t border-primary pt-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-md font-semibold text-primary [&::-webkit-details-marker]:hidden">
          {t("otherAddresses")}
          <ChevronDown
            className="size-5 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="grid gap-5 pt-3">
          <CopyField
            key={stream.key}
            label={t("fullRtmp")}
            value={getRtmpUrl(stream.key)}
            hint={t("fullRtmpHint")}
            reveal={{ show: t("showAddress"), hide: t("hideAddress") }}
          />
          <CopyField
            label={t("hlsUrl")}
            value={getPlaybackUrl(stream.playbackKey)}
            hint={t("hlsHint")}
          />
        </div>
      </details>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title={t("resetTitle")}
        description={t("resetBody")}
        confirmLabel={t("resetConfirm")}
        busyLabel={t("resetting")}
        onConfirm={handleReset}
      />
    </div>
  );
}
