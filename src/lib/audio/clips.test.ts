import { describe, expect, it } from "vitest";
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
    expect(clipRate(DEFAULT_VOICE, "/advanced/clock")).toBe(90);
    expect(clipRate({ ...DEFAULT_VOICE, speed: "slower" }, "/advanced/clock")).toBe(80);
    expect(clipRate({ ...DEFAULT_VOICE, speed: "normal" }, "/toddler/animals")).toBe(90);
  });

  it("leaves other styles and picked voices to the device", () => {
    expect(clipRate({ ...DEFAULT_VOICE, style: "squeaky" }, "/")).toBeNull();
    expect(clipRate({ ...DEFAULT_VOICE, voiceName: "Samantha" }, "/")).toBeNull();
  });

  it("returns nothing for a line with no clip, including names of object properties", () => {
    expect(clipUrls({ voice: "Justin", clips: {} }, "constructor", 80)).toBeNull();
    expect(clipUrls({ voice: "Justin", clips: {} }, "🎉", 80)).toBeNull();
  });
});
