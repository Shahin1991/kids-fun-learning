/**
 * Softer answer and reward sounds, struck like wooden bars or plucked like a thumb piano, so each note rings and
 * fades. For now only the listening page (/parent/sound-test) plays them; see docs/APP_SOUND_RESEARCH.md.
 */
import { SAMPLE_RATE } from "./tone-generator";

export interface ChimeNote {
  freq: number;
  /** Seconds from the start; notes ring over each other */
  at: number;
  /** 0 to 1 */
  level?: number;
}

export type Instrument = "marimba" | "kalimba";

/** [pitch as a multiple of the note, loudness, how fast it fades (per second)] */
const PARTIALS: Record<Instrument, [number, number, number][]> = {
  marimba: [[1, 1, 7], [4, 0.22, 21], [9.2, 0.04, 60]],
  kalimba: [[1, 1, 4.2], [2, 0.12, 7], [5.4, 0.035, 26]],
};
/** Seconds to reach full loudness: short enough to feel instant, long enough not to click */
const ATTACK: Record<Instrument, number> = { marimba: 0.003, kalimba: 0.007 };

export function renderChimes(notes: ChimeNote[], instrument: Instrument, seconds: number, echo = false): Float32Array {
  const out = new Float32Array(Math.ceil(seconds * SAMPLE_RATE));
  for (const { freq, at, level = 1 } of notes) {
    const start = Math.round(at * SAMPLE_RATE);
    // High bars ring for less time than low ones
    const speed = Math.pow(freq / 523.25, 0.4);
    for (let i = start; i < out.length; i++) {
      const t = (i - start) / SAMPLE_RATE;
      let v = 0;
      for (const [ratio, loud, fade] of PARTIALS[instrument]) {
        if (freq * ratio < SAMPLE_RATE / 2) v += loud * Math.sin(2 * Math.PI * freq * ratio * t) * Math.exp(-t * fade * speed);
      }
      out[i] += v * level * Math.min(1, t / ATTACK[instrument]);
    }
  }
  if (echo) {
    // A small, quiet room
    const dry = out.slice();
    for (const [delay, loud] of [[0.071, 0.16], [0.113, 0.11], [0.167, 0.07]]) {
      const d = Math.round(delay * SAMPLE_RATE);
      for (let i = d; i < out.length; i++) out[i] += dry[i - d] * loud;
    }
  }
  const fade = 0.08 * SAMPLE_RATE;
  for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, (out.length - 1 - i) / fade);
  return out;
}

/** The level of the loudest tenth of a second: close to how loud a short sound seems. */
export function loudPart(samples: Float32Array): number {
  const win = Math.min(samples.length, Math.round(0.1 * SAMPLE_RATE));
  let sum = 0;
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] ** 2;
    if (i >= win) sum -= samples[i - win] ** 2;
    max = Math.max(max, sum);
  }
  return Math.sqrt(max / win);
}

/** Sets a sound to a given loud-part level, so choices are compared at the same loudness. */
export function level(samples: Float32Array, target = 0.12): Float32Array {
  const now = loudPart(samples);
  return now ? samples.map((v) => (v * target) / now) : samples;
}
