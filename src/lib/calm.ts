import { Howler } from "howler";
import { audioManager } from "@/lib/audio/AudioManager";

/** Calm profile at the audio and look level: softer taps, and the playful colours toned down (see globals.css). */
export function applyCalm(on: boolean) {
  audioManager.setCalm(on);
  if (typeof document !== "undefined") document.documentElement.dataset.calm = on ? "true" : "false";
}

/** Overall volume choices for the parent page (0..1). */
export const VOLUME_OPTIONS = [
  { label: "Quiet", value: 0.4 },
  { label: "Medium", value: 0.7 },
  { label: "Full", value: 1 },
] as const;

export function applyMasterVolume(v: number | undefined) {
  Howler.volume(Math.max(0, Math.min(1, v ?? 1)));
}
