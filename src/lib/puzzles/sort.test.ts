import { describe, expect, it } from "vitest";
import { rng } from "@/lib/random";
import { applyMove, canMove, hasMoves, isSolved, makeSortLevel, solve, topRun } from "./sort";

describe("colour sort", () => {
  it("moves the whole top run, as much as fits", () => {
    const stacks = [[0, 1, 1], [2, 1], []];
    expect(topRun(stacks[0])).toBe(2);
    expect(canMove(stacks, 4, 0, 1)).toBe(true);
    const r = applyMove(stacks, 4, 0, 1);
    expect(r.moved).toBe(2);
    expect(r.stacks).toEqual([[0], [2, 1, 1, 1], []]);
    expect(stacks).toEqual([[0, 1, 1], [2, 1], []]);
  });

  it("refuses moves onto a different colour or a full stack", () => {
    expect(canMove([[0], [1], []], 4, 0, 1)).toBe(false);
    expect(canMove([[0], [0, 0, 0, 0]], 4, 0, 1)).toBe(false);
    expect(canMove([[], [0]], 4, 0, 1)).toBe(false);
    expect(applyMove([[0], [1]], 4, 0, 1).moved).toBe(0);
  });

  it("knows a sorted board", () => {
    expect(isSolved([[0, 0, 0, 0], [], [1, 1, 1, 1]], 4)).toBe(true);
    expect(isSolved([[0, 0, 0], [0], [1, 1, 1, 1]], 4)).toBe(false);
    expect(hasMoves([[0, 0, 0, 0], [1, 1, 1, 1], []], 4)).toBe(false);
  });

  it("deals levels that can be solved, getting bigger", () => {
    const r = rng(11);
    for (const level of [0, 3, 8, 14]) {
      const lv = makeSortLevel(level, r);
      expect(lv.stacks.length).toBe(lv.colors + 2);
      expect(isSolved(lv.stacks, lv.cap)).toBe(false);
      const moves = solve(lv.stacks, lv.cap);
      expect(moves).not.toBeNull();
      const end = moves!.reduce((s, m) => applyMove(s, lv.cap, m.from, m.to).stacks, lv.stacks);
      expect(isSolved(end, lv.cap)).toBe(true);
    }
    expect(makeSortLevel(0, r).colors).toBe(3);
    expect(makeSortLevel(20, r).colors).toBe(10);
  });
});
