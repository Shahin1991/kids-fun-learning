/**
 * Fruit Merge: drop fruit into a box; two of the same fruit that touch squash into the next bigger one.
 * A small Verlet circle simulation (positions, with velocity implied by last frame), steady enough to stack.
 */
export const W = 360;
export const H = 560;
/** Fruit resting above this line for a while means the box is full */
export const LINE_Y = 92;
export const DROP_Y = 46;

export interface FruitKind {
  emoji: string;
  name: string;
  r: number;
  color: string;
}

export const FRUITS: FruitKind[] = [
  { emoji: "🍒", name: "cherry", r: 15, color: "#ff5d6c" },
  { emoji: "🍓", name: "strawberry", r: 20, color: "#ff7a7a" },
  { emoji: "🍇", name: "grapes", r: 26, color: "#a77bff" },
  { emoji: "🍊", name: "orange", r: 32, color: "#ffa53d" },
  { emoji: "🍋", name: "lemon", r: 38, color: "#ffe066" },
  { emoji: "🍎", name: "apple", r: 45, color: "#ff6b6b" },
  { emoji: "🍐", name: "pear", r: 52, color: "#c5e86c" },
  { emoji: "🍑", name: "peach", r: 59, color: "#ffb38a" },
  { emoji: "🍍", name: "pineapple", r: 67, color: "#ffd93d" },
  { emoji: "🍈", name: "melon", r: 76, color: "#b8f08a" },
  { emoji: "🍉", name: "watermelon", r: 86, color: "#6bcb77" },
];
export const MAX = FRUITS.length - 1;

export interface Fruit {
  id: number;
  x: number;
  y: number;
  px: number;
  py: number;
  lvl: number;
  /** Seconds since it appeared, for the pop-in and the "box is full" check */
  age: number;
  /** Squash amount from the last bump, eases back to 0 */
  squash: number;
}

export interface MergeEvent {
  x: number;
  y: number;
  lvl: number;
}

export interface MergeWorld {
  fruits: Fruit[];
  score: number;
  /** Seconds fruit has sat above the line */
  danger: number;
  nextId: number;
}

export const newWorld = (): MergeWorld => ({ fruits: [], score: 0, danger: 0, nextId: 1 });

/** Points for making a fruit: bigger fruit are worth more. */
export const pointsFor = (lvl: number) => ((lvl + 1) * (lvl + 2)) / 2;

/** The next fruit to drop: only the five smallest, mostly the tiny ones. */
export function nextKind(rand: () => number): number {
  const x = rand();
  return x < 0.3 ? 0 : x < 0.55 ? 1 : x < 0.78 ? 2 : x < 0.93 ? 3 : 4;
}

export function clampDropX(x: number, lvl: number): number {
  const r = FRUITS[lvl].r;
  return Math.max(r + 2, Math.min(W - r - 2, x));
}

export function drop(w: MergeWorld, x: number, lvl: number): Fruit {
  const cx = clampDropX(x, lvl);
  const f: Fruit = { id: w.nextId++, x: cx, y: DROP_Y, px: cx, py: DROP_Y - 2, lvl, age: 0, squash: 0 };
  w.fruits.push(f);
  return f;
}

const GRAVITY = 1500;
const STEP = 1 / 120;
const ITER = 4;
const MAX_V = 9;

/** Advances by `dt` seconds; returns merges that happened, for sound and sparkles. */
export function stepWorld(w: MergeWorld, dt: number): MergeEvent[] {
  const events: MergeEvent[] = [];
  let left = Math.min(dt, 0.05);
  while (left > 1e-6) {
    const h = Math.min(STEP, left);
    left -= h;
    for (const f of w.fruits) {
      // Capped so a big new fruit nudges its neighbours instead of flinging them
      const vx = Math.max(-MAX_V, Math.min(MAX_V, (f.x - f.px) * 0.995));
      const vy = Math.max(-MAX_V, Math.min(MAX_V, (f.y - f.py) * 0.995));
      f.px = f.x;
      f.py = f.y;
      f.x += vx;
      f.y += vy + GRAVITY * h * h;
      f.age += h;
      f.squash *= 0.9;
    }
    for (let it = 0; it < ITER; it++) {
      collide(w, events);
      for (const f of w.fruits) walls(f);
    }
  }
  const settledHigh = w.fruits.some((f) => f.age > 1.2 && f.y - FRUITS[f.lvl].r < LINE_Y && Math.abs(f.y - f.py) < 0.5);
  w.danger = settledHigh ? w.danger + dt : Math.max(0, w.danger - dt * 2);
  return events;
}

function walls(f: Fruit) {
  const r = FRUITS[f.lvl].r;
  if (f.x < r) {
    f.x = r;
    f.px = f.x + (f.x - f.px) * 0.2;
  } else if (f.x > W - r) {
    f.x = W - r;
    f.px = f.x + (f.x - f.px) * 0.2;
  }
  if (f.y > H - r) {
    const speed = f.y - f.py;
    if (speed > 3) f.squash = Math.min(0.25, speed / 40);
    f.y = H - r;
    // A little bounce, and friction along the floor
    f.py = f.y + speed * 0.15;
    f.px = f.x - (f.x - f.px) * 0.85;
  }
}

function collide(w: MergeWorld, events: MergeEvent[]) {
  const fs = w.fruits;
  const gone = new Set<number>();
  for (let i = 0; i < fs.length; i++) {
    const a = fs[i];
    if (gone.has(a.id)) continue;
    const ra = FRUITS[a.lvl].r;
    for (let j = i + 1; j < fs.length; j++) {
      const b = fs[j];
      if (gone.has(b.id)) continue;
      const rb = FRUITS[b.lvl].r;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = ra + rb;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.01;
      if (a.lvl === b.lvl) {
        gone.add(a.id);
        gone.add(b.id);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        if (a.lvl < MAX) {
          const lvl = a.lvl + 1;
          const r = FRUITS[lvl].r;
          const x = Math.max(r, Math.min(W - r, mx));
          const y = Math.min(H - r, my);
          fs.push({ id: w.nextId++, x, y, px: x, py: y + 1, lvl, age: 0, squash: -0.2 });
          w.score += pointsFor(lvl);
        } else {
          // Two watermelons: a big bonus and they pop away, leaving room
          w.score += pointsFor(MAX) * 2;
        }
        events.push({ x: mx, y: my, lvl: Math.min(MAX, a.lvl + 1) });
        break;
      }
      // Push apart, the smaller fruit moving more
      const overlap = (min - d) / d;
      const ma = ra * ra;
      const mb = rb * rb;
      const ka = mb / (ma + mb);
      const kb = ma / (ma + mb);
      a.x -= dx * overlap * ka;
      a.y -= dy * overlap * ka;
      b.x += dx * overlap * kb;
      b.y += dy * overlap * kb;
    }
  }
  if (gone.size) w.fruits = fs.filter((f) => !gone.has(f.id));
}

/** "Keep going" when the box is full: the smallest fruit pop away to make room. */
export function makeRoom(w: MergeWorld): MergeEvent[] {
  const sorted = w.fruits.slice().sort((a, b) => a.lvl - b.lvl || a.y - b.y);
  const remove = new Set(sorted.slice(0, Math.ceil(sorted.length / 2)).map((f) => f.id));
  const events = w.fruits.filter((f) => remove.has(f.id)).map((f) => ({ x: f.x, y: f.y, lvl: f.lvl }));
  w.fruits = w.fruits.filter((f) => !remove.has(f.id));
  w.danger = 0;
  return events;
}
