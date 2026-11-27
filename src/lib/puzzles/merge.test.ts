import { describe, expect, it } from "vitest";
import { rng } from "@/lib/random";
import { drop, FRUITS, H, makeRoom, MAX, newWorld, nextKind, pointsFor, stepWorld, W } from "./merge";

const run = (w: ReturnType<typeof newWorld>, s: number) => {
  const ev = [];
  for (let t = 0; t < s; t += 1 / 60) ev.push(...stepWorld(w, 1 / 60));
  return ev;
};

describe("fruit merge", () => {
  it("drops fruit to rest on the floor inside the box", () => {
    const w = newWorld();
    drop(w, -50, 2);
    run(w, 2);
    const f = w.fruits[0];
    expect(f.x).toBeGreaterThanOrEqual(FRUITS[2].r - 0.01);
    expect(f.y).toBeCloseTo(H - FRUITS[2].r, 0);
  });

  it("merges two of the same fruit into the next one", () => {
    const w = newWorld();
    drop(w, W / 2, 1);
    run(w, 1);
    drop(w, W / 2 + 4, 1);
    const ev = run(w, 2);
    expect(ev).toHaveLength(1);
    expect(w.fruits).toHaveLength(1);
    expect(w.fruits[0].lvl).toBe(2);
    expect(w.score).toBe(pointsFor(2));
  });

  it("keeps different fruit apart", () => {
    const w = newWorld();
    drop(w, W / 2, 3);
    run(w, 1);
    drop(w, W / 2, 0);
    run(w, 2);
    const [a, b] = w.fruits;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(FRUITS[3].r + FRUITS[0].r - 1);
  });

  it("two watermelons pop away for a bonus", () => {
    const w = newWorld();
    drop(w, 90, MAX);
    drop(w, 270, MAX);
    w.fruits[1].x = w.fruits[1].px = 200;
    run(w, 1);
    expect(w.fruits).toHaveLength(0);
    expect(w.score).toBe(pointsFor(MAX) * 2);
  });

  it("only offers small fruit, and makes room when full", () => {
    const r = rng(4);
    for (let i = 0; i < 50; i++) expect(nextKind(r)).toBeLessThan(5);
    const w = newWorld();
    for (let i = 0; i < 6; i++) drop(w, 30 + i * 60, i % 3);
    makeRoom(w);
    expect(w.fruits).toHaveLength(3);
  });
});
