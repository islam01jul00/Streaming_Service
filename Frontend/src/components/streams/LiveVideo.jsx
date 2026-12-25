import { useEffect, useRef, useState } from "react";
import Hls from "hls.js/light";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { getPlaybackUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

// Together these cover the time the transcoder may take to start (about 60s)
const PLAYLIST_RETRY_DELAY_MS = 2000;
const MAX_PLAYLIST_RETRIES = 30;

const NATIVE_HLS = "application/vnd.apple.mpegurl";

/**
 * Load a live stream into the video, until the returned function is called.
 */
function playLive(video, url, { onInterrupted, onFailed, onUnsupported }) {
  let attempts = 0;
  let retryTimer;

  // A stream is marked live before the transcoder has written its playlists,
  // and hls.js never retries a 404, so keep trying until they appear.
  const retry = (load) => {
    if (attempts >= MAX_PLAYLIST_RETRIES) {
      onFailed();
      return;
    }
    attempts += 1;
    onInterrupted();
    clearTimeout(retryTimer);
    retryTimer = setTimeout(load, PLAYLIST_RETRY_DELAY_MS);
  };

  // Rejected when the browser blocks autoplay, leaving the play button
  const play = () => video.play().catch(() => {});

  if (Hls.isSupported()) {
    const hls = new Hls({ enableWorker: true, lowLatencyMode: true });

    hls.on(Hls.Events.MANIFEST_PARSED, play);
    hls.on(Hls.Events.LEVEL_LOADED, () => {
      attempts = 0;
    });
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (!data.fatal) return;

      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        retry(() => hls.loadSource(url));
      } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        hls.recoverMediaError();
      } else {
        onFailed();
      }
    });
    hls.loadSource(url);
    hls.attachMedia(video);

    return () => {
      clearTimeout(retryTimer);
      hls.destroy();
    };
  }

  if (video.canPlayType(NATIVE_HLS)) {
    const load = () => {
      video.src = url;
    };
    const handleLoaded = () => {
      attempts = 0;
      play();
    };
    const handleError = () => retry(load);

    video.addEventListener("loadedmetadata", handleLoaded);
    video.addEventListener("error", handleError);
    load();

    return () => {
      clearTimeout(retryTimer);
      video.removeEventListener("loadedmetadata", handleLoaded);
      video.removeEventListener("error", handleError);
      video.removeAttribute("src");
      video.load();
    };
  }

  onUnsupported();
  return () => {};
}

/**
 * The video of a live stream. `onState` is told "waiting", "playing", "interrupted", "failed" or "unsupported".
 */
export function LiveVideo({
  playbackKey,
  state,
  onState,
  visible,
  fullscreenRef,
}) {
  const { t } = useI18n();
  const videoRef = useRef(null);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const stop = playLive(videoRef.current, getPlaybackUrl(playbackKey), {
      onInterrupted: () =>
        onState((current) => (current === "playing" ? "interrupted" : current)),
      onFailed: () => onState("failed"),
      onUnsupported: () => onState("unsupported"),
    });

    return () => {
      stop();
      onState("waiting");
    };
  }, [playbackKey, onState]);

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (fullscreenRef.current.requestFullscreen) {
      fullscreenRef.current.requestFullscreen();
    } else {
      // iPhones can only show the video element itself in full screen
      videoRef.current.webkitEnterFullscreen?.();
    }
  };

  return (
    <div
      className={cn(
        "group/video absolute inset-0 bg-black transition-opacity duration-500",
        !visible && "pointer-events-none invisible opacity-0",
      )}
    >
      <video
        ref={videoRef}
        className="size-full object-contain"
        muted={muted}
        playsInline
        aria-label={t("videoLabel")}
        onClick={togglePlay}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onLoadedData={() => onState("playing")}
        onTimeUpdate={() =>
          onState((current) =>
            current === "interrupted" ? "playing" : current,
          )
        }
      />

      {state === "interrupted" && (
        <p className="absolute inset-x-0 top-0 bg-popover px-4 py-2 text-center font-semibold">
          {t("reconnecting")}
        </p>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-center gap-1 bg-[#1b1525]/85 px-2 py-1.5 transition-opacity duration-200 sm:px-3",
          // Out of the way while watching, but always there on touch screens
          !paused &&
            !muted &&
            "pointer-fine:opacity-0 pointer-fine:group-focus-within/video:opacity-100 pointer-fine:group-hover/video:opacity-100",
        )}
      >
        <Button
          variant="overlay"
          size="icon"
          onClick={togglePlay}
          aria-label={t(paused ? "play" : "pause")}
        >
          {paused ? <Play /> : <Pause />}
        </Button>
        {/* Browsers only autoplay silent video, so say how to hear it */}
        <Button
          variant="overlay"
          className="px-3"
          onClick={() => setMuted((current) => !current)}
        >
          {muted ? <VolumeX /> : <Volume2 />}
          {t(muted ? "unmute" : "mute")}
        </Button>
        <Button
          variant="overlay"
          size="icon"
          className="ms-auto"
          onClick={toggleFullscreen}
          aria-label={t(fullscreen ? "exitFullscreen" : "fullscreen")}
        >
          {fullscreen ? <Minimize /> : <Maximize />}
        </Button>
      </div>
    </div>
  );
}
