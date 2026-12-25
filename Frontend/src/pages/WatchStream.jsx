import { Check, Share2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { StreamPageSkeleton } from "@/components/layout/StreamPageSkeleton";
import { StreamLoadError } from "@/components/streams/StreamLoadError";
import { StreamStage } from "@/components/streams/StreamStage";
import {
  BroadcastFigures,
  StatusLabel,
} from "@/components/streams/StreamStatus";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";
import { useI18n } from "@/hooks/use-i18n";
import { usePageTitle } from "@/hooks/use-page-title";
import { usePictureReady } from "@/hooks/use-picture-ready";
import { useStream } from "@/hooks/use-stream";
import { getWatchUrl } from "@/lib/api";

/** What anyone with the link sees. */
export function WatchStream() {
  const { id } = useParams();
  const { t, streamName } = useI18n();
  const { stream, error, reload } = useStream(id);
  const { copy, copied } = useCopy();

  const hasPicture = usePictureReady(stream);

  usePageTitle(stream && streamName(stream));

  if (error) return <StreamLoadError error={error} onRetry={reload} />;
  if (!stream) return <StreamPageSkeleton />;

  const live = stream.status === "live";

  const handleShare = async () => {
    const url = getWatchUrl(id);
    // Phones have a share sheet; elsewhere copying is quicker
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title: streamName(stream), url }).catch(() => {});
    } else {
      await copy(url);
    }
  };

  return (
    // As wide as fits with the name still in view below the video, or beside it
    // on a phone held sideways
    <div className="mx-auto sideways:grid sideways:max-w-none! sideways:grid-cols-[min(62%,calc((100dvh-6rem)*16/9))_minmax(0,1fr)] sideways:gap-6 max-w-[min(80rem,calc((100dvh-15rem)*16/9))] px-4 py-4 max-lg:max-w-4xl sm:px-6 sm:py-6">
      <StreamStage stream={stream} pictureReady={hasPicture} />
      <div className="mt-5 flex sideways:mt-0 sideways:content-start flex-wrap items-start justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 max-w-3xl">
          <h1 className="display text-4xl break-words text-primary sm:text-5xl sideways:text-3xl">
            {streamName(stream)}
          </h1>
          <StatusLabel status={stream.status} className="mt-2" />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {live && <BroadcastFigures stream={stream} hasPicture={hasPicture} />}
          <Button variant="outline" onClick={handleShare}>
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Share2 aria-hidden="true" />
            )}
            <span aria-live="polite">{t(copied ? "copied" : "share")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
