import { describe, expect, it } from "vitest";
import { rng } from "@/lib/random";
import { canPlace, deal, emptyGrid, fitsAnywhere, makeRoom, place, SHAPES, SIZE, type Piece } from "./blocks";

const bar = (n: number): Piece => ({ id: 0, color: 1, shape: { cells: Array.from({ length: n }, (_, c) => [0, c] as [number, number]), rows: 1, cols: n } });

describe("colour blocks", () => {
  it("places only on empty squares inside the board", () => {
    const g = emptyGrid();
    expect(canPlace(g, bar(4).shape, 0, 4)).toBe(true);
    expect(canPlace(g, bar(4).shape, 0, 5)).toBe(false);
    const { grid } = place(g, bar(4), 0, 0);
    expect(canPlace(grid, bar(1).shape, 0, 3)).toBe(false);
    expect(canPlace(grid, bar(1).shape, 1, 3)).toBe(true);
  });

  it("clears a full row and scores it", () => {
    let g = place(emptyGrid(), bar(4), 0, 0).grid;
    const r = place(g, bar(4), 0, 4);
    expect(r.lines).toBe(1);
    expect(r.cleared).toHaveLength(SIZE);
    expect(r.grid.every((v) => v < 0)).toBe(true);
    expect(r.points).toBe(4 + 10);
    g = r.grid;
    expect(g).toEqual(emptyGrid());
  });

  it("always deals something that fits when anything can", () => {
    const g = emptyGrid().map((_, i) => (i === 0 ? -1 : 2));
    const pieces = deal(g, rng(3));
    expect(pieces.some((p) => fitsAnywhere(g, p.shape))).toBe(true);
    expect(SHAPES.every((s) => s.shape.cells.length > 0)).toBe(true);
  });

  it("makes room on a stuck board", () => {
    const g = emptyGrid().map((_, i) => (i % 2 ? 1 : -1));
    const freed = makeRoom(g);
    expect(freed.filter((v) => v < 0).length).toBeGreaterThan(g.filter((v) => v < 0).length);
  });
});
