"use client";

import { useEffect, useState } from "react";
import { hasLearned, run, train, untrained, type Network, type Pair } from "@/lib/tiny-network";
import { useReducedMotion } from "@/three/core/capabilities";

/** Which part of the diagram a key point is about. */
export type Focus = "all" | "weights" | "hidden";

const VIEW = { width: 420, height: 400 };
const INPUTS = [{ x: 46, y: 105 }, { x: 46, y: 275 }];
const HIDDEN = [{ x: 210, y: 45 }, { x: 210, y: 190 }, { x: 210, y: 335 }];
const OUTPUT = { x: 374, y: 190 };
const ROUNDS_PER_FRAME = 0.6;

const percent = (value: number) => `${Math.round(value * 100)}%`;

type Neuron = { id: string; name: string; x: number; y: number; value: number; tone: string };

export function NetworkDiagram({ focus, paused }: { focus: Focus; paused: boolean }) {
  const still = useReducedMotion();
  const [network, setNetwork] = useState<Network>(untrained);
  const [inputs, setInputs] = useState<Pair>([1, 0]);
  const [teaching, setTeaching] = useState(false);
  const result = run(network, inputs);
  const learned = hasLearned(network);

  useEffect(() => {
    if (!teaching) return;
    let frame = 0;
    let current = network;
    let owed = 0;
    const step = () => {
      owed += ROUNDS_PER_FRAME;
      const rounds = Math.floor(owed);
      owed -= rounds;
      if (rounds > 0) {
        current = train(current, rounds);
        setNetwork(current);
      }
      if (hasLearned(current)) setTeaching(false);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // The loop owns the network until it finishes, so later values must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teaching]);

  const teach = () => {
    if (!still) return setTeaching(true);
    let current = network;
    while (!hasLearned(current)) current = train(current, 10);
    setNetwork(current);
  };

  const neurons: Neuron[] = [
    ...INPUTS.map((at, i) => ({ ...at, id: `input${i}`, name: `Input ${i + 1}`, value: inputs[i], tone: "#faf6ec" })),
    ...HIDDEN.map((at, h) => ({ ...at, id: `hidden${h}`, name: `Hidden ${h + 1}`, value: result.hidden[h], tone: "#4bb286" })),
    { ...OUTPUT, id: "output", name: "Output", value: result.output, tone: "#faf6ec" },
  ];
  const lines = [
    ...INPUTS.flatMap((from, i) =>
      HIDDEN.map((to, h) => ({ id: `w${i + 1}${h + 1}`, from, to, weight: network.input[i][h], signal: inputs[i], label: 0.3 })),
    ),
    ...HIDDEN.map((from, h) => ({ id: `wh${h + 1}1`, from, to: OUTPUT, weight: network.hidden[h], signal: result.hidden[h], label: 0.45 })),
  ];

  return (
    <div>
      <p className="max-w-[60ch] text-lead text-strong">
        Say yes only when <strong className="font-semibold text-strong">exactly one</strong> input is on. Teach it, then try the inputs.
      </p>

      <div className="relative mx-auto mt-6 w-full max-w-[35rem]" style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}>
        <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="absolute inset-0 size-full" aria-hidden="true">
          {lines.map(({ id, from, to, weight, signal, label }) => {
            const path = `M${from.x} ${from.y}L${to.x} ${to.y}`;
            const width = 0.8 + Math.min(Math.abs(weight), 9) * 0.55;
            return (
              <g key={id} className="transition-opacity duration-300" opacity={focus === "hidden" ? 0.35 : 1}>
                <path d={path} stroke={weight >= 0 ? "#4bb286" : "#b9b7ae"} strokeWidth={width} strokeDasharray={weight >= 0 ? undefined : "7 5"} opacity={0.3 + signal * 0.6} />
                {signal > 0.4 && !paused && <path d={path} pathLength={1} className="neural-signal" stroke="#faf6ec" strokeWidth={2.4} strokeLinecap="round" />}
                <text
                  x={from.x + (to.x - from.x) * label}
                  y={from.y + (to.y - from.y) * label + 4}
                  textAnchor="middle"
                  className="fill-body stroke-surface text-[16px] md:text-[12px] [paint-order:stroke] [stroke-width:5px]"
                >
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
        {neurons.map(({ id, name, x, y, value, tone }) => {
          const input = id.startsWith("input") ? Number(id.at(-1)) : -1;
          const circle = "grid size-13 -translate-1/2 place-items-center rounded-full border-2 text-sm font-medium text-strong tabular-nums md:size-17 md:text-base";
          const style = { borderColor: tone, backgroundColor: `color-mix(in srgb, ${tone} ${Math.round(value * 34)}%, #0e1626)` };
          const faded = focus !== "all" && !(focus === "hidden" && id.startsWith("hidden"));
          return (
            <div key={id} className="absolute w-0 text-center transition-opacity duration-300" style={{ left: `${(x / VIEW.width) * 100}%`, top: `${(y / VIEW.height) * 100}%`, opacity: faded ? 0.45 : 1 }}>
              {input >= 0 ? (
                <button
                  type="button"
                  aria-pressed={value === 1}
                  aria-label={name}
                  onClick={() => setInputs(input === 0 ? [1 - inputs[0], inputs[1]] : [inputs[0], 1 - inputs[1]])}
                  className={`${circle} cursor-pointer hover:brightness-125`}
                  style={style}
                >
                  {value ? "On" : "Off"}
                </button>
              ) : (
                <div className={circle} style={style}>{percent(value)}</div>
              )}
              <span className="absolute top-7 left-0 -translate-x-1/2 text-[0.8125rem] whitespace-nowrap text-body md:top-9 md:text-sm">{name}</span>
            </div>
          );
        })}
      </div>

      <p role="status" className="mt-8 text-lead text-strong">
        {teaching ? "Learning from its mistakes…" : <>It says <strong className="font-medium text-accent">{result.output > 0.5 ? "yes" : "no"}</strong>, {learned ? "and it is right." : "but it is only guessing."}</>}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={teach}
          disabled={teaching || learned}
          className="inline-flex h-12 cursor-pointer items-center bg-accent px-6 font-medium text-bg transition-colors hover:bg-strong disabled:cursor-default disabled:bg-surface-2 disabled:text-muted"
        >
          {teaching ? "Learning…" : learned ? "It has learned" : "Teach it"}
        </button>
        <button
          type="button"
          onClick={() => {
            setTeaching(false);
            setNetwork(untrained);
          }}
          className="inline-flex h-12 cursor-pointer items-center border border-line px-6 font-medium text-strong transition-colors hover:border-accent"
        >
          Make it forget
        </button>
      </div>

    </div>
  );
}
