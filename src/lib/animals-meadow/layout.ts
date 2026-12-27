/** Where the animals stand on the screen, in CSS pixels. `x` is the middle of the feet, `y` the feet. */
export interface Place {
  x: number;
  y: number;
  /** Space each animal has to itself, and its tap area */
  w: number;
  h: number;
}

/** Room for the title bar, with a little sky, and a gap at the bottom */
const TOP = 100;
const BOTTOM = 14;

/** Spreads `n` animals over the whole screen in the rows that give each one the most room. */
export function placeAnimals(n: number, width: number, height: number): Place[] {
  const top = Math.min(TOP, height * 0.26);
  let best = { cols: 1, size: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const size = Math.min(width / cols, (height - top - BOTTOM) / Math.ceil(n / cols));
    if (size > best.size) best = { cols, size };
  }
  const { cols } = best;
  const rows = Math.ceil(n / cols);
  // On a wide screen the columns stay close enough to read as one group
  const w = Math.min(width / cols, 340);
  const h = (height - top - BOTTOM) / rows;
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    return { x: width / 2 + ((i % cols) - (inRow - 1) / 2) * w, y: top + (row + 1) * h - h * 0.06, w, h };
  });
}
