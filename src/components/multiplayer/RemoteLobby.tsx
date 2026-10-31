"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import { audioManager } from "@/lib/audio/AudioManager";
import { CODE_LENGTH, PICTURES, spokenCode, type RoomCode } from "@/lib/multiplayer/room-code";
import type { RemoteError, RemoteInfo } from "./useRemoteGame";

const ERRORS: Record<RemoteError, string> = {
  full: "That game already has two players.",
  nohost: "No game with those pictures. Check them with your friend!",
  taken: "No game with those pictures. Check them with your friend!",
  unreachable: "We can't reach the internet. Play with Robo, or with a friend on this device.",
  gone: "That game has finished. Ask your friend to send a new link!",
  off: "Ask a grown-up to turn on Play with another device in the parent corner.",
};

/** Errors a fresh try won't fix */
const FINAL: RemoteError[] = ["unreachable", "off"];

type Sent = "shared" | "copied" | "failed" | null;

/** Hands the invite to the phone's share sheet (messages, email…), or copies it where there is none. */
async function sendLink(url: string): Promise<Sent> {
  const data = { title: "Play with me!", text: "Let's play together! Open this to join my game:", url };
  if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (e) {
      // Closing the share sheet is a choice, not a failure
      if ((e as Error).name === "AbortError") return null;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

const SENT: Record<Exclude<Sent, null>, string> = {
  shared: "Sent!",
  copied: "Link copied. Paste it in a message to your friend's grown-up.",
  failed: "Copy this link and send it to your friend's grown-up:",
};

interface Props {
  info: RemoteInfo;
  /** The two players' colours, e.g. ["🔵", "🔴"] */
  sides: [string, string];
  onHost: () => void;
  /** Move to a room only a link opens, and get the link */
  onInvite: () => string;
  onJoin: (code: RoomCode) => void;
  /** Leave the room (tells the friend) */
  onLeave: () => void;
  /** Stop two-device play and go back to playing on this device */
  onClose: () => void;
  /** Back to the start screen after an error */
  onRetry: () => void;
}

const Overlay = ({ children }: { children: React.ReactNode }) => (
  <div role="dialog" aria-modal="true" aria-label="Play with another device" className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-5 overflow-auto bg-background/95 p-4 text-center">
    {children}
  </div>
);

/** Pictures in a row: the code to show, or the slots being filled in. */
function CodeRow({ code, big }: { code: (number | null)[]; big?: boolean }) {
  return (
    <div className="flex gap-2 sm:gap-3" aria-hidden>
      {code.map((i, k) => (
        <span key={k} className={`flex items-center justify-center rounded-2xl bg-surface shadow ${big ? "h-20 w-20 text-6xl sm:h-24 sm:w-24 sm:text-7xl" : "h-16 w-16 text-5xl"} ${i === null ? "border-4 border-dashed border-foreground/20 shadow-none" : ""}`}>
          {i === null ? "" : PICTURES[i].emoji}
        </span>
      ))}
    </div>
  );
}

function Keypad({ onDone, onBack }: { onDone: (code: RoomCode) => void; onBack: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => {
    audioManager.speak("Tap the four pictures on your friend's screen.");
  }, []);
  const tap = (i: number) => {
    if (picked.length >= CODE_LENGTH) return;
    const next = [...picked, i];
    setPicked(next);
    audioManager.playNote(next.length * 2);
    audioManager.speak(PICTURES[i].name);
    if (next.length === CODE_LENGTH) setTimeout(() => onDone(next), 500);
  };
  return (
    <>
      <p className="text-2xl font-extrabold">Tap your friend&apos;s pictures</p>
      <CodeRow code={Array.from({ length: CODE_LENGTH }, (_, k) => picked[k] ?? null)} />
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {PICTURES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => tap(i)} aria-label={p.name} className="flex h-20 w-20 items-center justify-center rounded-2xl bg-surface text-5xl shadow-md active:scale-90 sm:h-24 sm:w-24">
            {p.emoji}
          </button>
        ))}
      </div>
      <div className="flex gap-3">
        <Button variant="ghost" onClick={() => setPicked((p) => p.slice(0, -1))} disabled={!picked.length}>
          ↩️ Oops
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </>
  );
}

/**
 * Joining two-device play: start a game (show four pictures) or join one (tap the same four).
 * Everything is spoken for children who can't read yet. While playing it shows only a "friend left" banner.
 */
export function RemoteLobby(props: Props) {
  // A fresh screen for each phase, so the keypad and "wait" choice start over
  return <Lobby key={props.info.phase} {...props} />;
}

function Lobby({ info, sides, onHost, onInvite, onJoin, onLeave, onClose, onRetry }: Props) {
  const reduced = useAppReducedMotion();
  const [keypad, setKeypad] = useState(false);
  const [waitAnyway, setWaitAnyway] = useState(false);
  const [sent, setSent] = useState<Sent>(null);
  const { phase } = info;

  // The share sheet only opens straight from a tap, so the room moves and the link goes out in the same click
  const invite = () => {
    setSent(null);
    void sendLink(onInvite()).then(setSent);
  };

  useEffect(() => {
    if (phase === "idle") audioManager.speak("Start a game, or join your friend's game?");
    if (phase === "waiting" && info.link) audioManager.speak("Waiting for your friend to open the link.");
    else if (phase === "waiting" && info.code) audioManager.speak(`Ask your friend to tap: ${spokenCode(info.code)}.`);
    if (phase === "joining") audioManager.speak("Joining your friend's game.");
    if (phase === "error" && info.error) audioManager.speak(ERRORS[info.error]);
    if (phase === "away") audioManager.speak("Your friend left the game.");
    if (phase === "playing" && info.seat !== null) audioManager.speak(`You're playing! You are Player ${info.seat + 1}.`);
  }, [phase, info.code, info.link, info.error, info.seat]);

  if (phase === "playing") {
    return info.reconnecting ? <p className="pointer-events-none fixed inset-x-0 top-20 z-[65] mx-auto w-fit rounded-full bg-surface px-4 py-2 text-lg font-bold shadow">📶 Reconnecting…</p> : null;
  }

  if (phase === "away") {
    if (waitAnyway) return <p className="pointer-events-none fixed inset-x-0 top-20 z-[65] mx-auto w-fit rounded-full bg-surface px-4 py-2 text-lg font-bold shadow">⏳ Waiting for your friend…</p>;
    return (
      <div role="status" className="fixed inset-x-3 top-20 z-[65] mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl bg-surface p-4 text-center shadow-xl">
        <p className="text-2xl font-extrabold">👋 Your friend left the game</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" onClick={() => setWaitAnyway(true)}>
            ⏳ Wait
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              onLeave();
              onClose();
            }}
          >
            🤖 Play with Robo
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "waiting" && info.link) {
    return (
      <Overlay>
        <span className="text-7xl" aria-hidden>
          💌
        </span>
        <p className="text-3xl font-extrabold">Send the link to your friend</p>
        {sent && (
          <p role="status" className="max-w-md text-lg font-bold">
            {SENT[sent]}
          </p>
        )}
        {sent === "failed" && (
          <input readOnly value={info.link} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} className="w-full max-w-md rounded-2xl bg-surface px-4 py-3 text-center text-base shadow" />
        )}
        <motion.p className="text-xl font-bold text-muted" animate={reduced ? undefined : { opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          Waiting for your friend… You are {sides[0]} Player 1
        </motion.p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onClick={invite}>
            📤 Send again
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              onLeave();
              onClose();
            }}
          >
            Cancel
          </Button>
        </div>
      </Overlay>
    );
  }

  if (phase === "waiting" && info.code) {
    return (
      <Overlay>
        <p className="text-3xl font-extrabold">Ask your friend to tap:</p>
        <CodeRow code={info.code} big />
        <p className="sr-only">{spokenCode(info.code)}</p>
        <motion.p className="text-xl font-bold text-muted" animate={reduced ? undefined : { opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          Waiting for your friend… You are {sides[0]} Player 1
        </motion.p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="ghost" onClick={() => audioManager.speak(`Ask your friend to tap: ${spokenCode(info.code!)}.`)}>
            🔊 Hear it
          </Button>
          <Button variant="ghost" onClick={invite}>
            💌 Friend far away? Send a link
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              onLeave();
              onClose();
            }}
          >
            Cancel
          </Button>
        </div>
      </Overlay>
    );
  }

  if (phase === "joining") {
    return (
      <Overlay>
        <motion.span className="text-7xl" aria-hidden animate={reduced ? undefined : { rotate: [0, 360] }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
          📱
        </motion.span>
        <p className="text-3xl font-extrabold">Joining your friend&apos;s game…</p>
        <Button
          variant="ghost"
          onClick={() => {
            onLeave();
            onClose();
          }}
        >
          Cancel
        </Button>
      </Overlay>
    );
  }

  if (phase === "error" && info.error) {
    return (
      <Overlay>
        <span className="text-7xl" aria-hidden>
          {info.error === "unreachable" ? "📵" : info.error === "off" ? "🔒" : "🤔"}
        </span>
        <p className="max-w-md text-2xl font-extrabold">{ERRORS[info.error]}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {!FINAL.includes(info.error) && (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={() => {
              onRetry();
              onClose();
            }}
          >
            Play on this device
          </Button>
        </div>
      </Overlay>
    );
  }

  // idle: choose to start or join
  return (
    <Overlay>
      {keypad ? (
        <Keypad
          onDone={(code) => {
            setKeypad(false);
            onJoin(code);
          }}
          onBack={() => setKeypad(false)}
        />
      ) : (
        <>
          <p className="text-3xl font-extrabold">📱 Play with another device</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" className="min-h-28 text-3xl" onClick={onHost}>
              🎲 Start a game
            </Button>
            <Button className="min-h-28 text-3xl" onClick={() => setKeypad(true)}>
              🤝 Join a game
            </Button>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Back
          </Button>
        </>
      )}
    </Overlay>
  );
}
