"use client";

import { Canvas, useFrame, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useCompactScene, useReducedMotion } from "./capabilities";

type Props = Pick<CanvasProps, "camera" | "children" | "shadows"> & {
  paused?: boolean;
  /** Reports when the canvas is drawing, and when it stops (for example after a lost GPU context). */
  onReadyChange?: (ready: boolean) => void;
};

const SAMPLE = 24;
const SLOW_SECONDS = 1 / 40;
const LOWEST_DPR = 0.6;

/** Lowers the resolution step by step while a device cannot keep up, for example a laptop saving battery. */
function KeepsUp() {
  const sample = useRef({ frames: 0, seconds: 0 });
  useFrame(({ viewport, setDpr }, delta) => {
    // A long gap is a pause or a one-off stall, not a sign of a slow device.
    if (delta > 0.5) return;
    const { current } = sample;
    current.frames += 1;
    current.seconds += delta;
    if (current.frames < SAMPLE) return;
    if (current.seconds / current.frames > SLOW_SECONDS && viewport.dpr > LOWEST_DPR) setDpr(Math.max(LOWEST_DPR, viewport.dpr * 0.75));
    sample.current = { frames: 0, seconds: 0 };
  });
  return null;
}

/**
 * Decorative canvas shared by every scene. It never takes pointer events, stops
 * rendering off screen, and draws a still frame when reduced motion is requested.
 */
export function SceneCanvas({ children, shadows, camera, paused = false, onReadyChange }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const compact = useCompactScene();
  const still = useReducedMotion();

  useEffect(() => {
    if (!wrapper.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapper}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        camera={camera}
        shadows={shadows}
        dpr={compact ? [1, 1.5] : [1, 1.75]}
        frameloop={still ? "demand" : visible && !paused ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          const report = (value: boolean) => {
            setReady(value);
            onReadyChange?.(value);
          };
          report(true);
          gl.domElement.addEventListener("webglcontextlost", () => report(false));
          gl.domElement.addEventListener("webglcontextrestored", () => report(true));
        }}
      >
        {!still && <KeepsUp />}
        {children}
      </Canvas>
    </div>
  );
}
