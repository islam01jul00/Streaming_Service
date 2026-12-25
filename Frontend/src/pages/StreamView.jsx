import { useState } from "react";
import { ArrowLeft, ExternalLink, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MessagePage } from "@/components/layout/MessagePage";
import { StreamPageSkeleton } from "@/components/layout/StreamPageSkeleton";
import { DeleteStreamDialog } from "@/components/streams/DeleteStreamDialog";
import { StreamLoadError } from "@/components/streams/StreamLoadError";
import { StreamName } from "@/components/streams/StreamName";
import { StreamSettings } from "@/components/streams/StreamSettings";
import { StreamStage } from "@/components/streams/StreamStage";
import {
  BroadcastFigures,
  StatusLabel,
} from "@/components/streams/StreamStatus";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/hooks/use-i18n";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePictureReady } from "@/hooks/use-picture-ready";
import { useStream } from "@/hooks/use-stream";
import { getPlayerUrl } from "@/lib/api";

export function StreamView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, language, formatDate, streamName } = useI18n();
  const { stream, setStream, error, reload } = useStream(id, { asUser: true });
  const [deleteOpen, setDeleteOpen] = useState(false);

  const hasPicture = usePictureReady(stream);

  usePageTitle(stream && streamName(stream));

  if (error) return <StreamLoadError error={error} onRetry={reload} />;
  if (!stream) return <StreamPageSkeleton />;

  if (stream.userId !== user.id) {
    return (
      <MessagePage title={t("notYoursTitle")} body={t("notYoursBody")}>
        <Button asChild>
          <Link to={`/share/${id}`}>{t("watch")}</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/">{t("backToStreams")}</Link>
        </Button>
      </MessagePage>
    );
  }

  const live = stream.status === "live";
  const update = (changes) =>
    setStream((current) => ({ ...current, ...changes }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      <Link
        to="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-primary hover:text-primary-strong"
      >
        <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        {t("backToStreams")}
      </Link>

      <div className="mt-2 mb-6">
        <StreamName stream={stream} onChange={update} />
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <StatusLabel status={stream.status} />
          <span className="text-muted-foreground">
            {t("createdOn", { date: formatDate(stream.createdAt) })}
          </span>
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid content-start gap-5 sideways:max-w-[calc((100dvh-1rem)*16/9)]">
          <StreamStage stream={stream} pictureReady={hasPicture} owner />
          {live && (
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
              <BroadcastFigures stream={stream} hasPicture={hasPicture} />
              <Button variant="outline" asChild>
                <a
                  href={getPlayerUrl(stream.playbackKey, language)}
                  target="_blank"
                  rel="noreferrer"
                  title={t("opensNewTab")}
                >
                  {t("openPlayer")}
                  <ExternalLink
                    aria-hidden="true"
                    className="rtl:-scale-x-100"
                  />
                </a>
              </Button>
            </div>
          )}
        </div>

        <div className="grid content-start gap-4">
          <StreamSettings stream={stream} onChange={update} />
          <div className="border-t border-primary pt-4">
            <Button
              variant="ghost"
              className="-ms-5 text-destructive"
              onClick={() => setDeleteOpen(true)}
              disabled={live}
              aria-describedby={live ? "delete-reason" : undefined}
            >
              <Trash2 aria-hidden="true" />
              {t("deleteConfirm")}
            </Button>
            {live && (
              <p id="delete-reason" className="text-muted-foreground">
                {t("cannotDeleteLive")}
              </p>
            )}
          </div>
        </div>
      </div>

      <DeleteStreamDialog
        stream={stream}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => navigate("/", { replace: true })}
      />
    </div>
  );
}
