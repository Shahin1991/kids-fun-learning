import { describe, expect, it } from "vitest";
import { placeAnimals } from "./layout";

describe("placeAnimals", () => {
  it.each([[320, 568], [390, 844], [844, 390], [768, 1024], [1024, 768], [1920, 1080]])("gives all ten animals their own big space at %ix%i", (w, h) => {
    const places = placeAnimals(10, w, h);
    expect(places).toHaveLength(10);
    for (const p of places) {
      expect(Math.min(p.w, p.h)).toBeGreaterThanOrEqual(88);
      expect(p.x - p.w / 2).toBeGreaterThanOrEqual(-0.01);
      expect(p.x + p.w / 2).toBeLessThanOrEqual(w + 0.01);
      expect(p.y).toBeLessThanOrEqual(h);
      expect(p.y - p.h).toBeGreaterThan(0);
    }
    const overlaps = places.some((a, i) => places.some((b, j) => i < j && Math.abs(a.x - b.x) < a.w - 0.01 && Math.abs(a.y - b.y) < a.h - 0.01));
    expect(overlaps).toBe(false);
  });
});
