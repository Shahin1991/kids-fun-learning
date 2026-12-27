import { describe, expect, it } from "vitest";
import { loudPart } from "./chimes";
import { SOUND_EVENTS } from "./sound-choices";

describe("sounds to compare", () => {
  for (const event of SOUND_EVENTS) {
    it(`${event.title}: today's sound and two others, equally loud, with no clipping or clicks`, () => {
      expect(event.choices.map((c) => c.name).sort()).toEqual(["Now", "Thumb piano", "Wooden bars"]);
      for (const c of event.choices) {
        const s = c.make();
        const peak = s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
        expect(loudPart(s)).toBeCloseTo(0.12, 3);
        expect(peak).toBeLessThan(0.9);
        expect(Math.abs(s[0])).toBeLessThan(0.01);
        expect(Math.abs(s[s.length - 1])).toBeLessThan(0.01);
      }
    });
  }
});
