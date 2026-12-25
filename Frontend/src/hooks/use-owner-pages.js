import { useEffect, useState } from "react";

let loaded = null;

const load = async () => {
  loaded ??= await import("@/pages/owner");
  return loaded;
};

/** Fetch them ahead of time. If that fails, opening one tries again. */
export const preloadOwnerPages = () => load().catch(() => {});

/**
 * The parts of the app only needed once signed in, or null until they arrive.
 * Not `React.lazy`, which holds a page back for a moment after it has arrived.
 */
export function useOwnerPages() {
  const [state, setState] = useState({ pages: loaded, error: null });

  useEffect(() => {
    if (loaded) return;
    let ignore = false;
    load().then(
      (pages) => ignore || setState({ pages, error: null }),
      (error) => ignore || setState({ pages: null, error }),
    );
    return () => {
      ignore = true;
    };
  }, []);

  return state;
}
