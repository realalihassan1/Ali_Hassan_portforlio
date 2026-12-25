"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/three/core/capabilities";

const FORMING_SECONDS = 3.4;
const SIGNALS = 16;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Visionary's face, redrawn live from the points in its own start-up recording.
 * Scattered points find their places, then keep drifting while signals travel along the lines.
 * It draws only while it is on screen.
 */
export function NeuralFace({ paused, formation }: { paused: boolean; formation: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ time: 0, formation: -1 });
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let cancelled = false;
    let cleanup = () => {};

    void import("@/data/neural-face.json").then(({ default: face }) => {
      if (cancelled) return;
      const nodes = face.nodes.map(([x, y, z, size], i) => {
        // A repeatable scatter, so nothing depends on Math.random.
        const a = Math.sin(i * 127.1) * 43758.5;
        const b = Math.sin(i * 311.7) * 24634.6;
        return {
          x, y, z, size,
          fromX: ((a - Math.floor(a)) * 2 - 1) * 1.15,
          fromY: ((b - Math.floor(b)) * 2 - 1) * 1.25,
          delay: (a - Math.floor(a)) * 0.35,
          phase: i * 1.7,
          sx: 0, sy: 0, depth: 0,
        };
      });
      const { links, features } = face;
      const neighbours = nodes.map((): number[] => []);
      for (const [a, b] of links) {
        neighbours[a].push(b);
        neighbours[b].push(a);
      }
      const signals = Array.from({ length: SIGNALS }, (_, i) => ({ from: links[i * 17 % links.length][0], to: links[i * 17 % links.length][1], at: i / SIGNALS, hops: i }));
      const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
      const state = clock.current;
      if (state.formation !== formation) Object.assign(state, { formation, time: 0 });

      let width = 0;
      let height = 0;
      let frame = 0;
      let last = 0;
      let visible = false;

      const draw = (delta: number) => {
        state.time += delta;
        const { time } = state;
        const formed = still ? 1 : clamp(time / FORMING_SECONDS);
        pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, delta * 4);
        pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, delta * 4);
        const yaw = (still ? 0 : Math.sin(time * 0.45) * 0.3 * formed) + pointer.easedX * 0.3;
        const tilt = (still ? 0 : Math.sin(time * 0.31) * 0.05 * formed) + pointer.easedY * 0.12;
        const [cosY, sinY, cosX, sinX] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
        const scale = Math.min(width / 1.95, height / 2.5);
        const drift = still ? 0 : 0.011;

        for (const node of nodes) {
          const settle = easeOut(clamp((formed - node.delay) / (1 - 0.35)));
          const x = node.x + Math.sin(time * 1.1 + node.phase) * drift;
          const y = node.y + Math.cos(time * 0.9 + node.phase * 1.3) * drift;
          const turnedX = x * cosY + node.z * sinY;
          const turnedZ = node.z * cosY - x * sinY;
          const turnedY = y * cosX - turnedZ * sinX;
          node.sx = width / 2 + (node.fromX + (turnedX - node.fromX) * settle) * scale;
          node.sy = height * 0.47 + (node.fromY + (turnedY - node.fromY) * settle) * scale;
          node.depth = turnedZ;
        }

        context.clearRect(0, 0, width, height);
        const stroke = (pairs: number[][], alpha: number, lineWidth: number) => {
          context.globalAlpha = alpha;
          context.lineWidth = lineWidth;
          context.beginPath();
          for (const [a, b] of pairs) {
            context.moveTo(nodes[a].sx, nodes[a].sy);
            context.lineTo(nodes[b].sx, nodes[b].sy);
          }
          context.stroke();
        };
        context.strokeStyle = "#c9c7bd";
        const linked = clamp((formed - 0.12) * 2);
        stroke(links, linked * (0.14 + formed * 0.16), 0.8);
        stroke(features, linked * formed * 0.75, 1.1);

        context.fillStyle = "#faf6ec";
        for (const node of nodes) {
          const pulse = still ? 1 : 0.85 + Math.sin(time * 2 + node.phase) * 0.15;
          context.globalAlpha = clamp(0.5 + node.depth * 0.8) * pulse;
          context.beginPath();
          context.arc(node.sx, node.sy, Math.max(0.8, node.size * scale * 0.0032), 0, Math.PI * 2);
          context.fill();
        }

        if (formed === 1 && !still) {
          for (const signal of signals) {
            signal.at += delta * 1.5;
            if (signal.at >= 1) {
              const options = neighbours[signal.to];
              signal.hops += 1;
              const onward = options[(signal.hops * 7 + signal.from) % options.length] ?? signal.from;
              signal.from = signal.to;
              signal.to = onward;
              signal.at = 0;
            }
            const [from, to] = [nodes[signal.from], nodes[signal.to]];
            const x = from.sx + (to.sx - from.sx) * signal.at;
            const y = from.sy + (to.sy - from.sy) * signal.at;
            context.globalAlpha = 0.9;
            context.strokeStyle = "#4bb286";
            context.lineWidth = 1.6;
            context.beginPath();
            context.moveTo(from.sx, from.sy);
            context.lineTo(x, y);
            context.stroke();
            context.fillStyle = "#8fd6b2";
            context.beginPath();
            context.arc(x, y, 2.2, 0, Math.PI * 2);
            context.fill();
          }
        }
        context.globalAlpha = 1;
      };

      const loop = (now: number) => {
        draw(Math.min((now - last) / 1000, 0.05));
        last = now;
        frame = requestAnimationFrame(loop);
      };
      const start = () => {
        cancelAnimationFrame(frame);
        if (!visible || paused || still) return;
        last = performance.now();
        frame = requestAnimationFrame(loop);
      };
      const resize = new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw(0);
      });
      const watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        start();
      }, { threshold: 0.15 });
      const track = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const box = canvas.getBoundingClientRect();
        pointer.x = Math.max(-1, Math.min(1, (event.clientX - box.left - width / 2) / width));
        pointer.y = Math.max(-1, Math.min(1, (event.clientY - box.top - height / 2) / height));
      };
      resize.observe(canvas);
      watch.observe(canvas);
      window.addEventListener("pointermove", track, { passive: true });
      cleanup = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        watch.disconnect();
        window.removeEventListener("pointermove", track);
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [paused, still, formation]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="A human face made of connected points, like the one Visionary shows when it starts. Lights travel along the lines between the points."
      className="h-[26rem] w-full lg:h-[34rem]"
    />
  );
}
