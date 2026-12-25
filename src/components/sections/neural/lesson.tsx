"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { NetworkDiagram, type Focus } from "./network-diagram";
import { NeuralFace } from "./neural-face";

const control = "inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-strong transition-colors hover:text-accent";

const points: { title: string; text: string; focus: Focus }[] = [
  { title: "Weights", text: "Green lines push a neuron up. Dashed ones hold it back.", focus: "weights" },
  { title: "Neurons", text: "Each one looks for a small clue.", focus: "hidden" },
  { title: "Learning", text: "Every mistake adjusts the lines a little.", focus: "all" },
];

/** A side lesson beneath Visionary: a neural network in three ideas. */
export function NeuralLesson() {
  const [paused, setPaused] = useState(false);
  const [formation, setFormation] = useState(0);
  const [focus, setFocus] = useState<Focus>("all");

  return (
    <div id="visionary-science" role="group" aria-labelledby="visionary-science-title" className="bg-surface py-24 md:py-36">
      <div className="shell">
        <h3 id="visionary-science-title" className="reveal-title max-w-[14ch] text-title leading-[0.95]">
          The science behind Visionary
        </h3>
        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <NeuralFace paused={paused} formation={formation} />
            <div className="mt-1 flex flex-wrap gap-x-6 noscript:hidden motion-reduce:hidden">
              <button type="button" className={control} onClick={() => setPaused(!paused)}>
                {paused ? <Play aria-hidden="true" className="size-4 text-accent" /> : <Pause aria-hidden="true" className="size-4 text-accent" />}
                {paused ? "Resume motion" : "Pause motion"}
              </button>
              <button
                type="button"
                className={control}
                onClick={() => {
                  setPaused(false);
                  setFormation(formation + 1);
                }}
              >
                <RotateCcw aria-hidden="true" className="size-4 text-accent" />
                Form it again
              </button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <NetworkDiagram focus={focus} paused={paused} />
          </div>
        </div>
        <ul className="mt-16 grid gap-8 border-t border-line pt-10 md:grid-cols-3 md:gap-10">
          {points.map((point) => (
            <li key={point.title} onPointerEnter={() => setFocus(point.focus)} onPointerLeave={() => setFocus("all")}>
              <h4 className="text-2xl font-semibold tracking-tight text-strong">{point.title}</h4>
              <p className="mt-1 max-w-[34ch] text-lg leading-snug">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
