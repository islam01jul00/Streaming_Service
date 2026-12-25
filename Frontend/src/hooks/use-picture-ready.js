import { useEffect, useState } from "react";
import { getPlaybackUrl } from "@/lib/api";

const CHECK_INTERVAL_MS = 4000;

/**
 * Whether a stream has video yet, without playing it. Until then, anyone on
 * its page is waiting rather than watching.
 */
export function usePictureReady(stream) {
  const live = stream?.status === "live";
  // Each broadcast starts without a picture
  const broadcast = live ? `${stream.playbackKey} ${stream.liveSince}` : null;
  const playbackKey = stream?.playbackKey;
  const [readyBroadcast, setReadyBroadcast] = useState(null);
  const ready = live && readyBroadcast === broadcast;

  useEffect(() => {
    if (!broadcast || ready) return undefined;

    const check = () =>
      fetch(getPlaybackUrl(playbackKey), { cache: "no-store" }).then(
        (response) => response.ok && setReadyBroadcast(broadcast),
        () => {},
      );
    check();
    const timer = setInterval(check, CHECK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [broadcast, playbackKey, ready]);

  return ready;
}
