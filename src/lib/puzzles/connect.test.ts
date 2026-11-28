import { describe, expect, it } from "vitest";
import { rng } from "@/lib/random";
import { adjacent, begin, emptyPaths, extend, hamiltonPath, isJoined, isWon, makeConnect, type ConnectPuzzle, type Paths } from "./connect";

const tiny: ConnectPuzzle = {
  size: 3,
  dots: [
    { color: 0, a: { x: 0, y: 0 }, b: { x: 2, y: 0 } },
    { color: 1, a: { x: 0, y: 1 }, b: { x: 0, y: 2 } },
  ],
  solution: [],
  lines: [],
};

describe("colour connect", () => {
  it("snakes one path through every square", () => {
    const path = hamiltonPath(6, rng(2));
    expect(new Set(path.map((c) => `${c.x},${c.y}`)).size).toBe(36);
    path.slice(1).forEach((c, i) => expect(adjacent(c, path[i])).toBe(true));
  });

  it("makes puzzles whose solution joins each pair and fills the board", () => {
    const r = rng(9);
    for (const level of [0, 4, 10, 20]) {
      const p = makeConnect(level, r);
      expect(p.solution).toHaveLength(p.size * p.size);
      for (const d of p.dots) {
        expect(p.solution[d.a.y * p.size + d.a.x]).toBe(d.color);
        expect(p.solution[d.b.y * p.size + d.b.x]).toBe(d.color);
        expect(p.solution.filter((c) => c === d.color).length).toBeGreaterThanOrEqual(3);
        // The hint line runs square by square from one dot to the other
        const line = p.lines[d.color];
        expect(line[0]).toEqual(d.a);
        expect(line[line.length - 1]).toEqual(d.b);
        line.slice(1).forEach((c, i) => expect(adjacent(c, line[i])).toBe(true));
        expect(isJoined(p, p.dots.map((_, k) => (k === d.color ? line : [])), d.color)).toBe(true);
      }
    }
  });

  it("draws from a dot to its partner", () => {
    const started = begin(tiny, emptyPaths(tiny), { x: 0, y: 0 });
    expect(started.color).toBe(0);
    let paths = started.paths;
    paths = extend(tiny, paths, 0, { x: 1, y: 0 });
    paths = extend(tiny, paths, 0, { x: 2, y: 0 });
    expect(isJoined(tiny, paths, 0)).toBe(true);
    // A joined line stops growing
    expect(extend(tiny, paths, 0, { x: 2, y: 1 })).toBe(paths);
  });

  it("will not go through another colour's dot, and backs up over itself", () => {
    let paths: Paths = begin(tiny, emptyPaths(tiny), { x: 0, y: 0 }).paths;
    expect(extend(tiny, paths, 0, { x: 0, y: 1 })).toBe(paths);
    paths = extend(tiny, paths, 0, { x: 1, y: 0 });
    paths = extend(tiny, paths, 0, { x: 1, y: 1 });
    paths = extend(tiny, paths, 0, { x: 1, y: 0 });
    expect(paths[0]).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ]);
  });

  it("cuts a line it crosses, and wins when every pair joins", () => {
    let paths: Paths = begin(tiny, emptyPaths(tiny), { x: 0, y: 1 }).paths;
    paths = extend(tiny, paths, 1, { x: 1, y: 1 });
    paths = extend(tiny, paths, 1, { x: 1, y: 2 });
    paths = extend(tiny, paths, 1, { x: 0, y: 2 });
    paths = begin(tiny, paths, { x: 0, y: 0 }).paths;
    paths = extend(tiny, paths, 0, { x: 1, y: 0 });
    paths = extend(tiny, paths, 0, { x: 1, y: 1 });
    expect(paths[1]).toEqual([{ x: 0, y: 1 }]);
    paths = extend(tiny, paths, 0, { x: 1, y: 0 });
    paths = extend(tiny, paths, 0, { x: 2, y: 0 });
    paths = begin(tiny, paths, { x: 0, y: 1 }).paths;
    paths = extend(tiny, paths, 1, { x: 0, y: 2 });
    expect(isWon(tiny, paths)).toBe(true);
  });
});
