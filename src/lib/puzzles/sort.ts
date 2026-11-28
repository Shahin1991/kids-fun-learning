/**
 * Colour-sort puzzles (Water Sort and Nuts & Bolts share this): stacks of colours, bottom first.
 * A move takes the run of same-coloured pieces from the top of one stack and puts as many as fit
 * onto another stack that is empty or has the same colour on top.
 */
export type Stack = number[];

export interface SortLevel {
  stacks: Stack[];
  /** Pieces each stack holds */
  cap: number;
  colors: number;
}

export interface Move {
  from: number;
  to: number;
}

const top = (s: Stack) => s[s.length - 1];

/** How many same-coloured pieces sit together on top. */
export function topRun(s: Stack): number {
  if (!s.length) return 0;
  let n = 1;
  while (n < s.length && s[s.length - 1 - n] === top(s)) n++;
  return n;
}

export function canMove(stacks: Stack[], cap: number, from: number, to: number): boolean {
  const a = stacks[from];
  const b = stacks[to];
  if (from === to || !a?.length || !b || b.length >= cap) return false;
  return !b.length || top(b) === top(a);
}

/** Returns the new stacks and how many pieces moved (0 when the move is not allowed). */
export function applyMove(stacks: Stack[], cap: number, from: number, to: number): { stacks: Stack[]; moved: number } {
  if (!canMove(stacks, cap, from, to)) return { stacks, moved: 0 };
  const moved = Math.min(topRun(stacks[from]), cap - stacks[to].length);
  const next = stacks.map((s) => s.slice());
  const pieces = next[from].splice(next[from].length - moved, moved);
  next[to].push(...pieces);
  return { stacks: next, moved };
}

export const isFullStack = (s: Stack, cap: number) => s.length === cap && s.every((c) => c === s[0]);

export function isSolved(stacks: Stack[], cap: number): boolean {
  return stacks.every((s) => !s.length || isFullStack(s, cap));
}

/** Moves worth trying: skips moving a finished-looking stack into an empty one, and tries only one empty stack. */
export function usefulMoves(stacks: Stack[], cap: number): Move[] {
  const out: Move[] = [];
  const firstEmpty = stacks.findIndex((s) => !s.length);
  stacks.forEach((a, from) => {
    if (!a.length || isFullStack(a, cap)) return;
    const uniform = topRun(a) === a.length;
    stacks.forEach((b, to) => {
      if (!canMove(stacks, cap, from, to)) return;
      if (!b.length && (uniform || to !== firstEmpty)) return;
      out.push({ from, to });
    });
  });
  return out;
}

export function hasMoves(stacks: Stack[], cap: number): boolean {
  return usefulMoves(stacks, cap).length > 0;
}

/** Higher is a better-looking move: finishing a stack, then moving a whole run onto its colour; splitting a run is worst. */
export function movePriority(stacks: Stack[], cap: number, m: Move): number {
  const a = stacks[m.from];
  const b = stacks[m.to];
  const run = topRun(a);
  const fits = cap - b.length;
  let p = 0;
  if (run > fits) p -= 10;
  if (b.length && b.length + Math.min(run, fits) === cap && topRun(b) === b.length) p += 20;
  if (b.length && run <= fits) p += 8;
  if (!b.length) p += a.length === run ? -5 : 2;
  // Uncovering a colour that matches somewhere else
  if (run === Math.min(run, fits) && a.length > run) p += 1;
  return p;
}

export const keyOf = (stacks: Stack[]) =>
  stacks
    .map((s) => s.join(","))
    .sort()
    .join("|");

/** Depth-first search for any solution; null when none is found within `limit` states. */
export function solve(stacks: Stack[], cap: number, limit = 60000): Move[] | null {
  const seen = new Set<string>();
  const path: Move[] = [];
  let visits = 0;
  const dfs = (s: Stack[]): boolean => {
    if (isSolved(s, cap)) return true;
    if (++visits > limit) return false;
    const k = keyOf(s);
    if (seen.has(k)) return false;
    seen.add(k);
    // Best-looking moves first, so the solution found reads like a sensible plan (it is shown as hints).
    const moves = usefulMoves(s, cap).sort((m, n) => movePriority(s, cap, n) - movePriority(s, cap, m));
    for (const m of moves) {
      path.push(m);
      if (dfs(applyMove(s, cap, m.from, m.to).stacks)) return true;
      path.pop();
      if (visits > limit) return false;
    }
    return false;
  };
  return dfs(stacks) ? path : null;
}

/** Colours, filled stacks and empty stacks for a level number (0 = first). */
export function levelShape(level: number, maxColors = 10): { colors: number; cap: number; empty: number } {
  const colors = Math.min(maxColors, 3 + Math.floor(level / 2));
  return { colors, cap: 4, empty: 2 };
}

/** Deals a shuffled, solvable level. */
export function makeSortLevel(level: number, rand: () => number, maxColors = 10): SortLevel {
  const { colors, cap, empty } = levelShape(level, maxColors);
  for (let attempt = 0; attempt < 40; attempt++) {
    const pieces = Array.from({ length: colors * cap }, (_, i) => Math.floor(i / cap));
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }
    const stacks: Stack[] = Array.from({ length: colors }, (_, i) => pieces.slice(i * cap, (i + 1) * cap));
    for (let i = 0; i < empty; i++) stacks.push([]);
    // Not already (nearly) sorted, and actually solvable
    if (stacks.some((s) => s.length && isFullStack(s, cap))) continue;
    if (solve(stacks, cap)) return { stacks, cap, colors };
  }
  // Fallback that is always solvable: one colour per stack, the top pieces swapped round.
  const stacks: Stack[] = Array.from({ length: colors }, (_, i) => [i, i, i, (i + 1) % colors]);
  stacks.push([], []);
  return { stacks, cap, colors };
}

/** Narrowest a holder's column (its whole tap area) may get, matching the app's big-target rule */
export const MIN_COLUMN = 56;

/** How many holders go in a row, and how wide each column is, to fit `width` pixels without squeezing below MIN_COLUMN. */
export function holderLayout(count: number, width: number, maxColumn = 96): { perRow: number; column: number } {
  const fit = Math.max(2, Math.floor(width / MIN_COLUMN));
  const rows = Math.ceil(count / fit);
  const perRow = Math.ceil(count / rows);
  return { perRow, column: Math.max(MIN_COLUMN, Math.min(maxColumn, Math.floor(width / perRow))) };
}
