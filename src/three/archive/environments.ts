import type { Box } from "../core/hall";

/**
 * Surroundings for each project, built from the same plain blocks as the hall.
 * Units are relative to the station: the screen is 6 wide, centred at y = SCREEN.y.
 */
export const SCREEN = { width: 6, y: 2.35 };

export type Environment = {
  accent: string;
  boxes: Box[];
  /** Lens rings around the screen: radius and depth. */
  rings?: [radius: number, z: number][];
  /** A light bar that sweeps across, as a scanner would. */
  scan?: boolean;
};

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Rectangle drawn with thin bars. */
function outline(width: number, height: number, z: number, thickness = 0.03): Box[] {
  const { y } = SCREEN;
  return [
    { position: [0, y + height / 2, z], scale: [width, thickness, thickness] },
    { position: [0, y - height / 2, z], scale: [width, thickness, thickness] },
    { position: [-width / 2, y, z], scale: [thickness, height, thickness] },
    { position: [width / 2, y, z], scale: [thickness, height, thickness] },
  ];
}

/** Corner brackets and a floor grid, both taken from the app's own interface. */
const cockpit: Box[] = [
  ...[-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y): Box[] => [
      { position: [x * 2.95, SCREEN.y + y * 2.0, -0.1], scale: [0.7, 0.03, 0.03] },
      { position: [x * 3.29, SCREEN.y + y * 1.67, -0.1], scale: [0.03, 0.69, 0.03] },
    ]),
  ),
  ...range(13).map((i): Box => ({ position: [(i - 6) * 1.2, 0.01, -1], scale: [0.012, 0.012, 10] })),
  ...range(9).map((i): Box => ({ position: [0, 0.01, 3 - i * 1.2], scale: [14.4, 0.012, 0.012] })),
];

/** A field of sample points for the scanner to pass over. */
const scanner: Box[] = range(21).flatMap((column) =>
  range(9).map((row): Box => ({ position: [(column - 10) * 0.7, 0.35 + row * 0.6, -2.2], scale: [0.05, 0.05, 0.05] })),
);

/** Many leads narrowing, stage by stage, to a few. */
const pipeline: Box[] = [6, 5, 4, 3, 2, 1].flatMap((count, stage) => {
  const x = -6.5 + stage * 2.6;
  const height = (row: number) => SCREEN.y + (row - (count - 1) / 2) * 0.8;
  return [
    ...range(count).flatMap((row): Box[] => [
      { position: [x, height(row), -2.4], scale: [1.3, 0.42, 0.06] },
      { position: [x + 0.97, height(row), -2.4], scale: [0.65, 0.015, 0.015] },
    ]),
    { position: [x + 1.3, SCREEN.y, -2.4], scale: [0.015, Math.max((count - 1) * 0.8, 0.4), 0.015] },
  ];
});

/** A single heartbeat, repeated. */
const PULSE = [0.05, 0.05, 0.09, 0.05, 0.05, 0.3, 1.5, 0.55, 0.05, 0.05, 0.16, 0.22, 0.1, 0.05];
const pulse: Box[] = range(70).map((i) => ({
  position: [(i - 35) * 0.21, SCREEN.y, -1.8],
  scale: [0.05, PULSE[i % PULSE.length] * 2.6, 0.05],
}));

/** Abstract columns. They are decoration and represent no real figures. */
const columns: Box[] = range(16).map((i) => {
  const height = 0.5 + i * 0.2 + Math.sin(i * 1.9) * 0.42;
  return { position: [(i - 7.5) * 0.95, height / 2, -2.6], scale: [0.42, height, 0.42] };
});

/** Alternating slabs, laid out like the two sides of a conversation. */
const conversation: Box[] = range(7).flatMap((row): Box[] => [
  { position: [row % 2 ? -4.2 : -5.4, 0.55 + row * 0.66, -2.2], scale: [row % 2 ? 2.2 : 3, 0.4, 0.08] },
  { position: [row % 2 ? 5.4 : 4.2, 0.55 + row * 0.66, -2.2], scale: [row % 2 ? 3 : 2.2, 0.4, 0.08] },
]);

export const environments: Record<string, Environment> = {
  visionary: { accent: "#c9a24d", boxes: cockpit },
  "face-attendance": { accent: "#4d86ff", boxes: scanner, scan: true },
  "insight-crm": { accent: "#3f74e0", boxes: pipeline },
  "alaya-eye-care": { accent: "#7cc3e6", boxes: [], rings: [[3.75, -0.5], [3.95, -1.6], [4.2, -2.7], [4.5, -3.8]] },
  "momentum-international": {
    accent: "#c9a24d",
    boxes: [...outline(7, 4.2, -0.8, 0.02), ...outline(8.2, 4.7, -2, 0.02), ...outline(9.6, 5.2, -3.2, 0.012)],
  },
  "mediguide-ai": { accent: "#d9606b", boxes: pulse },
  "finwise-ai": { accent: "#e0b354", boxes: columns },
  onegpt: { accent: "#8b6cf0", boxes: conversation },
};

export const fallbackEnvironment: Environment = { accent: "#8995a8", boxes: [] };
