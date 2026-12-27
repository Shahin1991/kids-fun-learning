import { level, renderChimes } from "./chimes";
import { renderNoteSamples, renderTapSamples } from "./tone-generator";

export interface SoundChoice {
  name: string;
  make: () => Float32Array;
}
export interface SoundEvent {
  id: "tap" | "correct" | "again" | "star";
  title: string;
  /** In a fixed, mixed-up order, so "B" means the same sound on every visit */
  choices: SoundChoice[];
}

const [G4, A4, C5, E5, G5, C6] = [392, 440, 523.25, 659.25, 783.99, 1046.5];
const C4 = 261.63;
const CORRECT = [{ freq: E5, at: 0 }, { freq: G5, at: 0.09 }];
const AGAIN = [{ freq: A4, at: 0 }, { freq: G4, at: 0.17, level: 0.85 }];
const STAR = [
  { freq: C5, at: 0, level: 0.8 },
  { freq: E5, at: 0.11, level: 0.85 },
  { freq: G5, at: 0.22, level: 0.9 },
  { freq: C6, at: 0.36 },
  { freq: E5, at: 0.36, level: 0.45 },
  { freq: C4, at: 0.36, level: 0.5 },
];

/** Today's sounds and their possible replacements, all at the same loudness. "Now" matches `tones` in tone-generator. */
export const SOUND_EVENTS: SoundEvent[] = [
  {
    id: "tap",
    title: "Tap",
    choices: [
      { name: "Wooden bars", make: () => level(renderChimes([{ freq: G4, at: 0 }], "marimba", 0.35)) },
      { name: "Now", make: () => level(renderTapSamples(G4, 0)) },
      { name: "Thumb piano", make: () => level(renderChimes([{ freq: G4, at: 0 }], "kalimba", 0.45)) },
    ],
  },
  {
    id: "correct",
    title: "Correct answer",
    choices: [
      { name: "Now", make: () => level(renderNoteSamples([{ freq: C5, duration: 0.12 }, { freq: E5, duration: 0.18 }])) },
      { name: "Thumb piano", make: () => level(renderChimes(CORRECT, "kalimba", 0.9)) },
      { name: "Wooden bars", make: () => level(renderChimes(CORRECT, "marimba", 0.7)) },
    ],
  },
  {
    id: "again",
    title: "Try again",
    choices: [
      { name: "Thumb piano", make: () => level(renderChimes(AGAIN, "kalimba", 0.9)) },
      { name: "Wooden bars", make: () => level(renderChimes(AGAIN, "marimba", 0.7)) },
      { name: "Now", make: () => level(renderNoteSamples([{ freq: 330, duration: 0.15, volume: 0.2 }, { freq: 294, duration: 0.2, volume: 0.15 }], "triangle")) },
    ],
  },
  {
    id: "star",
    title: "Winning a star",
    choices: [
      { name: "Wooden bars", make: () => level(renderChimes(STAR, "marimba", 1.4, true)) },
      { name: "Now", make: () => level(renderNoteSamples([C5, E5, G5].map((freq) => ({ freq, duration: 0.12 })).concat({ freq: C6, duration: 0.3 }))) },
      { name: "Thumb piano", make: () => level(renderChimes(STAR, "kalimba", 1.8, true)) },
    ],
  },
];
