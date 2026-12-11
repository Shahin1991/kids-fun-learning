"use client";

import { useEffect, useState } from "react";
import { useAudio } from "./AudioProvider";
import { useSetMotionOverride } from "./ReducedMotionProvider";
import { audioManager } from "@/lib/audio/AudioManager";
import { getSettings, updateSettings } from "@/lib/storage/settings";

/** One tap for a quieter app: no animation and no background music (WCAG 2.2.2 pause, stop, hide). A second tap restores the device's own motion setting. */
export function CalmToggle() {
  const { musicEnabled, toggleMusic } = useAudio();
  const setMotionOverride = useSetMotionOverride();
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    getSettings().then((s) => setCalm(s.calm ?? false)).catch(() => {});
  }, []);

  const toggle = async () => {
    const next = !calm;
    setCalm(next);
    audioManager.setCalm(next);
    setMotionOverride(next ? true : null);
    if (next && musicEnabled) toggleMusic();
    try {
      await updateSettings({ calm: next, reducedMotion: next ? true : null });
    } catch {
      // Private browsing can block saving; the change still applies for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={calm ? "Turn calm mode off" : "Turn calm mode on"}
      aria-pressed={calm}
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-3xl shadow-md active:scale-95 sm:h-20 sm:w-20 sm:text-4xl ${calm ? "bg-kid-green" : "bg-surface"}`}
    >
      🌿
    </button>
  );
}
