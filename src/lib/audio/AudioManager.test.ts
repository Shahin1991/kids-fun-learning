import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** A stand-in speech engine: voices in `silent` never start, like an iOS voice that was never downloaded. */
class FakeUtterance {
  voice: { name: string } | null = null;
  lang = "";
  rate = 1;
  pitch = 1;
  volume = 1;
  onstart: (() => void) | null = null;
  onend: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(public text: string) {}
}

vi.mock("./clip-manifest.json", () => ({ default: { voice: "Justin", clips: { "Tap the apple.": "apple", "Good job!": "good" } } }));

/** A stand-in for Howler: records the clips played; URLs in `broken` fail to load. */
const howls = vi.hoisted(() => ({ played: [] as string[], broken: false }));
vi.mock("howler", () => ({
  Howler: {},
  Howl: class {
    private handlers: Record<string, () => void> = {};
    constructor(private opts: { src: string[] }) {}
    once(e: string, fn: () => void) {
      this.handlers[e] = fn;
    }
    off(e: string) {
      delete this.handlers[e];
    }
    play() {
      howls.played.push(this.opts.src[0]);
      if (howls.broken) return void setTimeout(() => this.handlers.loaderror?.(), 10);
      setTimeout(() => this.handlers.play?.(), 10);
      setTimeout(() => this.handlers.end?.(), 600);
    }
    stop() {
      this.handlers = {};
    }
    unload() {}
  },
}));

const EN_VOICES = [
  { name: "Ava (Premium)", lang: "en-US" },
  { name: "Samantha", lang: "en-US" },
];

function fakeSynth(silent: string[], voices = EN_VOICES) {
  const spoken: { text: string; voice: string | null }[] = [];
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => voices,
    resume() {},
    cancel() {},
    addEventListener() {},
    speak(u: FakeUtterance) {
      if (!u.text.trim()) return;
      spoken.push({ text: u.text, voice: u.voice?.name ?? null });
      if (u.voice && silent.includes(u.voice.name)) return;
      setTimeout(() => u.onstart?.(), 10);
      setTimeout(() => u.onend?.({}), 600);
    },
  };
  return { synth, spoken };
}

async function setup(silent: string[], voices = EN_VOICES, pathname = "/") {
  const { synth, spoken } = fakeSynth(silent, voices);
  vi.stubGlobal("window", { speechSynthesis: synth, location: { pathname } });
  vi.stubGlobal("document", { visibilityState: "visible" });
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  vi.resetModules();
  const { audioManager } = await import("./AudioManager");
  return { audioManager, spoken };
}

describe("speech voice fallback", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("uses the best voice when it works", async () => {
    const { audioManager, spoken } = await setup([]);
    audioManager.speak("Pop the balloons!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toEqual([{ text: "Pop the balloons!", voice: "Ava (Premium)" }]);
  });

  it("repeats the line with the device voice when the chosen voice stays silent, then skips it", async () => {
    const { audioManager, spoken } = await setup(["Ava (Premium)"]);
    audioManager.speak("Pop the balloons!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toEqual([
      { text: "Pop the balloons!", voice: "Ava (Premium)" },
      { text: "Pop the balloons!", voice: null },
    ]);
    audioManager.speak("Well done!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken.at(-1)).toEqual({ text: "Well done!", voice: "Samantha" });
  });

  it("does not repeat a line that was stopped on purpose", async () => {
    const { audioManager, spoken } = await setup(["Ava (Premium)"]);
    audioManager.speak("Pop the balloons!");
    await vi.advanceTimersByTimeAsync(500);
    audioManager.stopSpeech();
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toHaveLength(1);
  });

  it("speaks another language with its own voice, else the English spelling", async () => {
    const withHindi = await setup([], [...EN_VOICES, { name: "Lekha", lang: "hi-IN" }]);
    withHindi.audioManager.speakIn("hi", "क से कबूतर", "ka say kabootar");
    await vi.advanceTimersByTimeAsync(5000);
    expect(withHindi.spoken).toEqual([{ text: "क से कबूतर", voice: "Lekha" }]);
    vi.unstubAllGlobals();

    const noHindi = await setup([]);
    noHindi.audioManager.speakIn("hi", "क से कबूतर", "ka say kabootar");
    await vi.advanceTimersByTimeAsync(5000);
    expect(noHindi.spoken).toEqual([{ text: "ka say kabootar", voice: "Ava (Premium)" }]);
  });

  it("falls back to the English spelling when the language's voice stays silent", async () => {
    const { audioManager, spoken } = await setup(["Lekha"], [...EN_VOICES, { name: "Lekha", lang: "hi-IN" }]);
    audioManager.speakIn("hi", "क से कबूतर", "ka say kabootar");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toEqual([
      { text: "क से कबूतर", voice: "Lekha" },
      { text: "ka say kabootar", voice: "Ava (Premium)" },
    ]);
    expect(audioManager.hasVoiceFor("hi")).toBe(false);
  });
});

describe("voice clips", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    howls.played.length = 0;
    howls.broken = false;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("plays each sentence's clip instead of the device voice, slower for toddlers", async () => {
    const { audioManager, spoken } = await setup([], EN_VOICES, "/toddler/colors");
    audioManager.speak("🍎 Tap the apple. Good job!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual(["/voice/80/apple.mp3", "/voice/80/good.mp3"]);
    expect(spoken).toEqual([]);
  });

  it("uses the device voice for the whole line when any sentence has no clip", async () => {
    const { audioManager, spoken } = await setup([]);
    audioManager.speak("Good job! Ava.");
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual([]);
    expect(spoken).toHaveLength(1);
  });

  it("uses the device voice when the parent picked one", async () => {
    const { audioManager, spoken } = await setup([]);
    audioManager.setVoicePrefs({ speed: "slow", style: "natural", voiceName: "Samantha" });
    audioManager.speak("Good job!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual([]);
    expect(spoken).toEqual([{ text: "Good job!", voice: "Samantha" }]);
  });

  it("falls back to the device voice when a clip can't load", async () => {
    howls.broken = true;
    const { audioManager, spoken } = await setup([]);
    audioManager.speak("Good job!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toEqual([{ text: "Good job!", voice: "Ava (Premium)" }]);
  });

  it("plays an animal's recording, then the line", async () => {
    const { audioManager } = await setup([]);
    audioManager.playAnimal("/sounds/dog.m4a", "Good job!");
    expect(howls.played).toEqual(["/sounds/dog.m4a"]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual(["/sounds/dog.m4a", "/voice/90/good.mp3"]);
  });

  it("goes straight to the line when the recording can't load", async () => {
    howls.broken = true;
    const { audioManager, spoken } = await setup([]);
    audioManager.playAnimal("/sounds/dog.m4a", "Ava.");
    await vi.advanceTimersByTimeAsync(5000);
    expect(spoken).toEqual([{ text: "Ava.", voice: "Ava (Premium)" }]);
  });

  it("skips the recording when sounds are off", async () => {
    const { audioManager } = await setup([]);
    audioManager.configure(false, false);
    audioManager.playAnimal("/sounds/dog.m4a", "Good job!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual(["/voice/90/good.mp3"]);
  });

  it("drops the line of an animal that was interrupted by another", async () => {
    const { audioManager } = await setup([]);
    audioManager.playAnimal("/sounds/dog.m4a", "Tap the apple.");
    await vi.advanceTimersByTimeAsync(300);
    audioManager.playAnimal("/sounds/cat.m4a", "Good job!");
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual(["/sounds/dog.m4a", "/sounds/cat.m4a", "/voice/90/good.mp3"]);
  });

  it("stops the rest of a line", async () => {
    const { audioManager, spoken } = await setup([]);
    audioManager.speak("Tap the apple. Good job!");
    await vi.advanceTimersByTimeAsync(300);
    audioManager.stopSpeech();
    await vi.advanceTimersByTimeAsync(5000);
    expect(howls.played).toEqual(["/voice/90/apple.mp3"]);
    expect(spoken).toEqual([]);
  });
});
