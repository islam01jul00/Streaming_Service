import { useEffect, useState } from "react";

/** True once `value` has been true for a while; false as soon as it isn't. */
export function useSettled(value, delay) {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!value) return undefined;
    const timer = setTimeout(() => setSettled(true), delay);
    return () => {
      clearTimeout(timer);
      setSettled(false);
    };
  }, [value, delay]);

  return value && settled;
}
