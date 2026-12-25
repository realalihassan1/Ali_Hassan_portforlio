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
/** Smaller screens get lighter scenes. */
export const useCompactScene = () => useMediaQuery("(max-width: 63.99rem)");

/** How a scene is composed. "short" is a phone held sideways and matches the CSS variant of that name. */
export function useSceneShape(): "wide" | "tall" | "short" {
  const compact = useCompactScene();
  const landscape = useMediaQuery("(min-aspect-ratio: 5/4)");
  return compact ? (landscape ? "short" : "tall") : "wide";
}

/** The hero stacks its name above the window. Every shape except the CSS variants "beside" and "short". */
export const useStackedHero = () =>
  useMediaQuery("(max-aspect-ratio: 0.9999), (max-width: 63.99rem) and (max-aspect-ratio: 1.2499)");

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
