"use client";

import { Howl } from "howler";
import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { HomeButton } from "@/components/HomeButton";
import { PageContainer } from "@/components/PageContainer";
import { audioManager } from "@/lib/audio/AudioManager";
import { pentatonic, renderNotes, renderTap } from "@/lib/audio/tone-generator";

// Blind A/B/C listening test for the tap sound (research note P2). Labels are shuffled once per visit,
// so neither the child nor the adult knows which is which until "Reveal".
const CANDIDATES = [
  { id: "old", name: "Old: flat triangle", make: (step: number) => renderNotes([{ freq: pentatonic(step), duration: 0.18 }], "triangle") },
  { id: "warm", name: "New: warm", make: (step: number) => renderTap(pentatonic(step), 0) },
  { id: "bright", name: "New: bright", make: (step: number) => renderTap(pentatonic(step), 1) },
];

export default function SoundTestPage() {
  const [order] = useState(() => [...CANDIDATES].sort(() => Math.random() - 0.5));
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);
  const howls = useRef(new Map<string, Howl>());

  const play = (id: string, make: (s: number) => string, at: number) => {
    audioManager.unlock();
    const step = Math.floor(at) % 10; // varies note by note without calling Math.random in render code
    const key = `${id}-${step}`;
    let h = howls.current.get(key);
    if (!h) {
      h = new Howl({ src: [make(step)], format: ["wav"], volume: id === "old" ? 1 : 0.7 });
      howls.current.set(key, h);
    }
    h.play();
  };

  return (
    <PageContainer>
      <HomeButton />
      <h1 className="text-2xl font-bold">Tap sound listening test</h1>
      <p>Let the child tap each button a few times. Press “Liked it” on the one they react to most (smiles, repeated tapping).</p>
      <div className="mt-4 grid gap-3">
        {order.map((c, i) => (
          <Card key={c.id}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="min-h-24 min-w-24 rounded-3xl bg-sky-300 text-3xl font-bold active:scale-95"
                onPointerDown={(e) => play(c.id, c.make, e.timeStamp)}
              >
                {"ABC"[i]}
              </button>
              <Button variant="secondary" onClick={() => setVotes((v) => ({ ...v, [c.id]: (v[c.id] ?? 0) + 1 }))}>
                Liked it
              </Button>
              {revealed && (
                <span>
                  {c.name}: {votes[c.id] ?? 0}
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Button className="mt-4" onClick={() => setRevealed(true)}>
        Reveal
      </Button>
    </PageContainer>
  );
}
