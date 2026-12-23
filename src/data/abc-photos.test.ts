import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ABC_PHOTOS } from "./abc-photos";
import { ALPHABET } from "./alphabet";

describe("ABC Book photos", () => {
  const credits = readFileSync("public/art/ATTRIBUTION.md", "utf8");
  it.each(ALPHABET.map((a) => [a.letter]))("%s has a photo file with a credit, and any call exists", (letter) => {
    const photo = ABC_PHOTOS[letter];
    expect(existsSync(`public${photo.src}`)).toBe(true);
    expect(credits).toContain(`| ${photo.src.replace(/^.*\/|\.webp$/g, "")} |`);
    if (photo.call) expect(existsSync(`public${photo.call}`)).toBe(true);
  });
});
