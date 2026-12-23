import { describe, expect, it } from "vitest";
import { rng } from "@/lib/cake-bakery/recipe";
import { ANIMALS } from "@/data/animals";
import { BODY, CARS, cleared, coveredCount, FACE, FRIENDS, HIDE_R, hideSpot, mudSplats, pickChoices, SPARKLES, sparkleSpots, uncovered, wheelAt, WHEELS } from "./wash";

describe("car wash", () => {
  it("has a body outline and two wheels for every kind of car", () => {
    for (const c of CARS) {
      expect(BODY[c.kind]).toMatch(/^M.*Z$/);
      expect(WHEELS[c.kind]).toHaveLength(2);
    }
  });

  it("splats mud over the car's body box", () => {
    const r = rng(4);
    for (const kind of ["hatch", "pickup", "bus"] as const) {
      for (const s of mudSplats(kind, r)) {
        expect(s.x).toBeGreaterThanOrEqual(40);
        expect(s.x).toBeLessThanOrEqual(360);
        expect(s.y).toBeLessThanOrEqual(165);
        expect(s.r).toBeGreaterThanOrEqual(18);
      }
    }
  });

  it("measures how much of the layer is wiped off", () => {
    const start = [255, 255, 255, 255, 0, 0];
    const n = coveredCount(start);
    expect(n).toBe(4);
    expect(cleared(n, start)).toBe(0);
    expect(cleared(n, [255, 0, 0, 0, 0, 0])).toBe(0.75);
    expect(cleared(n, [0, 0, 0, 0, 0, 0])).toBe(1);
    expect(cleared(0, [])).toBe(1);
  });

  it("spreads the shine sparkles over the car without overlapping", () => {
    const spots = sparkleSpots(rng(9));
    expect(spots).toHaveLength(SPARKLES);
    for (const s of spots) {
      expect(s.x).toBeGreaterThanOrEqual(10);
      expect(s.x).toBeLessThanOrEqual(90);
      expect(s.y).toBeGreaterThanOrEqual(28);
      expect(s.y).toBeLessThanOrEqual(65);
    }
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) expect(Math.hypot(spots[i].x - spots[j].x, (spots[i].y - spots[j].y) * 1.6)).toBeGreaterThan(12);
  });

  it("offers three different cars, and always the one just washed", () => {
    const r = rng(7);
    for (let i = 0; i < 60; i++) {
      const last = i % 4 === 0 ? null : CARS[i % CARS.length];
      const picks = pickChoices(last, r);
      expect(picks).toHaveLength(3);
      expect(new Set(picks.map((c) => c.name)).size).toBe(3);
      if (last) expect(picks).toContain(last);
    }
  });

  it("hides friends clear of the wheels and the face, and only ones with a call", () => {
    const r = rng(9);
    for (const kind of ["hatch", "pickup", "bus"] as const) {
      for (let i = 0; i < 100; i++) {
        const s = hideSpot(kind, r);
        for (const [x, y] of WHEELS[kind]) expect(Math.hypot(s.x - x, s.y - y)).toBeGreaterThan(30);
        for (const [x, y] of [...FACE[kind].eyes, FACE[kind].mouth]) expect(Math.hypot(s.x - x, s.y - y)).toBeGreaterThan(HIDE_R);
      }
    }
    for (const id of FRIENDS) expect(ANIMALS.find((a) => a.id === id)?.sound).toBeTruthy();
  });

  it("knows when the mud over a friend is gone", () => {
    const spot = { x: 200, y: 120 };
    const alpha = new Uint8Array(80 * 48).fill(255);
    expect(uncovered(alpha, 80, 48, spot)).toBe(0);
    // Wipe the left half of the car: about half of a friend in the middle shows
    for (let j = 0; j < 48; j++) for (let i = 0; i < 40; i++) alpha[j * 80 + i] = 0;
    expect(uncovered(alpha, 80, 48, spot)).toBeCloseTo(0.5, 1);
    expect(uncovered(new Uint8Array(80 * 48), 80, 48, spot)).toBe(1);
  });

  it("finds the wheel under a finger", () => {
    expect(wheelAt("hatch", 96, 172)).toBe(0);
    expect(wheelAt("hatch", 306 + 34, 172)).toBe(1);
    expect(wheelAt("hatch", 200, 172)).toBe(-1);
    expect(wheelAt("bus", 86, 100)).toBe(-1);
  });
});
