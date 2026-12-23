/** Pure rules for Car Wash: the cars, where the mud splats go, and how clean the car is. */

export type CarKind = "hatch" | "pickup" | "bus";

export interface Car {
  kind: CarKind;
  name: string;
  color: string;
  /** Darker shade for trim and shadows */
  trim: string;
  /** Extra drawing on top of the body shape */
  deco?: "police" | "fire";
}

/** Car body outlines in a 400 x 240 box, shared by the SVG drawing and the canvas mud mask (Path2D). */
export const BODY: Record<CarKind, string> = {
  hatch: "M30 170 L30 130 Q34 112 60 108 L110 104 L150 62 Q160 52 180 52 L270 52 Q290 52 300 66 L330 104 L355 110 Q372 116 372 136 L372 170 Z",
  pickup: "M28 170 L28 128 Q30 112 52 110 L170 108 L170 58 Q170 48 182 48 L262 48 Q278 48 288 62 L318 104 L356 110 Q374 116 374 136 L374 170 Z",
  bus: "M26 170 L26 60 Q26 40 48 40 L340 40 Q372 40 374 74 L376 170 Z",
};

/** Wheel centres per kind; radius 30. */
export const WHEELS: Record<CarKind, [number, number][]> = {
  hatch: [[96, 172], [306, 172]],
  pickup: [[92, 172], [310, 172]],
  bus: [[86, 172], [316, 172]],
};

/** Cartoon face per kind: eye centres in the front window, eye radius, and the mouth on the nose. */
export const FACE: Record<CarKind, { eyes: [number, number][]; r: number; mouth: [number, number] }> = {
  hatch: { eyes: [[246, 84], [272, 84]], r: 9, mouth: [338, 146] },
  pickup: { eyes: [[242, 82], [268, 82]], r: 9, mouth: [340, 146] },
  bus: { eyes: [[338, 80], [358, 80]], r: 7, mouth: [342, 140] },
};

export const CARS: Car[] = [
  { kind: "hatch", name: "car", color: "#ff6b6b", trim: "#c94545" },
  { kind: "pickup", name: "truck", color: "#4d96ff", trim: "#2f6fcf" },
  { kind: "bus", name: "bus", color: "#ffd93d", trim: "#d9a91b" },
  { kind: "bus", name: "fire truck", color: "#ef4b3f", trim: "#a82a22", deco: "fire" },
  { kind: "hatch", name: "car", color: "#6bcb77", trim: "#3f9a4c" },
  { kind: "hatch", name: "police car", color: "#f4f6fb", trim: "#4d6bd6", deco: "police" },
  { kind: "pickup", name: "truck", color: "#ff9f43", trim: "#cf7420" },
  { kind: "hatch", name: "car", color: "#b583ff", trim: "#8656d1" },
];

export interface Splat {
  x: number;
  y: number;
  r: number;
}

/** Mud splats over the car's body (the canvas clips them to the body outline). */
export function mudSplats(kind: CarKind, r: () => number = Math.random, n = 26): Splat[] {
  const top = kind === "bus" ? 50 : 70;
  return Array.from({ length: n }, () => ({ x: 40 + r() * 320, y: top + r() * (165 - top), r: 18 + r() * 26 }));
}

/** How many cars wait to be picked */
export const CHOICES = 3;

/**
 * The cars waiting outside: one of each name, so they look and sound different.
 * The car just washed is always among them, because "again!" is a favourite.
 */
export function pickChoices(last: Car | null, r: () => number = Math.random, n = CHOICES): Car[] {
  const out: Car[] = last ? [last] : [];
  const pool = [...CARS];
  while (out.length < n && pool.length) {
    const [c] = pool.splice(Math.floor(r() * pool.length), 1);
    if (!out.some((o) => o.name === c.name)) out.push(c);
  }
  // Shuffle, so the last car isn't always first
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Who can hide in the mud: ids from data/animals that have a recorded call. */
export const FRIENDS = ["frog", "duck", "chick", "cat", "pig"] as const;

/** Where a friend can hide: a box on the body, clear of the face and the wheels. */
export const HIDE: Record<CarKind, { x: [number, number]; y: [number, number] }> = {
  hatch: { x: [135, 225], y: [118, 138] },
  pickup: { x: [135, 225], y: [124, 138] },
  bus: { x: [80, 250], y: [82, 132] },
};
/** Where a found friend sits for the rest of the wash */
export const PERCH: Record<CarKind, [number, number]> = { hatch: [80, 88], pickup: [100, 88], bus: [120, 32] };

export const HIDE_R = 24;
/** Share of the mud over a friend that must be gone before it pops out */
export const FOUND_AT = 0.6;

/** A hiding place, and the mud lump that covers it. */
export function hideSpot(kind: CarKind, r: () => number = Math.random): Splat {
  const { x, y } = HIDE[kind];
  return { x: x[0] + r() * (x[1] - x[0]), y: y[0] + r() * (y[1] - y[0]), r: HIDE_R + 14 };
}

/** Fraction (0..1) of a hiding place that is free of mud, on a w x h alpha grid of the 400 x 240 car box. */
export function uncovered(alpha: ArrayLike<number>, w: number, h: number, spot: { x: number; y: number }, radius = HIDE_R): number {
  let all = 0;
  let free = 0;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (Math.hypot(((i + 0.5) * 400) / w - spot.x, ((j + 0.5) * 240) / h - spot.y) > radius) continue;
      all++;
      if (alpha[j * w + i] < 64) free++;
    }
  }
  return all ? free / all : 0;
}

/** Soaps to swap at any time while scrubbing. Bubbles take their colours in turn. */
export const SOAPS = [
  { id: "blue", label: "Blue soap", colors: ["#ffffff", "#cdeaff", "#a9dbff"] },
  { id: "pink", label: "Pink soap", colors: ["#ffd9e8", "#ffb3d1", "#ffeaf3"] },
  { id: "rainbow", label: "Rainbow soap", colors: ["#ffb3b3", "#ffd6a5", "#fff3a3", "#b9f0c0", "#a9dbff", "#d9c2ff"] },
] as const;

/** Rubbing this far (car units) on a wheel gets it clean */
export const WHEEL_RUB = 110;

/** Which wheel a point is on, with a little room for small fingers, or -1. */
export const wheelAt = (kind: CarKind, x: number, y: number) => WHEELS[kind].findIndex(([wx, wy]) => Math.hypot(x - wx, y - wy) <= 38);

/** Fraction (0..1) of the starting layer that has been wiped off. */
export function cleared(startCount: number, alpha: ArrayLike<number>): number {
  if (!startCount) return 1;
  let left = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] >= 64) left++;
  return Math.max(0, Math.min(1, 1 - left / startCount));
}

/** Cells that count as covered, for the starting count. */
export const coveredCount = (alpha: ArrayLike<number>) => {
  let n = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] >= 64) n++;
  return n;
};

/** Wash steps in order: scrub the mud off (it turns to foam), rinse the foam, then shine. */
export const STEPS = [
  { id: "scrub", say: "Scrub scrub! Rub the mud off with the sponge.", tool: "🧽" },
  { id: "rinse", say: "Now rinse the bubbles away with the water!", tool: "🚿" },
] as const;

/** How clean a layer must be before the next step. Lowered from 0.86: the last few specks are hard for small hands to find. */
export const STEP_DONE = 0.8;

/** How many sparkles to tap to dry and shine the car. */
export const SPARKLES = 6;

/** Where the sparkles sit, as percentages of the car box: a 3 x 2 grid over the body with a little jitter, so they never overlap. */
export function sparkleSpots(r: () => number = Math.random, n = SPARKLES): { x: number; y: number }[] {
  const cols = Math.ceil(n / 2);
  return Array.from({ length: n }, (_, i) => {
    const c = i % cols;
    const row = Math.floor(i / cols);
    return { x: 16 + (c * 68) / Math.max(1, cols - 1) + (r() - 0.5) * 6, y: 34 + row * 26 + (r() - 0.5) * 6 };
  });
}
