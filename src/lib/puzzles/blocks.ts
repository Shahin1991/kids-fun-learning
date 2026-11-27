/**
 * Colour Blocks: drop block shapes onto a square board; a full row or column clears.
 * The board is a flat array of colour indices, -1 for an empty square.
 */
export const SIZE = 8;

export type Grid = number[];
export interface Shape {
  /** [row, col] offsets from the top-left */
  cells: [number, number][];
  rows: number;
  cols: number;
}
export interface Piece {
  id: number;
  shape: Shape;
  color: number;
}

function shape(rows: string[]): Shape {
  const cells: [number, number][] = [];
  rows.forEach((line, r) => [...line].forEach((ch, c) => ch === "#" && cells.push([r, c])));
  return { cells, rows: rows.length, cols: Math.max(...rows.map((l) => l.length)) };
}

/** Shapes with a weight: small, friendly shapes come up most. */
export const SHAPES: { shape: Shape; weight: number }[] = [
  { shape: shape(["#"]), weight: 2 },
  { shape: shape(["##"]), weight: 3 },
  { shape: shape(["#", "#"]), weight: 3 },
  { shape: shape(["###"]), weight: 3 },
  { shape: shape(["#", "#", "#"]), weight: 3 },
  { shape: shape(["##", "##"]), weight: 3 },
  { shape: shape(["##", "#."]), weight: 2 },
  { shape: shape(["##", ".#"]), weight: 2 },
  { shape: shape(["#.", "##"]), weight: 2 },
  { shape: shape([".#", "##"]), weight: 2 },
  { shape: shape(["###", ".#."]), weight: 1 },
  { shape: shape(["#..", "###"]), weight: 1 },
  { shape: shape(["..#", "###"]), weight: 1 },
  { shape: shape(["##.", ".##"]), weight: 1 },
  { shape: shape(["####"]), weight: 1 },
  { shape: shape(["#", "#", "#", "#"]), weight: 1 },
  { shape: shape(["###", "###", "###"]), weight: 1 },
];

export const COLORS = 6;

export const emptyGrid = (): Grid => Array(SIZE * SIZE).fill(-1);

export function canPlace(grid: Grid, s: Shape, row: number, col: number): boolean {
  return s.cells.every(([r, c]) => {
    const y = row + r;
    const x = col + c;
    return y >= 0 && y < SIZE && x >= 0 && x < SIZE && grid[y * SIZE + x] < 0;
  });
}

export function fitsAnywhere(grid: Grid, s: Shape): boolean {
  for (let r = 0; r <= SIZE - s.rows; r++) for (let c = 0; c <= SIZE - s.cols; c++) if (canPlace(grid, s, r, c)) return true;
  return false;
}

export interface PlaceResult {
  grid: Grid;
  /** Squares that cleared (indexes into the board), for the sparkle */
  cleared: number[];
  lines: number;
  points: number;
}

/** Places a piece (call canPlace first) and clears any full rows and columns. */
export function place(grid: Grid, p: Piece, row: number, col: number): PlaceResult {
  const next = grid.slice();
  for (const [r, c] of p.shape.cells) next[(row + r) * SIZE + col + c] = p.color;
  const full = new Set<number>();
  let lines = 0;
  for (let r = 0; r < SIZE; r++) {
    const idx = Array.from({ length: SIZE }, (_, c) => r * SIZE + c);
    if (idx.every((i) => next[i] >= 0)) {
      lines++;
      idx.forEach((i) => full.add(i));
    }
  }
  for (let c = 0; c < SIZE; c++) {
    const idx = Array.from({ length: SIZE }, (_, r) => r * SIZE + c);
    if (idx.every((i) => next[i] >= 0)) {
      lines++;
      idx.forEach((i) => full.add(i));
    }
  }
  full.forEach((i) => (next[i] = -1));
  // A point a square, then more for each line, and more again for clearing several at once.
  const points = p.shape.cells.length + lines * 10 * lines;
  return { grid: next, cleared: [...full], lines, points };
}

let nextId = 1;

function pickShape(rand: () => number): Shape {
  const total = SHAPES.reduce((n, s) => n + s.weight, 0);
  let x = rand() * total;
  for (const s of SHAPES) if ((x -= s.weight) < 0) return s.shape;
  return SHAPES[0].shape;
}

/** Three new pieces; at least one always fits the board when anything can. */
export function deal(grid: Grid, rand: () => number): Piece[] {
  const pieces = Array.from({ length: 3 }, () => ({ id: nextId++, shape: pickShape(rand), color: Math.floor(rand() * COLORS) }));
  if (!pieces.some((p) => fitsAnywhere(grid, p.shape))) {
    const fitting = SHAPES.map((s) => s.shape).filter((s) => fitsAnywhere(grid, s));
    if (fitting.length) pieces[0] = { ...pieces[0], shape: fitting[Math.floor(rand() * fitting.length)] };
  }
  return pieces;
}

/** Make room when the board is stuck: clears the fullest rows so play can carry on. */
export function makeRoom(grid: Grid, rows = 3): Grid {
  const fill = Array.from({ length: SIZE }, (_, r) => ({ r, n: grid.slice(r * SIZE, r * SIZE + SIZE).filter((v) => v >= 0).length }));
  const clear = new Set(
    fill
      .sort((a, b) => b.n - a.n)
      .slice(0, rows)
      .map((f) => f.r),
  );
  return grid.map((v, i) => (clear.has(Math.floor(i / SIZE)) ? -1 : v));
}
