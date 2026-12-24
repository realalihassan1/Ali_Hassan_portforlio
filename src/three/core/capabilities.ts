"use client";

import { useSyncExternalStore } from "react";

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useCompactScene = () => useMediaQuery("(max-width: 63.99rem)");

let webgl: boolean | undefined;

/** False when WebGL is missing or would run in slow software emulation. */
function detectWebGL() {
  if (webgl === undefined) {
    try {
      const context = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      webgl = context !== null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

const never = () => () => {};
export const useWebGL = () => useSyncExternalStore(never, detectWebGL, () => false);
