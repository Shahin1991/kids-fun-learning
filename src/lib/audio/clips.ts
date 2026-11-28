/**
 * Pre-made voice clips (Amazon Polly), one per sentence. Pure helpers, shared with
 * scripts/voice-clips.mjs so the clips it makes match the lines the app speaks. Keep this file free
 * of imports: the script loads it on its own.
 */
import type { VoicePrefs } from "./voice";

export const CLIP_VOICE = "Justin";
/** Speaking rates the clips are made at, as a percentage of the voice's normal speed. */
export const CLIP_RATES = [80, 90] as const;
export type ClipRate = (typeof CLIP_RATES)[number];

export interface ClipManifest {
  voice: string;
  /** sentence → file name (without .mp3) */
  clips: Record<string, string>;
}

/**
 * The sentences of a line as clip look-up keys: emoji removed and spaces tidied. Sentences are kept
 * apart so a line built from fixed parts ("Not quite." + the question) can still use clips.
 */
export function clipSentences(text: string): string[] {
  return text
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}‍️⃣]/gu, " ")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])(?<!\b(?:Mr|Mrs|Ms|Dr|St)\.) /)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
}

/**
 * The clip speed for these settings, or null to use the device voice (the parent picked a device
 * voice or a style the clips don't have). The middle "Slow" setting depends on the age section.
 */
export function clipRate(prefs: VoicePrefs, path: string): ClipRate | null {
  if (prefs.voiceName || prefs.style !== "natural") return null;
  if (prefs.speed === "slower") return 80;
  if (prefs.speed === "normal") return 90;
  return path.startsWith("/toddler") ? 80 : 90;
}

/** The clip URLs for a whole line, or null if any sentence has none (voices are never mixed in a line). */
export function clipUrls(manifest: ClipManifest, text: string, rate: ClipRate): string[] | null {
  const sentences = clipSentences(text);
  if (!sentences.length || !sentences.every((s) => Object.hasOwn(manifest.clips, s))) return null;
  return sentences.map((s) => `/voice/${rate}/${manifest.clips[s]}.mp3`);
}
