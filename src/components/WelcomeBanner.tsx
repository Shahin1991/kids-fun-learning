"use client";

import Link from "next/link";
import { ModuleIcon } from "./ModuleIcon";
import { useEffect, useState } from "react";
import { HOME_SECTION_LABELS, HOME_SECTION_ORDER, MODULES, type HomeSection, type LearningModule } from "@/data/modules";
import type { AgeChoice } from "@/lib/age-pref";
import { audioManager } from "@/lib/audio/AudioManager";
import { getAllProgress } from "@/lib/progress/progress";
import { getAllStars } from "@/lib/rewards/RewardManager";
import { TapBounce } from "./TapBounce";

const SHORT: Record<HomeSection, string> = { toddler: "Ages 2-3", "early-learning": "Ages 4-6", advanced: "Ages 7-8", together: "Together", others: "More" };

export const GROUP_ICONS: Record<HomeSection, string> = { toddler: "🧸", "early-learning": "🎨", advanced: "🚀", together: "👫", others: "🎮" };

/** Friendly top of the home screen: greeting you can hear, star total, quick jumps, and "keep playing". */
export function WelcomeBanner({ hidden, age, ageLabel, onJump, onChangeAge }: { hidden: string[]; age: AgeChoice | null; ageLabel: string; onJump: (g: HomeSection) => void; onChangeAge: () => void }) {
  const [stars, setStars] = useState(0);
  const [recent, setRecent] = useState<LearningModule[]>([]);

  useEffect(() => {
    getAllStars().then((s) => setStars(Object.values(s).reduce((a, b) => a + b, 0))).catch(() => {});
    getAllProgress()
      .then((all) => {
        const last = Object.entries(all)
          .map(([id, recs]) => [id, Math.max(...recs.map((r) => r.completedAt))] as const)
          .sort((a, b) => b[1] - a[1])
          .map(([id]) => MODULES.find((m) => m.id === id))
          .filter((m): m is LearningModule => Boolean(m) && !hidden.includes(m!.id))
          // Only the chosen age's games, so a toddler isn't offered an older sibling's
          .filter((m) => !age || age === "all" || m.ageGroup === age)
          .slice(0, 4);
        setRecent(last);
      })
      .catch(() => {});
  }, [hidden, age]);

  const greet = () => audioManager.speak("Hi! Tap a picture to play. Have fun!");

  return (
    <section className="flex flex-col gap-4" aria-label="Welcome">
      <div className="flex items-center gap-4 rounded-3xl bg-surface p-4 shadow-md">
        <button type="button" onClick={greet} aria-label="Hear the welcome" className="animate-float text-7xl active:scale-90">🦉</button>
        <div className="flex-1">
          <p className="text-3xl font-extrabold">Hi! What shall we play? 👋</p>
          <button type="button" onClick={onChangeAge} className="mt-1 inline-flex min-h-12 items-center gap-1 rounded-full bg-background px-3 text-base font-bold shadow active:scale-95" aria-label="Change age">
            🎂 {ageLabel} <span aria-hidden>✏️</span>
          </button>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-kid-yellow/40 px-4 py-2 text-ink" aria-label={`${stars} stars collected`}>
          <span className="text-4xl">⭐</span>
          <span className="text-2xl font-extrabold">{stars}</span>
        </div>
      </div>
      <nav aria-label="Jump to a group" className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {HOME_SECTION_ORDER.map((g) => (
          <a key={g} href={`#group-${g}`} onClick={(e) => {
              e.preventDefault();
              onJump(g);
            }} aria-label={HOME_SECTION_LABELS[g]} className="flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-2xl bg-surface px-1 text-center text-4xl shadow active:scale-95">
            <span aria-hidden>{GROUP_ICONS[g]}</span>
            <span className="text-xs font-bold leading-tight sm:text-sm">{SHORT[g]}</span>
          </a>
        ))}
      </nav>
      {recent.length > 0 && (
        <div>
          <h2 className="mb-2 text-2xl font-extrabold">▶️ Keep playing</h2>
          <div className="grid grid-cols-4 gap-3">
            {recent.map((m) => (
              <TapBounce key={m.id}>
                <Link href={m.route} className="flex min-h-touch flex-col items-center gap-1 rounded-2xl bg-surface p-2 text-center shadow" style={{ borderBottom: `6px solid var(--color-${m.colorToken})` }}>
                  <ModuleIcon module={m} size={68} />
                  <span className="text-sm font-bold leading-tight">{m.title}</span>
                </Link>
              </TapBounce>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
