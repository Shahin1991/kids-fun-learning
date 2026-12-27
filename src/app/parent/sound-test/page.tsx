"use client";

import { Howl } from "howler";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { HomeButton } from "@/components/HomeButton";
import { PageContainer } from "@/components/PageContainer";
import { audioManager } from "@/lib/audio/AudioManager";
import { SOUND_EVENTS, type SoundEvent } from "@/lib/audio/sound-choices";
import { SAMPLE_RATE } from "@/lib/audio/tone-generator";
import { encodeWavDataUri } from "@/lib/audio/wav-encoder";

type EventId = SoundEvent["id"];
const LETTERS = "ABC";

/** Compare today's sounds with softer ones by ear. Nothing chosen here changes the games. */
export default function SoundTestPage() {
  const [picks, setPicks] = useState<Partial<Record<EventId, number>>>({});
  const [revealed, setRevealed] = useState(false);
  const howls = useRef(new Map<string, Howl>());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    howls.current.forEach((h) => h.stop());
    audioManager.stopSpeech();
  };
  useEffect(() => {
    const made = howls.current;
    const waiting = timers;
    return () => {
      waiting.current.forEach(clearTimeout);
      made.forEach((h) => h.unload());
      made.clear();
    };
  }, []);

  const sound = (id: EventId, choice: number) => {
    const key = `${id}-${choice}`;
    let h = howls.current.get(key);
    if (!h) {
      h = new Howl({ src: [encodeWavDataUri(SOUND_EVENTS.find((e) => e.id === id)!.choices[choice].make(), SAMPLE_RATE)], format: ["wav"] });
      howls.current.set(key, h);
    }
    h.play();
  };
  const play = (id: EventId, choice: number) => {
    audioManager.unlock();
    stop();
    sound(id, choice);
  };
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  /** The picks as a child would hear them: some taps, a miss, right answers, praise and a star. */
  const playGame = () => {
    audioManager.unlock();
    stop();
    const mine = (id: EventId) => () => sound(id, picks[id] ?? 0);
    later(0, mine("tap"));
    later(500, mine("again"));
    later(1700, mine("tap"));
    later(2100, mine("correct"));
    later(3300, mine("tap"));
    later(3700, mine("correct"));
    later(4900, mine("star"));
    later(6400, () => audioManager.speak("Great job!"));
  };
  const playMany = (id: EventId) => {
    audioManager.unlock();
    stop();
    for (let i = 0; i < 10; i++) later(i * 900, () => sound(id, picks[id] ?? 0));
  };

  return (
    <PageContainer>
      <HomeButton />
      <h1 className="mt-2 text-3xl font-bold">Compare sounds</h1>
      <p className="mt-2 text-lg">Tap A, B and C to listen, then pick your favourite for each. One of them is today&apos;s sound. All are equally loud, and picking does not change the games.</p>
      <div className="mt-4 grid gap-4">
        {SOUND_EVENTS.map((event) => (
          <Card key={event.id}>
            <h2 className="mb-3 text-2xl font-bold">{event.title}</h2>
            <div className="grid grid-cols-3 gap-3">
              {event.choices.map((c, i) => {
                const picked = picks[event.id] === i;
                return (
                  <div key={c.name} className="flex flex-col gap-2 text-center">
                    <button type="button" aria-label={`Play ${event.title} ${LETTERS[i]}`} className="min-h-20 rounded-3xl bg-kid-blue text-4xl font-bold text-white shadow-md active:scale-95" onClick={() => play(event.id, i)}>
                      {LETTERS[i]}
                    </button>
                    <button type="button" aria-pressed={picked} aria-label={`Pick ${event.title} ${LETTERS[i]}`} className={`min-h-touch rounded-2xl text-lg font-bold ${picked ? "bg-kid-green text-ink" : "bg-ink/10 text-foreground"}`} onClick={() => setPicks((p) => ({ ...p, [event.id]: i }))}>
                      {picked ? "✓ Picked" : "Pick"}
                    </button>
                    {revealed && <span className="text-sm">{c.name}</span>}
                  </div>
                );
              })}
            </div>
            <Button variant="ghost" className="mt-3 text-lg!" onClick={() => playMany(event.id)}>
              🔁 Hear it 10 times
            </Button>
          </Card>
        ))}
        <Card>
          <h2 className="mb-2 text-2xl font-bold">Your picks</h2>
          <p role="status" className="mb-3 text-lg">{SOUND_EVENTS.map((e) => `${e.title}: ${picks[e.id] === undefined ? "none yet" : LETTERS[picks[e.id]!]}`).join(", ")}</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={playGame}>▶️ Hear them in a game</Button>
            <Button variant="secondary" onClick={() => setRevealed(true)}>Show the names</Button>
          </div>
          <p className="mt-2 text-sm">Anything you have not picked yet plays as A.</p>
        </Card>
      </div>
    </PageContainer>
  );
}
