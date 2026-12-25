import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Course } from "@/components/brand/Course";
import { Terrain } from "@/components/brand/Terrain";
import { Button } from "@/components/ui/button";
import { useCourseLabels } from "@/hooks/use-course-labels";
import { useI18n } from "@/hooks/use-i18n";
import { useSettled } from "@/hooks/use-settled";
import { cn } from "@/lib/utils";

// The player is larger than the rest of the page, so only fetched for a broadcast
const LiveVideo = lazy(() =>
  import("@/components/streams/LiveVideo").then(
    (module) => ({ default: module.LiveVideo }),
    () => ({ default: PlayerNotLoaded }),
  ),
);

/** Stands in for a player that could not be fetched. */
function PlayerNotLoaded({ onState }) {
  useEffect(() => {
    onState("not-loaded");
    return () => onState("waiting");
  }, [onState]);

  return null;
}

// A leg drawing itself, and then its control filling in
const COURSE_LEG_MS = window.matchMedia("(prefers-reduced-motion: reduce)")
  .matches
  ? 300
  : 1100;

const describe = (live, video, owner) => {
  if (!live) {
    return owner
      ? ["waitingSignalTitle", "waitingSignalBody"]
      : ["viewerWaitingTitle", "viewerWaitingBody"];
  }
  if (video === "unsupported") return ["videoFailedTitle", "unsupported"];
  if (video === "not-loaded") return ["videoFailedTitle", "playerNotLoaded"];
  if (video === "failed") {
    return [
      "videoFailedTitle",
      owner ? "videoFailedOwner" : "videoFailedViewer",
    ];
  }
  return [owner ? "preparingTitle" : "viewerPreparingTitle", "preparingBody"];
};

/**
 * One frame for the whole life of a broadcast: the stream's map while there is
 * nothing to see, then the video. Only the owner gets the course.
 */
export function StreamStage({ stream, pictureReady, owner = false }) {
  const { t } = useI18n();
  const labels = useCourseLabels();
  const frameRef = useRef(null);
  const [video, setVideo] = useState("waiting");
  const [attempt, setAttempt] = useState(0);

  const live = stream.status === "live";
  const hasPicture = live && (video === "playing" || video === "interrupted");
  const [title, body] = describe(live, video, owner);

  let reached = 0;
  if (live) reached = 1;
  if (pictureReady || hasPicture) reached = stream.viewers > 0 ? 3 : 2;

  // Let the course arrive at the picture before the video covers it
  const revealed = useSettled(hasPicture, owner ? COURSE_LEG_MS : 0);

  return (
    <>
      <div
        ref={frameRef}
        className={cn(
          "relative grid aspect-video w-full grid-rows-[1fr_auto] overflow-hidden rounded-xl border border-primary bg-background",
          !revealed && "max-sm:aspect-auto max-sm:h-96",
        )}
      >
        <div className="relative min-h-0" aria-hidden={revealed}>
          <Terrain seed={stream.id} className="absolute inset-0" />
          {owner && <Course reached={reached} labels={labels} />}
        </div>

        <div
          role="status"
          className={cn(
            "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-primary bg-background px-5 py-4 sm:px-6",
            revealed && "invisible",
          )}
        >
          <div>
            <p className="display text-2xl text-primary">{t(title)}</p>
            <p>{t(body)}</p>
          </div>
          {/* Only a new page fetches a missing file again, or its new version */}
          {live && video === "not-loaded" && (
            <Button onClick={() => window.location.reload()}>
              {t("tryAgain")}
            </Button>
          )}
          {live && video === "failed" && (
            <Button onClick={() => setAttempt((current) => current + 1)}>
              {t("tryAgain")}
            </Button>
          )}
        </div>

        {live && (
          <Suspense fallback={null}>
            <LiveVideo
              key={attempt}
              playbackKey={stream.playbackKey}
              state={video}
              visible={revealed}
              onState={setVideo}
              fullscreenRef={frameRef}
            />
          </Suspense>
        )}
      </div>
      {/* Holds its place until then, so it does not push the page down */}
      {owner && live && (
        <div className="h-16">
          {revealed && (
            <Course slim from={2} reached={reached} labels={labels} />
          )}
        </div>
      )}
    </>
  );
}
