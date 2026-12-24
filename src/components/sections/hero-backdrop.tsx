"use client";

import dynamic from "next/dynamic";
import { SceneBoundary } from "@/three/core/scene-boundary";
import { useWebGL } from "@/three/core/capabilities";

const HeroScene = dynamic(() => import("@/three/hero/hero-scene"), { ssr: false });

/** The gradient paints immediately and remains if the 3D scene cannot run. */
export function HeroBackdrop() {
  const webgl = useWebGL();
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_72%_28%,#16233b_0%,transparent_70%)]" />
      {webgl && (
        <SceneBoundary>
          <HeroScene />
        </SceneBoundary>
      )}
      {/* Keeps the text readable and blends the floor into the next section. */}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-bg via-bg/75 to-transparent" />
    </div>
  );
}
