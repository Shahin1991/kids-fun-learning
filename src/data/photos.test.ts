import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ALPHABET } from "./alphabet";
import { ANIMALS } from "./animals";
import { getBook } from "./books";

describe("book photos", () => {
  const credits = readFileSync("public/art/ATTRIBUTION.md", "utf8");
  const pages = [...getBook("abc")!.pages, ...getBook("animals")!.pages].filter((p) => p.id !== "end");

  it("covers every letter and animal", () => expect(pages).toHaveLength(ALPHABET.length + ANIMALS.length));

  it.each(pages.map((p) => [p.caption, p.photo] as const))("%s is a cut-out with a credit, and any call exists", async (_, photo) => {
    expect(existsSync(`public${photo?.src}`)).toBe(true);
    expect(credits).toContain(`| ${photo!.src.replace(/^.*\/|\.\w+$/g, "")} |`);
    if (photo!.call) expect(existsSync(`public${photo!.call}`)).toBe(true);
    // The page's plain colour shows around the object, so a good part of the picture must be see-through
    const { data, info } = await sharp(`public${photo!.src}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 10) clear++;
    expect(clear / (info.width * info.height)).toBeGreaterThan(0.1);
  });
});
