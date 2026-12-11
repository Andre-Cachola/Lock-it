// Real LOCKIT dimensions, in metres (1 unit = 1 m).
export const BOX = {
  w: 0.7,
  h: 0.7,
  d: 0.675,
  panel: 0.025,
  door: 0.646,
  doorT: 0.018,
} as const;

export const STACK = { cols: 6, rows: 4, platformH: 0.15, platformW: 4.26, platformD: 0.735 };

export const COLORS = {
  blue: "#2251b8",
  blueEdge: "#1b4499",
  steel: "#b9c0c8",
  steelDark: "#8e96a0",
  navy: "#14213d",
  rubber: "#22262d",
  amber: "#ffb81c",
  go: "#1f9d55",
  helmet: "#d63a2c",
  visor: "#11151c",
};

/** Animated state for one box. Components write targets, the box eases toward them. */
export type BoxState = {
  open: number; // 0 closed, 1 open
  explode: number; // 0 assembled, 1 taken apart
  glass: number; // 0 solid, 1 see-through
  helmet: number; // 0 outside (hidden), 1 inside
  pull: number; // 0 in the stack, 1 pulled forward
  fade: number; // 1 visible, 0 faded
  tap: 0 | 1 | 2; // idle, reading, accepted
  hover: boolean;
};

export const newBoxState = (s: Partial<BoxState> = {}): BoxState => ({
  open: 0,
  explode: 0,
  glass: 0,
  helmet: 0,
  pull: 0,
  fade: 1,
  tap: 0,
  hover: false,
  ...s,
});

/** Box number (1-24) to its position in the stack, numbered from top left. */
export function boxPosition(n: number): [number, number, number] {
  const c = (n - 1) % STACK.cols;
  const r = Math.floor((n - 1) / STACK.cols);
  const x = (c - (STACK.cols - 1) / 2) * BOX.w;
  const y = STACK.platformH + (STACK.rows - 1 - r) * BOX.h;
  return [x, y, 0];
}

/** The same School ID always maps to the same locker. */
export function lockerForId(id: string): number {
  const clean = id.trim().toUpperCase();
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 24) + 1;
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Maps v from [a,b] to [0,1], clamped. */
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const PART_LABELS = [
  ["Top panel", "4 stacking pins"],
  ["Bottom panel", "Pin holes underneath"],
  ["Side panel", "2.5 cm thick"],
  ["Back panel", "Solid, 70 × 70 cm"],
  ["Rubber mat", "Keeps the helmet still"],
  ["Door", "Vent slots, your number"],
  ["ID tap zone", "Hold your School ID here"],
] as const;

/** DOM nodes for the part labels, filled by <PartLabels> outside the canvas. */
export type LabelEls = (HTMLDivElement | null)[];

