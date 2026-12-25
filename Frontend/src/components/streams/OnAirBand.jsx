import { Link } from "react-router-dom";
import { Course } from "@/components/brand/Course";
import { Terrain } from "@/components/brand/Terrain";
import { NewStreamDialog } from "@/components/streams/NewStreamDialog";
import {
  BroadcastFigures,
  StatusLabel,
} from "@/components/streams/StreamStatus";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/hooks/use-copy";
import { useCourseLabels } from "@/hooks/use-course-labels";
import { useI18n } from "@/hooks/use-i18n";
import { usePictureReady } from "@/hooks/use-picture-ready";
import { getWatchUrl } from "@/lib/api";

/** Words on one side, and on the other a map running off the page's edge. */
function MapBand({ seed, reached, children }) {
  const labels = useCourseLabels();

  return (
    <section className="border-b border-primary lg:grid lg:min-h-[25rem] lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
      <div className="flex flex-col justify-center gap-5 px-4 py-8 sm:px-8 lg:py-10 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {children}
      </div>
      <div className="map-edge relative max-lg:h-60 max-lg:border-t max-lg:border-primary">
        <div className="absolute inset-0">
          <Terrain seed={seed} className="absolute inset-0" />
          <Course reached={reached} labels={labels} className="lg:start-20" />
        </div>
      </div>
    </section>
  );
}

function LiveNow({ stream, hasPicture }) {
  const { t, streamName } = useI18n();
  const { copy, copied } = useCopy();

  return (
    <>
      <div>
        <h1 className="display -m-[0.15em] line-clamp-3 p-[0.15em] text-5xl break-words text-primary xl:text-7xl">
          {streamName(stream)}
        </h1>
        <StatusLabel status="live" className="mt-5" />
      </div>
      <BroadcastFigures stream={stream} hasPicture={hasPicture} />
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link to={`/stream/${stream.id}`}>{t("manage")}</Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => copy(getWatchUrl(stream.id))}
          className="min-w-[min(12rem,100%)]"
        >
          <span aria-live="polite">
            {t(copied ? "watchLinkCopied" : "copyWatchLink")}
          </span>
        </Button>
      </div>
    </>
  );
}

function NothingLive({ hasStreams }) {
  const { t } = useI18n();

  return (
    <>
      <h1 className="display text-5xl text-primary xl:text-7xl">
        {t(hasStreams ? "noneLiveTitle" : "firstStreamTitle")}
      </h1>
      <p className="max-w-md text-lg">
        {t(hasStreams ? "noneLiveBody" : "firstStreamBody")}
      </p>
      <div>
        <NewStreamDialog />
      </div>
    </>
  );
}

/** What is on air, or what to do next. `seed` picks the map if nothing is. */
export function OnAirBand({ stream, hasStreams, seed }) {
  const hasPicture = usePictureReady(stream);

  let reached = hasStreams ? 0 : -1;
  if (stream) reached = 1;
  if (hasPicture) reached = stream.viewers > 0 ? 3 : 2;

  // One map throughout, so its course is seen to advance
  return (
    <MapBand seed={stream?.id ?? seed} reached={reached}>
      {stream ? (
        <LiveNow stream={stream} hasPicture={hasPicture} />
      ) : (
        <NothingLive hasStreams={hasStreams} />
      )}
    </MapBand>
  );
}
