import { useCallback, useSyncExternalStore } from "react";

/** Below Tailwind's `md` breakpoint; keep in sync with the `md:` classes on the nodes. */
export const MOBILE_QUERY = "(width < 48rem)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function useMediaQuery(query: string) {
  const subscribe = useCallback((onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
