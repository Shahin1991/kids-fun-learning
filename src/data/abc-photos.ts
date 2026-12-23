/** How a photo plays when it is tapped (see components/books/PhotoToy). */
export type PhotoMove = "bounce" | "roll" | "wiggle" | "swim" | "float" | "spin" | "grow" | "hop" | "sway";

export interface PhotoDef {
  src: string;
  move: PhotoMove;
  /** Circular frame, for round things that roll or spin */
  round?: boolean;
  /** Recorded call, played before the line */
  call?: string;
  /** Pitches (Hz) rung on each tap, for the instruments */
  bells?: number[];
}

const photo = (name: string, move: PhotoMove, extra?: Omit<PhotoDef, "src" | "move">): PhotoDef => ({ src: `/art/abc/${name}.webp`, move, ...extra });

/** Real photographs for the ABC Book, by letter. Sources and licences: public/art/ATTRIBUTION.md */
export const ABC_PHOTOS: Record<string, PhotoDef> = {
  A: photo("apple", "bounce"),
  B: photo("ball", "roll", { round: true }),
  C: photo("cat", "hop", { call: "/sounds/animals/cat.m4a" }),
  D: photo("dog", "wiggle"),
  E: photo("elephant", "sway"),
  F: photo("fish", "swim"),
  G: photo("grapes", "sway"),
  H: photo("house", "grow"),
  I: photo("ice-cream", "wiggle"),
  J: photo("juice", "wiggle"),
  K: photo("kite", "float"),
  L: photo("lion", "grow", { call: "/sounds/animals/lion.m4a" }),
  M: photo("moon", "float", { round: true }),
  N: photo("nest", "sway"),
  O: photo("orange", "roll", { round: true }),
  P: photo("pizza", "spin", { round: true }),
  Q: photo("queen", "grow"),
  R: photo("rainbow", "grow"),
  S: photo("sun", "grow"),
  T: photo("tree", "sway"),
  U: photo("umbrella", "float"),
  V: photo("violin", "sway", { bells: [392, 494, 587] }),
  W: photo("whale", "swim"),
  X: photo("xylophone", "bounce", { bells: [523, 659, 784, 1047] }),
  Y: photo("yo-yo", "bounce"),
  Z: photo("zebra", "hop"),
};
