import { Howl, Howler } from "howler";
import clipManifest from "./clip-manifest.json";
import { clipRate, clipSentences, clipUrls, type ClipManifest } from "./clips";
import { tones, type SfxName } from "./tone-generator";
import { chooseVoice, DEFAULT_VOICE, rankVoices, speechChunks, voicesForLang, VOICE_PITCH, VOICE_RATE, type VoicePrefs } from "./voice";

type SoundName = "success" | "failure" | "reward";

const CLIPS: ClipManifest = clipManifest;
/** Pause between two sentence clips */
const CLIP_GAP_MS = 220;
/** A clip that hasn't started by now isn't going to (slow or no network): use the device voice */
const CLIP_WAIT_MS = 4000;

class AudioManager {
  private sounds = new Map<string, Howl>();
  private music: Howl | null = null;
  /** Sound effects; the header 🔊 button. */
  private soundEnabled = true;
  /** The spoken voice is a non-reader's only instructions, so only the parent dashboard turns it off. */
  private voiceEnabled = true;
  private musicEnabled = false;

  private get(key: string, src: () => string, opts: { loop?: boolean; volume?: number } = {}): Howl {
    let h = this.sounds.get(key);
    if (!h) {
      h = new Howl({ src: [src()], format: ["wav"], ...opts });
      this.sounds.set(key, h);
    }
    return h;
  }

  configure(soundEnabled: boolean, musicEnabled: boolean) {
    this.soundEnabled = soundEnabled;
    this.setMusic(musicEnabled);
  }

  setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) this.stopSpeech();
  }

  private voice: SpeechSynthesisVoice | null = null;
  private voicePrefs: VoicePrefs = DEFAULT_VOICE;
  private speechUnlocked = false;
  private speakTimer: ReturnType<typeof setTimeout> | null = null;
  /** Chrome can garbage-collect an utterance before it finishes, which silences it; keep references. */
  private current: SpeechSynthesisUtterance[] = [];
  /**
   * Voices that stayed silent here. iOS lists Premium/Enhanced voices that were never downloaded,
   * and speaking with one plays nothing and reports no error, so each line is checked as it starts.
   */
  private silentVoices = new Set<string>();
  private speechWatch: ReturnType<typeof setTimeout> | null = null;
  /** Bumped by every new line and every stop, so handlers from an older line do nothing. */
  private speechGen = 0;
  private voiceClips = new Map<string, Howl>();
  private clip: Howl | null = null;
  private clipPlaying = false;
  private lastTapAt = 0;
  /** Calm profile: quieter taps, one at a time, no haptic tick. Set from the saved calm setting. */
  private calm = false;
  setCalm(on: boolean) {
    this.calm = on;
  }
  private clipTimer: ReturnType<typeof setTimeout> | null = null;

  /** Speed, style and device voice from the parent dashboard. */
  setVoicePrefs(prefs: VoicePrefs) {
    this.voicePrefs = prefs;
    this.voice = null;
  }

  /** English voices on this device, best first (empty until the browser has loaded them). */
  listVoices(): SpeechSynthesisVoice[] {
    if (typeof window === "undefined" || !window.speechSynthesis) return [];
    return rankVoices(window.speechSynthesis.getVoices());
  }

  /**
   * Browsers block audio and speech until a completed tap, click or key press.
   * Called from every such event: resumes the audio context and primes speech with a silent utterance.
   */
  unlock() {
    const ctx = Howler.ctx;
    if (ctx && ctx.state === "suspended") void ctx.resume();
    this.prewarm();
    const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
    if (synth && !this.speechUnlocked) {
      this.speechUnlocked = true;
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      synth.speak(u);
      synth.addEventListener?.("voiceschanged", () => (this.voice = null));
    }
  }

  private pickVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
    if (this.voice) return this.voice;
    this.voice = chooseVoice(synth.getVoices(), this.voicePrefs.voiceName, this.silentVoices);
    return this.voice;
  }

  play(name: SoundName) {
    if (!this.soundEnabled) return;
    const src = name === "success" ? tones.success : name === "failure" ? tones.gentle : tones.reward;
    this.get(name, src).play();
  }

  /** step 0-9 maps to a pentatonic pitch, so progress is audible. */
  playNote(step: number, kind: "tap" | "warm" | "bright" = "tap") {
    if (!this.soundEnabled) return;
    // Drop taps closer than 40 ms so rapid mashing doesn't stack into a buzz.
    const now = Date.now();
    if (now - this.lastTapAt < (this.calm ? 150 : 40)) return;
    this.lastTapAt = now;
    // Two timbres and a little random detune keep repeated taps from sounding identical.
    // "warm" and "bright" pin a timbre so different actions (landing vs. scoring) sound different.
    const v = kind === "warm" ? 0 : kind === "bright" ? 1 : Math.floor(Math.random() * 2);
    const h = this.get(`note-${step}-${v}`, () => tones.tap(step, v), { volume: 0.7 });
    h.rate(0.97 + Math.random() * 0.06);
    h.volume(this.calm ? 0.35 : 0.7);
    h.play();
    if (!this.calm) this.buzz(8);
  }

  /** A tiny haptic tick where the browser supports it (Android Chrome; not iOS Safari). Follows the sound setting. */
  private buzz(ms: number) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(ms);
  }

  /** Builds the ten tap notes ahead of time so the first tap isn't delayed by sample generation. */
  private prewarmed = false;
  private prewarm() {
    if (this.prewarmed) return;
    this.prewarmed = true;
    for (let step = 0; step < 10; step++) for (let v = 0; v < 2; v++) this.get(`note-${step}-${v}`, () => tones.tap(step, v), { volume: 0.7 });
  }

  /** A xylophone bar at any pitch (Hz), for the music games. */
  playBell(freq: number) {
    if (!this.soundEnabled) return;
    this.get(`bell-${freq.toFixed(1)}`, () => tones.bell(freq)).play();
  }

  /** Balloon pop; three pitch variants plus a little random rate keep it from sounding repetitive. */
  playPop(variant = 0) {
    if (!this.soundEnabled) return;
    const v = Math.abs(Math.floor(variant)) % 3;
    const h = this.get(`pop-${v}`, () => tones.pop(v));
    h.rate(0.92 + Math.random() * 0.2);
    h.play();
  }

  /** A page turning. Three recordings-in-code plus a little random speed keep repeated turns from sounding identical. */
  playPaper(forward = true) {
    if (!this.soundEnabled) return;
    const v = Math.floor(Math.random() * 3);
    const h = this.get(`paper-${v}`, () => tones.page(v), { volume: 0.8 });
    h.rate((forward ? 1 : 0.88) * (0.94 + Math.random() * 0.14));
    h.play();
  }

  /** Sports sound effect at a volume (0..1) so soft taps stay soft. */
  playSfx(name: SfxName, volume = 1) {
    if (!this.soundEnabled) return;
    const h = this.get(`sfx-${name}`, () => tones.sfx(name));
    const id = h.play();
    h.volume(Math.max(0.05, Math.min(1, volume)), id);
    h.rate(0.94 + Math.random() * 0.12, id);
  }

  setMusic(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.music ??= new Howl({ src: [tones.music()], format: ["wav"], loop: true, volume: 0.3 });
      if (!this.music.playing()) this.music.play();
    } else {
      this.music?.pause();
    }
  }

  /** App sent to the background: stop talking and pause the music without changing the saved setting. */
  suspend() {
    this.stopSpeech();
    this.music?.pause();
  }

  /** Back in the foreground: music carries on if it was switched on. */
  resume() {
    if (this.musicEnabled && this.music && !this.music.playing()) this.music.play();
  }

  /** Stops any speech, e.g. when leaving a page or while the play timer's "Time is up" screen shows. */
  stopSpeech() {
    this.speechGen++;
    this.stopClip();
    if (this.speakTimer) clearTimeout(this.speakTimer);
    if (this.speechWatch) clearTimeout(this.speechWatch);
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }

  /** `prefs` overrides the saved voice settings (the dashboard's "Test voice" button). */
  speak(text: string, prefs?: VoicePrefs) {
    if (!this.voiceEnabled || typeof window === "undefined") return;
    const p = prefs ?? this.voicePrefs;
    const rate = clipRate(p, window.location?.pathname ?? "");
    const urls = rate && clipUrls(CLIPS, text, rate);
    if (urls) return this.playClips(urls, text, p);
    if (rate && process.env.NODE_ENV === "development") console.debug("[voice] no clip for:", text);
    const synth = window.speechSynthesis;
    if (!synth) return;
    const voice = prefs ? chooseVoice(synth.getVoices(), prefs.voiceName, this.silentVoices) : this.pickVoice(synth);
    this.say(synth, text, p, voice, () => this.speakWithDefaultVoice(text, p));
  }

  /**
   * Speaks once the current line has finished, so an extra (a badge) never cuts off a game's line.
   * Waits at most `maxWaitMs`, then speaks anyway.
   */
  speakWhenQuiet(text: string, maxWaitMs = 8000) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const until = Date.now() + maxWaitMs;
    const check = () => {
      if (this.clipPlaying || synth.speaking || synth.pending) {
        if (Date.now() < until) return void setTimeout(check, 300);
      }
      this.speak(text);
    };
    // Lets a line started on the same turn (the game's "Well done!") get going first
    setTimeout(check, 400);
  }

  /** True when the device has a voice for this language ("hi", "ar"). */
  hasVoiceFor(lang: string): boolean {
    if (typeof window === "undefined" || !window.speechSynthesis) return false;
    return voicesForLang(window.speechSynthesis.getVoices(), lang, this.silentVoices).length > 0;
  }

  /**
   * Speaks `text` in another language ("hi", "ar") with a voice for it, or `fallback` (the same sounds
   * spelled for the English voice) when the device has none or that voice stays silent.
   */
  speakIn(lang: string, text: string, fallback: string) {
    if (!this.voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const voice = voicesForLang(synth.getVoices(), lang, this.silentVoices)[0];
    if (!voice) return this.speak(fallback);
    this.say(synth, text, this.voicePrefs, voice, () => this.speak(fallback));
  }

  /** Plays a line's sentence clips in turn; whatever can't be played is spoken by the device voice. */
  private playClips(urls: string[], text: string, p: VoicePrefs) {
    this.stopSpeech();
    const gen = this.speechGen;
    const sentences = clipSentences(text);
    this.clipPlaying = true;
    const play = (i: number) => {
      const next = () => {
        if (i + 1 < urls.length) this.clipTimer = setTimeout(() => play(i + 1), CLIP_GAP_MS);
        else this.clipPlaying = false;
      };
      this.playClip(urls[i], gen, next, () => {
        const synth = window.speechSynthesis;
        if (synth) this.say(synth, sentences.slice(i).join(" "), p, this.pickVoice(synth), () => this.speakWithDefaultVoice(text, p));
      });
    };
    play(0);
  }

  /** Plays one audio file; `failed` runs if it can't load or play. Neither runs once a newer line or a stop has taken over. */
  private playClip(url: string, gen: number, done: () => void, failed: () => void) {
    if (gen !== this.speechGen) return;
    let h = this.voiceClips.get(url);
    if (!h) {
      h = new Howl({ src: [url] });
      this.voiceClips.set(url, h);
    }
    const clip = h;
    // Drop handlers left from an earlier time this clip was played
    for (const e of ["play", "end", "loaderror", "playerror"]) clip.off(e);
    const fail = () => {
      if (gen !== this.speechGen) return;
      this.stopClip();
      this.voiceClips.delete(url);
      clip.unload();
      failed();
    };
    clip.once("play", () => {
      if (gen === this.speechGen && this.clipTimer) clearTimeout(this.clipTimer);
    });
    clip.once("end", () => {
      if (gen === this.speechGen) done();
    });
    clip.once("loaderror", fail);
    clip.once("playerror", fail);
    this.clip = clip;
    this.clipTimer = setTimeout(fail, CLIP_WAIT_MS);
    clip.play();
  }

  private stopClip() {
    if (this.clipTimer) clearTimeout(this.clipTimer);
    this.clip?.stop();
    this.clip = null;
    this.clipPlaying = false;
  }

  private say(synth: SpeechSynthesis, text: string, p: VoicePrefs, voice: SpeechSynthesisVoice | null, retry: () => void) {
    this.stopClip();
    const gen = ++this.speechGen;
    if (this.speechWatch) clearTimeout(this.speechWatch);
    const utterances = this.utterances(text, p, voice);
    if (!utterances.length) return;
    if (voice) this.watchVoice(utterances[0], voice, gen, retry);
    if (this.speakTimer) clearTimeout(this.speakTimer);
    const busy = synth.speaking || synth.pending;
    synth.resume();
    const go = () => utterances.forEach((u) => synth.speak(u));
    if (busy) {
      // A new line interrupts the old one; Chrome drops an utterance spoken in the same tick as cancel().
      synth.cancel();
      this.speakTimer = setTimeout(go, 70);
    } else {
      go();
    }
  }

  /**
   * If the chosen voice never starts, errors, or "finishes" instantly, it is not really available:
   * skip it from now on and say the line again another way (`retry`).
   */
  private watchVoice(u: SpeechSynthesisUtterance, voice: SpeechSynthesisVoice, gen: number, retry: () => void) {
    let startedAt = 0;
    let done = false;
    const fail = () => {
      if (done || gen !== this.speechGen) return;
      done = true;
      this.silentVoices.add(voice.name);
      this.voice = null;
      this.stopSpeech();
      this.speakTimer = setTimeout(retry, 70);
    };
    const settle = () => {
      done = true;
      if (this.speechWatch) clearTimeout(this.speechWatch);
    };
    const onEnd = u.onend;
    const onError = u.onerror;
    u.onstart = () => {
      startedAt = performance.now();
      if (this.speechWatch) clearTimeout(this.speechWatch);
    };
    u.onend = (e) => {
      onEnd?.call(u, e);
      if (startedAt && performance.now() - startedAt < 120 && u.text.length > 1) fail();
      else settle();
    };
    u.onerror = (e) => {
      onError?.call(u, e);
      if (e.error === "interrupted" || e.error === "canceled") settle();
      else fail();
    };
    // Counted from now, which includes the short wait after cancelling an older line
    this.speechWatch = setTimeout(() => {
      if (!startedAt && !done && document.visibilityState === "visible") fail();
    }, 3000);
  }

  /** The line again without choosing a voice: the device's own default is always installed. */
  private speakWithDefaultVoice(text: string, p: VoicePrefs) {
    const synth = window.speechSynthesis;
    synth.resume();
    this.utterances(text, p, null).forEach((u) => synth.speak(u));
  }

  /** One utterance per sentence: the engine pauses between them, so children can keep up. */
  private utterances(text: string, p: VoicePrefs, voice: SpeechSynthesisVoice | null): SpeechSynthesisUtterance[] {
    const utterances = speechChunks(text).map((chunk) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = voice?.lang ?? "en-US";
      u.rate = VOICE_RATE[p.speed];
      u.pitch = VOICE_PITCH[p.style];
      u.volume = 1;
      if (voice) u.voice = voice;
      u.onend = u.onerror = () => {
        this.current = this.current.filter((x) => x !== u);
      };
      return u;
    });
    this.current = utterances;
    return utterances;
  }

  /** An animal's recorded call, then the line about it. Without the recording (or with sounds off) just the line. */
  playAnimal(url: string | undefined, line: string) {
    if (!url || !this.soundEnabled || typeof window === "undefined") return this.speak(line);
    this.stopSpeech();
    this.clipPlaying = true;
    const speak = () => this.speak(line);
    this.playClip(url, this.speechGen, speak, speak);
  }

  get isMusicOn() {
    return this.musicEnabled;
  }
}

export const audioManager = new AudioManager();
