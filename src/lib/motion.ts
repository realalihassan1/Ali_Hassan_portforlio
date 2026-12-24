import type { Transition } from "framer-motion";

/** Shared timings, so interface motion feels like one system. */
export const transitions = {
  indicator: { type: "spring", stiffness: 420, damping: 38 },
} satisfies Record<string, Transition>;
