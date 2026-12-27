import { describe, expect, it } from "vitest";
import { ANIMALS } from "@/data/animals";
import { COLORS } from "@/data/colors";
import { EMOTIONS } from "@/data/emotions";
import clipManifest from "./clip-manifest.json";
import { clipRate, clipSentences, clipUrls } from "./clips";
import { DEFAULT_VOICE } from "./voice";

describe("clip sentences", () => {
  it("splits a line into sentences and drops emoji", () => {
    expect(clipSentences("You won!  Hooray! 🎉 ✨")).toEqual(["You won!", "Hooray!"]);
  });

  it("keeps titles like Mr. with their name", () => {
    expect(clipSentences("Say hello to Mr. Fox.")).toEqual(["Say hello to Mr. Fox."]);
  });

  it("keeps digits", () => {
    expect(clipSentences("7")).toEqual(["7"]);
  });
});

describe("clip choice", () => {
  it("picks the rate from the speed setting, and by age section on the middle one", () => {
    expect(clipRate(DEFAULT_VOICE, "/toddler/animals")).toBe(80);
    expect(clipRate(DEFAULT_VOICE, "/early-learning/books")).toBe(80);
    expect(clipRate(DEFAULT_VOICE, "/early-learning/counting")).toBe(90);
    expect(clipRate(DEFAULT_VOICE, "/advanced/clock")).toBe(90);
    expect(clipRate({ ...DEFAULT_VOICE, speed: "normal" }, "/early-learning/books")).toBe(90);
    expect(clipRate({ ...DEFAULT_VOICE, speed: "slower" }, "/advanced/clock")).toBe(80);
    expect(clipRate({ ...DEFAULT_VOICE, speed: "normal" }, "/toddler/animals")).toBe(90);
  });

  it("leaves other styles and picked voices to the device", () => {
    expect(clipRate({ ...DEFAULT_VOICE, style: "squeaky" }, "/")).toBeNull();
    expect(clipRate({ ...DEFAULT_VOICE, voiceName: "Samantha" }, "/")).toBeNull();
  });

  it("finds a name said as a sentence in the clip listed without its full stop", () => {
    const manifest = { voice: "Justin", clips: { Dog: "dog", "Woof woof!": "woof" } };
    expect(clipUrls(manifest, "Dog. Woof woof!", 80)).toEqual(["/voice/80/dog.mp3", "/voice/80/woof.mp3"]);
  });

  it("has a clip for every animal, colour and feeling line", () => {
    const missing = [...ANIMALS, ...COLORS, ...EMOTIONS].map((i) => `${i.label}. ${i.phrase}`).filter((line) => !clipUrls(clipManifest, line, 80));
    expect(missing).toEqual([]);
  });

  it("returns nothing for a line with no clip, including names of object properties", () => {
    expect(clipUrls({ voice: "Justin", clips: {} }, "constructor", 80)).toBeNull();
    expect(clipUrls({ voice: "Justin", clips: {} }, "🎉", 80)).toBeNull();
  });
});
