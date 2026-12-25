import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Radio,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPlaybackUrl } from "@/lib/api";

// Together these cover the time the transcoder may take to start (about 60s)
const PLAYLIST_RETRY_DELAY_MS = 2000;
const MAX_PLAYLIST_RETRIES = 30;

export function StreamPlayer({ stream }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const retryTimerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const clearPlayback = () => {
    clearTimeout(retryTimerRef.current);
    retryTimerRef.current = null;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const video = videoRef.current;
    if (video) {
      video.onloadedmetadata = null;
      video.onerror = null;
    }
  };

  const loadStream = () => {
    clearPlayback();

    const video = videoRef.current;
    if (!video || stream?.status !== "live") return;

    setError(null);
    setIsLoading(true);

    const playbackUrl = getPlaybackUrl(stream.playbackKey);
    let attempts = 0;

    // A stream is marked live before the transcoder has written its playlists,
    // and hls.js never retries a 404, so keep trying until they appear.
    const retryOrFail = (load) => {
      if (attempts >= MAX_PLAYLIST_RETRIES) {
        clearPlayback();
        setIsLoading(false);
        setError(
          "Stream not available. Make sure you are streaming to this key.",
        );
        return;
      }

      attempts += 1;
      setIsLoading(true);
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(load, PLAYLIST_RETRY_DELAY_MS);
    };

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });

      hlsRef.current = hls;
      hls.loadSource(playbackUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          // Auto-play blocked, user needs to interact
        });
      });

      hls.on(Hls.Events.LEVEL_LOADED, () => {
        attempts = 0;
        setIsLoading(false);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (!data.fatal) return;

        console.warn("HLS error:", data.type, data.details);

        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            retryOrFail(() => hls.loadSource(playbackUrl));
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            hls.recoverMediaError();
            break;
          default:
            clearPlayback();
            setIsLoading(false);
            setError("Failed to load stream");
            break;
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.onloadedmetadata = () => {
        attempts = 0;
        setIsLoading(false);
        video.play().catch(() => {});
      };
      video.onerror = () => {
        retryOrFail(() => {
          video.src = playbackUrl;
        });
      };
      video.src = playbackUrl;
    }
  };

  useEffect(() => {
    // Reset error when stream changes
    setError(null);
    loadStream();

    return clearPlayback;
  }, [stream?.id, stream?.status]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  if (!stream || stream.status !== "live") {
    return (
      <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-muted/50 to-muted dark:from-card dark:to-background border-2 border-border shadow-xl flex flex-col items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--primary)/0.05,transparent)] dark:bg-[radial-gradient(circle_at_center,var(--primary)/0.1,transparent)] group-hover:opacity-100 transition-opacity" />
        <div className="h-20 w-20 rounded-full bg-background/80 dark:bg-card/50 flex items-center justify-center mb-6 border border-border relative z-10 shadow-sm dark:shadow-[0_0_15px_var(--primary)/0.2]">
          <Radio className="h-10 w-10 text-muted-foreground" />
        </div>
        <div className="text-center relative z-10">
          <h3 className="text-xl font-bold text-foreground mb-1 tracking-tight">
            Stream Offline
          </h3>
          <p className="text-sm text-muted-foreground max-w-[200px] font-medium">
            Waiting for live broadcast
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group rounded-2xl overflow-hidden border-2 border-primary/10 shadow-2xl bg-black">
      <video
        ref={videoRef}
        className="aspect-video w-full"
        muted={isMuted}
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="h-10 w-10 text-primary animate-spin" />
            <span className="text-xs font-semibold text-primary/80 tracking-widest uppercase">
              Loading stream
            </span>
          </div>
        </div>
      )}

      {/* Error overlay: the video stays mounted so a retry can load into it */}
      {error && (
        <div className="absolute inset-0 z-20 bg-background flex flex-col items-center justify-center gap-6">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center border border-destructive/20">
            <Radio className="h-8 w-8 text-destructive" />
          </div>
          <div className="text-center px-6">
            <p className="text-destructive font-medium mb-4">{error}</p>
            <Button
              variant="outline"
              onClick={loadStream}
              className="gap-2 border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Connection
            </Button>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 backdrop-blur-md rounded-full h-10 w-10"
              onClick={togglePlay}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10 backdrop-blur-md rounded-full h-10 w-10"
              onClick={toggleMute}
            >
              {isMuted ? (
                <VolumeX className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </Button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 border border-red-500/20 backdrop-blur-md ml-2 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
              <span className="text-red-500 text-[10px] font-bold tracking-widest">
                LIVE
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10 backdrop-blur-md rounded-full h-10 w-10"
            onClick={toggleFullscreen}
          >
            <Maximize className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
