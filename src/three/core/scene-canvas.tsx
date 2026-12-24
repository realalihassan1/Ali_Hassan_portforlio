"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useCompactScene, useReducedMotion } from "./capabilities";

type Props = Pick<CanvasProps, "camera" | "children" | "shadows">;

/**
 * Decorative canvas shared by every scene. It never takes pointer events, stops
 * rendering off screen, and draws a still frame when reduced motion is requested.
 */
export function SceneCanvas({ children, shadows, camera }: Props) {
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
      className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        camera={camera}
        shadows={shadows}
        dpr={compact ? [1, 1.5] : [1, 1.75]}
        frameloop={still ? "demand" : visible ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          setReady(true);
          gl.domElement.addEventListener("webglcontextlost", () => setReady(false));
          gl.domElement.addEventListener("webglcontextrestored", () => setReady(true));
        }}
      >
        {children}
      </Canvas>
    </div>
  );
}
