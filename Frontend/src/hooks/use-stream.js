import { useCallback, useEffect, useState } from "react";
import { getStreamById } from "@/lib/api";
import { watchStream } from "@/lib/socket";

/**
 * One stream, kept up to date while the page is open. Only the owner's own
 * page should pass `asUser`, which is what includes the stream key.
 */
export function useStream(id, { asUser = false } = {}) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      getStreamById(id, { asUser }).then(
        (loaded) => {
          setStream(loaded);
          setError(null);
        },
        (loadError) => setError(loadError),
      ),
    [id, asUser],
  );

  useEffect(() => {
    load();

    // Events only carry what changed
    const merge = (changes) =>
      setStream((current) => current && { ...current, ...changes });

    return watchStream(id, {
      onStatusChanged: merge,
      onRenamed: merge,
      onViewers: merge,
      // Changes made while disconnected were missed
      onReconnect: load,
    });
  }, [id, load]);

  return { stream, setStream, error: stream ? null : error, reload: load };
}
