/** Room codes for two-device play: four pictures a pre-reader can name and tap, sent as letters in the room's address. */

export interface CodePicture {
  emoji: string;
  name: string;
}

export const PICTURES: CodePicture[] = [
  { emoji: "🐶", name: "dog" },
  { emoji: "🐱", name: "cat" },
  { emoji: "🍎", name: "apple" },
  { emoji: "🍌", name: "banana" },
  { emoji: "🚗", name: "car" },
  { emoji: "🚂", name: "train" },
  { emoji: "⭐", name: "star" },
  { emoji: "🌙", name: "moon" },
  { emoji: "🌸", name: "flower" },
  { emoji: "🐟", name: "fish" },
  { emoji: "🎈", name: "balloon" },
  { emoji: "⚽", name: "ball" },
];

export const CODE_LENGTH = 4;

/** A code is four indexes into PICTURES. */
export type RoomCode = number[];

export function makeCode(r: () => number = Math.random): RoomCode {
  return Array.from({ length: CODE_LENGTH }, () => Math.floor(r() * PICTURES.length) % PICTURES.length);
}

/** "a" to "l", one letter per picture, for the relay address. */
export const codeToSlug = (code: RoomCode) => code.map((i) => String.fromCharCode(97 + i)).join("");

export function slugToCode(slug: string): RoomCode | null {
  if (!new RegExp(`^[a-l]{${CODE_LENGTH}}$`).test(slug)) return null;
  return [...slug].map((c) => c.charCodeAt(0) - 97);
}

/** "dog, apple, car, star" */
export const spokenCode = (code: RoomCode) => code.map((i) => PICTURES[i].name).join(", ");

export const codeEmoji = (code: RoomCode) => code.map((i) => PICTURES[i].emoji).join("");

/**
 * A friend far away joins by a link instead: its room is ten random letters and digits (about 2^50 of them),
 * too many to guess, where four pictures are only 20,736.
 */
export const INVITE_LENGTH = 10;
/** No l, o, 0 or 1, so a link read out loud can't be mistyped; 32 characters keep each pick unbiased */
const INVITE_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";

export const makeInviteSlug = () => Array.from(crypto.getRandomValues(new Uint8Array(INVITE_LENGTH)), (b) => INVITE_CHARS[b & 31]).join("");

export const isInviteSlug = (slug: string) => new RegExp(`^[a-z0-9]{${INVITE_LENGTH}}$`).test(slug);

/** A room in the relay's address: four pictures or an invite. */
export const validSlug = (slug: string) => slugToCode(slug) !== null || isInviteSlug(slug);
