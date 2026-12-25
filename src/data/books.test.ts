import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import clipManifest from "@/lib/audio/clip-manifest.json";
import { CLIP_RATES, clipUrls } from "@/lib/audio/clips";
import { BOOKS } from "./books";

/** A line whose words differ from its clip, even by one "!", is silently read by the device voice instead. */
describe("books are read in the app's own voice", () => {
  it.each(BOOKS.map((b) => [b.title, b] as const))("%s: every page has its clips", (_, book) => {
    const missing = book.pages.flatMap((p) =>
      CLIP_RATES.filter((rate) => !clipUrls(clipManifest, p.say, rate)?.every((url) => existsSync(`public${url}`))).map((rate) => `${rate}% ${p.say}`),
    );
    expect(missing).toEqual([]);
  });
});
