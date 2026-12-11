import { describe, expect, it } from "vitest";
import { renderPageTurnSamples, renderSfxSamples, tones, type SfxName } from "./tone-generator";

describe("page turn sound", () => {
  it("is audible, finite, within range and fades to silence, for every variant", () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const v of [0, 1, 2]) {
      const s = renderPageTurnSamples(v, rand);
      expect(s.length).toBeGreaterThan(22050 * 0.3);
      let peak = 0;
      let energy = 0;
      for (const x of s) {
        expect(Number.isFinite(x)).toBe(true);
        peak = Math.max(peak, Math.abs(x));
        energy += x * x;
      }
      expect(peak).toBeGreaterThan(0.3);
      expect(peak).toBeLessThanOrEqual(0.6);
      expect(energy / s.length).toBeGreaterThan(0.001);
      expect(Math.abs(s[s.length - 1])).toBeLessThan(0.01);
    }
  });
});

describe("car wash sounds", () => {
  it("scrub, hiss and horn are audible, finite and within range", () => {
    let seed = 3;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const name of ["scrub", "hiss", "horn"] as SfxName[]) {
      const s = renderSfxSamples(name, rand);
      let peak = 0;
      for (const x of s) {
        expect(Number.isFinite(x)).toBe(true);
        peak = Math.max(peak, Math.abs(x));
      }
      expect(peak).toBeGreaterThan(0.3);
      expect(peak).toBeLessThanOrEqual(0.61);
    }
  });
});

describe("tap sound", () => {
  const samplesOf = (uri: string) => {
    const bin = atob(uri.split(",")[1]);
    const out: number[] = [];
    for (let i = 44; i + 1 < bin.length; i += 2) {
      const v = bin.charCodeAt(i) | (bin.charCodeAt(i + 1) << 8);
      out.push((v > 32767 ? v - 65536 : v) / 32768);
    }
    return out;
  };

  it.each([0, 1])("variant %i stays quiet and ends without a click", (variant) => {
    for (const step of [0, 5, 9]) {
      const s = samplesOf(tones.tap(step, variant));
      expect(Math.max(...s.map(Math.abs))).toBeLessThan(0.6);
      expect(Math.abs(s[s.length - 1])).toBeLessThan(0.005);
      expect(Math.abs(s[0])).toBeLessThan(0.005);
    }
  });
});
