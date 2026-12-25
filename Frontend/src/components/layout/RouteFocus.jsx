import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Following a link replaces the page without the browser noticing, so start
 * the new one as a browser would: at the top, with the keyboard inside it.
 */
export function RouteFocus({ targetRef }) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousRef = useRef(pathname);

  useEffect(() => {
    if (previousRef.current === pathname) return;
    previousRef.current = pathname;

    targetRef.current.focus({ preventScroll: true });
    // Going back returns to where the reader was
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType, targetRef]);

  return null;
}
