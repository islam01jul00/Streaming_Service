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

export function StreamPlayer({ stream }) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadStream = () => {
    if (!stream || stream.status !== "live") {
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    // Clean up previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setError(null);
    setIsLoading(true);

    const playbackUrl = getPlaybackUrl(stream.playbackKey);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        manifestLoadingMaxRetry: 3,
        manifestLoadingRetryDelay: 1000,
      });

      hlsRef.current = hls;
      hls.loadSource(playbackUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        video.play().catch(() => {
          // Auto-play blocked, user needs to interact
        });
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        console.error("HLS Error:", data);
        if (data.fatal) {
          setIsLoading(false);
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              // Try to recover network error
              if (data.details === Hls.ErrorDetails.MANIFEST_LOAD_ERROR) {
                setError(
                  "Stream not available. Make sure you are streaming to this key.",
                );
              } else {
                hls.startLoad();
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              setError("Failed to load stream");
              hls.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playbackUrl;
      video.addEventListener("loadedmetadata", () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });
      video.addEventListener("error", () => {
        setIsLoading(false);
        setError("Stream not available");
      });
    }
  };

  useEffect(() => {
    // Reset error when stream changes
    setError(null);
    loadStream();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [stream?.id, stream?.status]);

  const handleRetry = () => {
    setError(null);
    loadStream();
  };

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

  // Show error state with retry button
  if (error) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-destructive/5 dark:bg-destructive/10 border-2 border-destructive/20 shadow-xl flex flex-col items-center justify-center gap-6">
        <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center border border-destructive/20">
          <Radio className="h-8 w-8 text-destructive" />
        </div>
        <div className="text-center px-6">
          <p className="text-destructive font-medium mb-4">{error}</p>
          <Button
            variant="outline"
            onClick={handleRetry}
            className="gap-2 border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </Button>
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
