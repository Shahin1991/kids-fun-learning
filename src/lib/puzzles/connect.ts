/**
 * Colour Connect: pairs of dots on a grid; draw a line joining each pair without crossing.
 * Puzzles are made by snaking one path through every square, scrambling it, and cutting it into
 * pieces, so each level has a solution that fills the whole board.
 */
export interface Cell {
  x: number;
  y: number;
}
export interface Dot {
  color: number;
  a: Cell;
  b: Cell;
}
export interface ConnectPuzzle {
  size: number;
  dots: Dot[];
  /** Colour of every square in the made-up solution, row by row */
  solution: number[];
  /** The made-up solution's line for each colour, from dot a to dot b (used for hints) */
  lines: Cell[][];
}
/** One line per colour (may be empty), starting at the square the player began on. */
export type Paths = Cell[][];

export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
export const adjacent = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

function neighbours(c: Cell, size: number): Cell[] {
  return [
    { x: c.x + 1, y: c.y },
    { x: c.x - 1, y: c.y },
    { x: c.x, y: c.y + 1 },
    { x: c.x, y: c.y - 1 },
  ].filter((n) => n.x >= 0 && n.y >= 0 && n.x < size && n.y < size);
}

/** A path through every square of the grid, scrambled with "backbite" moves. */
export function hamiltonPath(size: number, rand: () => number, moves = size * size * 30): Cell[] {
  let path: Cell[] = [];
  for (let y = 0; y < size; y++) for (let i = 0; i < size; i++) path.push({ x: y % 2 ? size - 1 - i : i, y });
  const index = new Map<string, number>();
  const reindex = () => path.forEach((c, i) => index.set(`${c.x},${c.y}`, i));
  reindex();
  for (let m = 0; m < moves; m++) {
    if (rand() < 0.5) {
      path.reverse();
      reindex();
    }
    const end = path[path.length - 1];
    const opts = neighbours(end, size).filter((n) => !same(n, path[path.length - 2]));
    const n = opts[Math.floor(rand() * opts.length)];
    const i = index.get(`${n.x},${n.y}`)!;
    // Join the end to n and reverse everything after n: still one path through every square.
    path = [...path.slice(0, i + 1), ...path.slice(i + 1).reverse()];
    for (let k = i + 1; k < path.length; k++) index.set(`${path[k].x},${path[k].y}`, k);
  }
  return path;
}

/** Board size and number of colours for a level (0 = first). */
export function connectShape(level: number): { size: number; colors: number } {
  if (level < 3) return { size: 5, colors: 4 };
  if (level < 7) return { size: 6, colors: 5 };
  if (level < 12) return { size: 7, colors: 6 };
  if (level < 18) return { size: 8, colors: 7 };
  return { size: 9, colors: 8 };
}

export function makeConnect(level: number, rand: () => number): ConnectPuzzle {
  const { size, colors } = connectShape(level);
  for (let attempt = 0; ; attempt++) {
    const path = hamiltonPath(size, rand);
    // Lengths of at least 3, the spare squares spread at random
    const lengths = Array(colors).fill(3);
    for (let left = size * size - colors * 3; left > 0; left--) lengths[Math.floor(rand() * colors)]++;
    const solution = Array(size * size).fill(0);
    const dots: Dot[] = [];
    const lines: Cell[][] = [];
    let at = 0;
    lengths.forEach((len, color) => {
      const seg = path.slice(at, at + len);
      seg.forEach((c) => (solution[c.y * size + c.x] = color));
      dots.push({ color, a: seg[0], b: seg[seg.length - 1] });
      lines.push(seg);
      at += len;
    });
    // Ends that already touch make a dull pair; try again a few times to avoid them.
    if (attempt < 20 && dots.some((d) => adjacent(d.a, d.b))) continue;
    return { size, dots, solution, lines };
  }
}

export const emptyPaths = (p: ConnectPuzzle): Paths => p.dots.map(() => []);

export function dotAt(p: ConnectPuzzle, c: Cell): Dot | undefined {
  return p.dots.find((d) => same(d.a, c) || same(d.b, c));
}

export function pathAt(paths: Paths, c: Cell): number {
  return paths.findIndex((path) => path.some((q) => same(q, c)));
}

export function isJoined(p: ConnectPuzzle, paths: Paths, color: number): boolean {
  const path = paths[color];
  const d = p.dots[color];
  if (path.length < 2) return false;
  const s = path[0];
  const e = path[path.length - 1];
  return (same(s, d.a) && same(e, d.b)) || (same(s, d.b) && same(e, d.a));
}

export const isWon = (p: ConnectPuzzle, paths: Paths) => p.dots.every((d) => isJoined(p, paths, d.color));

export function filled(p: ConnectPuzzle, paths: Paths): number {
  return paths.reduce((n, path) => n + path.length, 0) / (p.size * p.size);
}

/** Touching a square: a dot starts its colour afresh; a line is picked up from that square. Returns the colour being drawn, or -1. */
export function begin(p: ConnectPuzzle, paths: Paths, c: Cell): { paths: Paths; color: number } {
  const dot = dotAt(p, c);
  if (dot) {
    const next = paths.slice();
    const own = paths[dot.color];
    // Tapping the start of an unfinished line keeps it; anything else starts again from this dot.
    next[dot.color] = own.length && same(own[0], c) && !isJoined(p, paths, dot.color) ? own : [c];
    return { paths: next, color: dot.color };
  }
  const color = pathAt(paths, c);
  if (color < 0) return { paths, color: -1 };
  const next = paths.slice();
  const i = paths[color].findIndex((q) => same(q, c));
  next[color] = paths[color].slice(0, i + 1);
  return { paths: next, color };
}

/** Dragging the line of `color` into square `c` (next to its end). */
export function extend(p: ConnectPuzzle, paths: Paths, color: number, c: Cell): Paths {
  const path = paths[color];
  if (!path.length) return paths;
  const end = path[path.length - 1];
  if (same(end, c)) return paths;
  const back = path.findIndex((q) => same(q, c));
  // Going back over its own line rubs it out
  if (back >= 0) {
    const next = paths.slice();
    next[color] = path.slice(0, back + 1);
    return next;
  }
  if (!adjacent(end, c) || isJoined(p, paths, color)) return paths;
  const dot = dotAt(p, c);
  if (dot && dot.color !== color) return paths;
  const next = paths.slice();
  // Crossing another colour's line cuts it there
  const other = pathAt(paths, c);
  if (other >= 0 && other !== color) {
    const k = paths[other].findIndex((q) => same(q, c));
    next[other] = paths[other].slice(0, k);
  }
  next[color] = [...path, c];
  return next;
}
