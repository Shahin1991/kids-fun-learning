"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import { finishActivity } from "@/lib/activity";
import { audioManager } from "@/lib/audio/AudioManager";
import { readLevel, saveLevel } from "@/lib/puzzles/save";
import { canMove, applyMove, hasMoves, holderLayout, isFullStack, isSolved, makeSortLevel, solve, topRun, type Move } from "@/lib/puzzles/sort";
import { BigButton, LAYOUT, Pill, PuzzleBar, PuzzleCard, ToolButton } from "./PuzzleKit";

export const SORT_COLORS = ["#ff4d5e", "#3d8bff", "#33c25a", "#ffd43b", "#a855f7", "#ff922b", "#ff70b8", "#1fc7c1", "#8d5a3b", "#b5e83a"];
const COLOR_NAMES = ["red", "blue", "green", "yellow", "purple", "orange", "pink", "teal", "brown", "lime"];

export type SortSkin = "water" | "nuts";

const SKIN = {
  water: {
    piece: 38,
    maxColors: 10,
    intro: "Tap a tube, then tap another tube to pour. Pour onto the same colour, or into an empty tube. Make every tube one colour!",
    holder: "tube",
    extra: "Add tube",
    done: "All sorted!",
    doneEmoji: "🧪",
  },
  nuts: {
    piece: 32,
    maxColors: 8,
    intro: "Tap a bolt to lift its top nuts, then tap another bolt to screw them on. Nuts go on the same colour, or an empty bolt. Make every bolt one colour!",
    holder: "bolt",
    extra: "Add bolt",
    done: "All screwed on!",
    doneEmoji: "🔩",
  },
} as const;

interface Board {
  /** Piece ids, bottom first; a piece's colour is colorOf[id] */
  ids: number[][];
  colorOf: number[];
  cap: number;
}

function newBoard(level: number, skin: SortSkin): Board {
  const lv = makeSortLevel(level, Math.random, SKIN[skin].maxColors);
  const colorOf: number[] = [];
  const ids = lv.stacks.map((s) => s.map((c) => colorOf.push(c) - 1));
  return { ids, colorOf, cap: lv.cap };
}

const colorsOf = (b: Board) => b.ids.map((s) => s.map((id) => b.colorOf[id]));

export function SortGame({ moduleId, skin }: { moduleId: string; skin: SortSkin }) {
  const cfg = SKIN[skin];
  const reduced = useAppReducedMotion();
  const [level, setLevel] = useState(() => readLevel(moduleId));
  const [board, setBoard] = useState(() => newBoard(level, skin));
  const [history, setHistory] = useState<Board[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [hint, setHint] = useState<Move | null>(null);
  const [extraUsed, setExtraUsed] = useState(false);
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [tip, setTip] = useState("");
  const [bursts, setBursts] = useState<Record<number, number>>({});
  const startRef = useRef(board);
  /** The solution hints follow, kept so each hint carries on from the last instead of starting a new plan */
  const plan = useRef<{ key: string; moves: Move[] } | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [areaWidth, setAreaWidth] = useState(360);

  // Holders are laid out to the measured width, so they never squeeze into each other on a phone
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => setAreaWidth(el.clientWidth - 32);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => audioManager.speak(cfg.intro), 500);
    return () => clearTimeout(t);
  }, [cfg.intro]);

  const colors = colorsOf(board);
  const { cap } = board;

  const start = (lvl: number) => {
    const b = newBoard(lvl, skin);
    startRef.current = b;
    setBoard(b);
    setHistory([]);
    setSel(null);
    setHint(null);
    setExtraUsed(false);
    setWon(false);
    setMoves(0);
    setTip("");
  };

  const tap = (i: number) => {
    if (won) return;
    setHint(null);
    const s = colors[i];
    if (sel === null) {
      if (!s.length || isFullStack(s, cap)) return;
      setSel(i);
      audioManager.playPop(0);
      return;
    }
    if (sel === i) {
      setSel(null);
      audioManager.playPop(2);
      return;
    }
    if (!canMove(colors, cap, sel, i)) {
      // Not a fit: pick this one up instead, so a mis-tap is never a dead end
      if (s.length && !isFullStack(s, cap)) {
        setSel(i);
        audioManager.playPop(1);
      } else {
        setSel(null);
        audioManager.play("failure");
      }
      return;
    }
    const { moved } = applyMove(colors, cap, sel, i);
    const ids = board.ids.map((x) => x.slice());
    ids[i].push(...ids[sel].splice(ids[sel].length - moved, moved));
    const next = { ...board, ids };
    setHistory((h) => [...h, board]);
    setBoard(next);
    setSel(null);
    setMoves((m) => m + 1);
    if (skin === "nuts") audioManager.playSfx("clack", 0.7);
    else audioManager.playSfx("plunk", 0.8);
    const nextColors = colorsOf(next);
    if (isFullStack(nextColors[i], cap)) {
      setBursts((b) => ({ ...b, [i]: (b[i] ?? 0) + 1 }));
      audioManager.playNote(nextColors[i][0] % 10);
    }
    if (isSolved(nextColors, cap)) {
      setWon(true);
      setTip("");
      setTimeout(() => {
        audioManager.play("success");
        audioManager.speak(`${cfg.done} Level ${level + 1} done!`);
      }, 400);
      void finishActivity(moduleId, { score: level + 1, moves: moves + 1, variant: String(level) });
    } else if (!hasMoves(nextColors, cap)) {
      const t = extraUsed ? "No moves left. Tap Undo to go back." : `No moves left. Tap Undo, or ${cfg.extra.toLowerCase()}.`;
      setTip(t);
      audioManager.speak(t);
    } else setTip("");
  };

  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setBoard(prev);
    setHistory((h) => h.slice(0, -1));
    setSel(null);
    setHint(null);
    setTip("");
    audioManager.playPop(2);
  };

  const addHolder = () => {
    if (extraUsed) return;
    setHistory((h) => [...h, board]);
    setBoard({ ...board, ids: [...board.ids, []] });
    setExtraUsed(true);
    setTip("");
    audioManager.playPop(1);
  };

  const showHint = () => {
    const key = JSON.stringify(colors);
    let path = plan.current?.key === key ? plan.current.moves : null;
    if (!path?.length) path = solve(colors, cap, 40000);
    if (!path?.length) {
      const t = "Hmm, tap Undo to go back a step and try another way.";
      setTip(t);
      audioManager.speak(t);
      return;
    }
    const [first, ...rest] = path;
    plan.current = { key: JSON.stringify(applyMove(colors, cap, first.from, first.to).stacks), moves: rest };
    setSel(null);
    setHint(first);
    audioManager.speak(`Try the glowing ${cfg.holder}s.`);
  };

  const restart = () => {
    setBoard(startRef.current);
    setHistory([]);
    setSel(null);
    setHint(null);
    setExtraUsed(false);
    setMoves(0);
    setTip("");
    audioManager.playPop(2);
  };

  const next = () => {
    const n = level + 1;
    saveLevel(moduleId, n);
    setLevel(n);
    start(n);
  };

  // Rows and column width from the space there is; each whole column is its holder's tap area
  const { perRow, column } = holderLayout(board.ids.length, areaWidth);
  // Three or more rows: shorter pieces, so the board still fits the screen
  const P = Math.ceil(board.ids.length / perRow) >= 3 ? Math.round(cfg.piece * 0.78) : cfg.piece;
  const lift = skin === "nuts" ? 44 : 22;
  const nutWidth = Math.min(66, column - 8);
  const tubeWidth = Math.min(P + 12, column - 10);

  return (
    <div className={LAYOUT.page.replace("short:grid-cols-[auto_minmax(0,1fr)]", "short:grid-cols-[minmax(0,1fr)_11rem]")}>
      <PuzzleBar info={<Pill>Level {level + 1}</Pill>}>
        <ToolButton icon="↩️" label="Undo" onClick={undo} disabled={!history.length || won} />
        <ToolButton icon="💡" label="Hint" onClick={showHint} disabled={won} />
        <ToolButton icon={skin === "nuts" ? "🔩" : "🧪"} label={cfg.extra} onClick={addHolder} disabled={extraUsed || won} glow={!!tip && !extraUsed} />
        <ToolButton icon="🔄" label="Restart" onClick={restart} disabled={won} />
      </PuzzleBar>

      <div
        ref={areaRef}
        className={`relative flex w-full flex-1 items-center justify-center rounded-3xl p-4 shadow-inner ${LAYOUT.board} ${skin === "nuts" ? "bg-gradient-to-b from-amber-200 to-amber-400 dark:from-amber-800 dark:to-amber-950" : "bg-gradient-to-b from-sky-200 to-indigo-300 dark:from-indigo-900 dark:to-slate-900"}`}
      >
        <div className="grid justify-center gap-y-6" style={{ gridTemplateColumns: `repeat(${perRow}, ${column}px)` }}>
          {board.ids.map((stack, i) => {
            const c = colors[i];
            const done = isFullStack(c, cap);
            const run = sel === i ? topRun(c) : 0;
            const glow = hint && (hint.from === i || hint.to === i);
            const label = `${cfg.holder} ${i + 1}: ${c.length ? c.map((x) => COLOR_NAMES[x]).join(", ") : "empty"}${done ? ", done" : ""}`;
            return (
              <button
                key={i}
                type="button"
                onClick={() => tap(i)}
                aria-label={label}
                aria-pressed={sel === i}
                className="relative flex w-full touch-manipulation flex-col items-center justify-end pt-2"
                style={{ height: cap * P + lift + 40 }}
              >
                <Burst trigger={bursts[i] ?? 0} items={["✨", "⭐", "💧"]} count={8} spread={60} className="left-1/2 top-1/3" size="text-2xl" />
                {skin === "water" ? (
                  <motion.div
                    animate={{ y: sel === i ? -lift : 0, rotate: sel === i && !reduced ? [0, -3, 3, 0] : 0 }}
                    transition={{ y: { type: "spring", stiffness: 400, damping: 18 }, rotate: { duration: 0.45 } }}
                    className={`relative flex flex-col-reverse overflow-hidden rounded-b-[1.6rem] rounded-t-md border-4 bg-white/30 ${done ? "border-kid-yellow" : glow ? "border-kid-yellow animate-pulse" : "border-white/90"}`}
                    style={{ width: tubeWidth, height: cap * P + 14 }}
                  >
                    {stack.map((id, k) => (
                      <motion.div
                        key={id}
                        layoutId={reduced ? undefined : `${moduleId}-${id}`}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        style={{ height: P, background: SORT_COLORS[board.colorOf[id]] }}
                        className={`w-full shrink-0 ${k === stack.length - 1 ? "rounded-t-sm" : ""}`}
                      >
                        {k === stack.length - 1 && <div className="h-1.5 w-full bg-white/40" />}
                      </motion.div>
                    ))}
                    {/* glass shine */}
                    <div className="pointer-events-none absolute inset-y-2 left-1.5 w-1.5 rounded-full bg-white/60" />
                    {done && <div className="absolute inset-x-0 top-0 h-2 bg-amber-700" aria-hidden />}
                  </motion.div>
                ) : (
                  <div className="relative flex flex-col items-center" style={{ height: cap * P + lift + 20, width: column - 4 }}>
                    {/* the bolt: a threaded rod on a hex head */}
                    <div
                      className={`absolute bottom-3 w-4 rounded-t-md ${glow ? "animate-pulse ring-4 ring-kid-yellow" : ""}`}
                      style={{ height: cap * P + 22, background: "repeating-linear-gradient(160deg,#c9ced6 0 5px,#8f98a5 5px 8px)" }}
                    />
                    <div className={`absolute bottom-0 h-4 rounded-md shadow ${done ? "bg-kid-yellow" : "bg-slate-500"}`} style={{ width: Math.min(80, column - 6) }} />
                    <div className="absolute bottom-4 flex flex-col-reverse items-center">
                      {stack.map((id, k) => {
                        const lifted = k >= stack.length - run;
                        return (
                          <motion.div
                            key={id}
                            layoutId={reduced ? undefined : `${moduleId}-${id}`}
                            animate={{ y: lifted ? -lift : 0, rotate: lifted && !reduced ? 180 : 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className="relative flex shrink-0 items-center justify-center rounded-lg border-b-4 border-black/25 shadow-sm"
                            style={{ height: P - 2, width: nutWidth, marginTop: 2, background: SORT_COLORS[board.colorOf[id]] }}
                          >
                            <div className="h-3 w-5 rounded-sm bg-black/25" />
                            <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/40" />
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <PuzzleCard show={won} emoji={cfg.doneEmoji} title={`Level ${level + 1} done!`}>
          <p className="text-xl font-bold text-muted">
            {moves} moves{extraUsed ? "" : " · no extra " + cfg.holder + "! ⭐"}
          </p>
          <BigButton onClick={next}>Next level ▶</BigButton>
        </PuzzleCard>
      </div>

      <p className={`min-h-7 text-center text-lg font-bold text-muted ${LAYOUT.side}`} aria-live="polite">
        {won ? "" : tip || (sel === null ? `Tap a ${cfg.holder} to pick it up.` : `Now tap where it should go.`)}
      </p>
    </div>
  );
}
