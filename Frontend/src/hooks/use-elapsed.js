import { useEffect, useState } from "react";

/** Time since a date as h:mm:ss, ticking every second. */
export function useElapsed(since) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // This device's clock may be slightly behind the server's
  const seconds = Math.max(0, Math.floor((now - new Date(since)) / 1000));
  const pad = (value) => String(value).padStart(2, "0");

  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
}
