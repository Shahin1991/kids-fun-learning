/** How a photo plays when it is tapped (see components/books/PhotoToy). */
export type PhotoMove = "bounce" | "roll" | "wiggle" | "swim" | "float" | "spin" | "grow" | "hop" | "sway";

export interface PhotoDef {
  src: string;
  move: PhotoMove;
  /** Recorded call, played before the line */
  call?: string;
  /** Pitches (Hz) rung on each tap, for the instruments */
  bells?: number[];
}

const photo = (name: string, move: PhotoMove, extra?: Omit<PhotoDef, "src" | "move">): PhotoDef => ({ src: `/art/photos/${name}.webp`, move, ...extra });

/**
 * Real photographs for the books: one thing each, cut out of its background (transparent), so it stands on the
 * plain colour of the page. Made by scripts/fetch-photos.mjs; sources and licences: public/art/ATTRIBUTION.md
 */
export const ABC_PHOTOS: Record<string, PhotoDef> = {
  A: photo("apple", "bounce"),
  B: photo("ball", "roll"),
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
  M: photo("moon", "float"),
  N: photo("nest", "sway"),
  O: photo("orange", "roll"),
  P: photo("pizza", "spin"),
  Q: photo("queen", "grow"),
  // Drawn: a real rainbow is only light in the sky, with no edge to cut around
  R: { src: "/art/photos/rainbow.svg", move: "grow" },
  S: photo("sun", "grow"),
  T: photo("tree", "sway"),
  U: photo("umbrella", "float"),
  V: photo("violin", "sway", { bells: [392, 494, 587] }),
  W: photo("whale", "swim"),
  X: photo("xylophone", "bounce", { bells: [523, 659, 784, 1047] }),
  Y: photo("yo-yo", "bounce"),
  Z: photo("zebra", "hop"),
};

/** For the Animal Friends book, by animal id. The calls come from data/animals. */
export const ANIMAL_PHOTOS: Record<string, PhotoDef> = {
  dog: photo("dog", "wiggle"),
  cat: photo("cat", "hop"),
  cow: photo("cow", "sway"),
  duck: photo("duck", "wiggle"),
  pig: photo("pig", "bounce"),
  sheep: photo("sheep", "hop"),
  lion: photo("lion", "grow"),
  frog: photo("frog", "hop"),
  horse: photo("horse", "sway"),
  chick: photo("chick", "hop"),
};
