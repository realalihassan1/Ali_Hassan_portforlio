import type { Box } from "../core/hall";

/**
 * Surroundings for each project, built from the same plain blocks as the hall.
 * Units are relative to the station: the screen is 6 wide, centred at y = SCREEN.y.
 */
export const SCREEN = { width: 6, y: 2.35 };

export type Environment = {
  accent: string;
  /** Opacity of the blocks. */
  strength: number;
  boxes: Box[];
  /** Lens rings around the screen: radius and depth. */
  rings?: [radius: number, z: number][];
  /** A light bar that sweeps across, as a scanner would. */
  scan?: boolean;
};

const CREAM = "#f2ede1";
const GREEN = "#4bb286";
const INK = "#0a1120";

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
  ...range(13).map((i): Box => ({ position: [(i - 6) * 1.2, 0.01, -3], scale: [0.012, 0.012, 6.6] })),
  ...range(6).map((i): Box => ({ position: [0, 0.01, 0.3 - i * 1.3], scale: [14.4, 0.012, 0.012] })),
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

/** Rooms on a floor plan, standing upright behind the screen. */
const blueprint: Box[] = [
  ...outline(9.5, 4.6, -2.4, 0.03).map(({ position: [x, y, z], scale }): Box => ({ position: [x - 1.5, y, z], scale })),
  ...[-4.4, -3.3, 3.5, 4.8].map((x, i): Box => ({ position: [x, SCREEN.y + (i % 2 ? 0.9 : -0.6), -2.4], scale: [0.03, i % 2 ? 2.8 : 3.4, 0.03] })),
  ...[[-5.3, 0.6, 1.9], [-4.6, -1.1, 2.6], [5.4, 0.3, 1.7], [4.9, -1.2, 2.7], [5.2, 1.4, 2.1]].map(([x, y, width]): Box => ({ position: [x, SCREEN.y + y, -2.4], scale: [width, 0.03, 0.03] })),
];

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
  visionary: { accent: CREAM, strength: 0.32, boxes: cockpit },
  "face-attendance": { accent: GREEN, strength: 0.6, boxes: scanner, scan: true },
  insight: { accent: "#14704b", strength: 0.85, boxes: pipeline },
  "cuibex-crm": { accent: CREAM, strength: 0.6, boxes: blueprint },
  "alaya-eye-care": { accent: INK, strength: 0.9, boxes: [], rings: [[3.75, -0.5], [3.95, -1.6], [4.2, -2.7], [4.5, -3.8]] },
  "momentum-international": {
    accent: CREAM,
    strength: 0.5,
    boxes: [...outline(7.4, 4.4, -0.8, 0.02), ...outline(8.6, 4.9, -2, 0.02), ...outline(10, 5.4, -3.2, 0.012)],
  },
  "mediguide-ai": { accent: "#f08fa6", strength: 0.8, boxes: pulse },
  "finwise-ai": { accent: CREAM, strength: 0.85, boxes: columns },
  onegpt: { accent: "#26334d", strength: 0.9, boxes: conversation },
};

export const fallbackEnvironment: Environment = { accent: CREAM, strength: 0.3, boxes: [] };

/** Paint for each kind of room. `air` must match --color-bg in globals.css. */
export const rooms = {
  navy: { air: "#070c17", wall: "#24324d", edge: "#33425f", floor: "#0b1322" },
  paper: { air: "#f2ede1", wall: "#d9d0bb", edge: "#c6bba2", floor: "#e9e2d2" },
  rose: { air: "#2e0b18", wall: "#6b2740", edge: "#85344f", floor: "#38101f" },
  green: { air: "#0f3327", wall: "#22614b", edge: "#2f7a60", floor: "#123b2e" },
};
