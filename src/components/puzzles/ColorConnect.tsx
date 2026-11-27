"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import { finishActivity } from "@/lib/activity";
import { audioManager } from "@/lib/audio/AudioManager";
import { begin, emptyPaths, extend, filled, isJoined, isWon, makeConnect, same, type Cell, type ConnectPuzzle, type Paths } from "@/lib/puzzles/connect";
import { readLevel, saveLevel } from "@/lib/puzzles/save";
import { BigButton, Pill, PuzzleBar, PuzzleCard, ToolButton } from "./PuzzleKit";

const MODULE_ID = "color-connect";
const U = 100;
const COLORS = ["#ff4d5e", "#3d8bff", "#33c25a", "#ffc61a", "#a855f7", "#ff922b", "#ff70b8", "#1fc7c1"];
const INTRO = "Draw a line from each dot to the dot of the same colour. Lines can't cross!";

/** The made-up solution's line for one colour, from one dot to the other. */
function solutionPath(p: ConnectPuzzle, color: number): Cell[] {
  const d = p.dots[color];
  const path = [d.a];
  while (!same(path[path.length - 1], d.b)) {
    const c = path[path.length - 1];
    const prev = path[path.length - 2];
    const n = [
      { x: c.x + 1, y: c.y },
      { x: c.x - 1, y: c.y },
      { x: c.x, y: c.y + 1 },
      { x: c.x, y: c.y - 1 },
    ].find((q) => q.x >= 0 && q.y >= 0 && q.x < p.size && q.y < p.size && p.solution[q.y * p.size + q.x] === color && !(prev && same(q, prev)));
    if (!n) break;
    path.push(n);
  }
  return path;
}

const centre = (c: Cell) => ({ x: c.x * U + U / 2, y: c.y * U + U / 2 });

export default function ColorConnect() {
  const reduced = useAppReducedMotion();
  const [level, setLevel] = useState(() => readLevel(MODULE_ID));
  const [puzzle, setPuzzle] = useState(() => makeConnect(level, Math.random));
  const [paths, setPaths] = useState<Paths>(() => emptyPaths(puzzle));
  const [drawing, setDrawing] = useState(-1);
  const [won, setWon] = useState(false);
  const [joinedBurst, setJoinedBurst] = useState<{ n: number; at: Cell } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const last = useRef<Cell | null>(null);
  // Pointer events can arrive faster than renders, so handlers read and write the latest lines here
  const live = useRef(paths);
  const commit = (next: Paths) => {
    live.current = next;
    setPaths(next);
  };

  useEffect(() => {
    const t = setTimeout(() => audioManager.speak(INTRO), 500);
    return () => clearTimeout(t);
  }, []);

  const { size } = puzzle;
  const joined = puzzle.dots.filter((d) => isJoined(puzzle, paths, d.color)).length;

  const cellAt = (e: React.PointerEvent): Cell | null => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return null;
    const x = Math.floor(((e.clientX - r.left) / r.width) * size);
    const y = Math.floor(((e.clientY - r.top) / r.height) * size);
    return x >= 0 && y >= 0 && x < size && y < size ? { x, y } : null;
  };

  const settle = (next: Paths, color: number) => {
    const wasJoined = isJoined(puzzle, live.current, color);
    commit(next);
    if (!wasJoined && isJoined(puzzle, next, color)) {
      const end = next[color][next[color].length - 1];
      setJoinedBurst((b) => ({ n: (b?.n ?? 0) + 1, at: end }));
      audioManager.playNote((color * 2) % 10);
      if (isWon(puzzle, next)) {
        setDrawing(-1);
        setWon(true);
        const full = filled(puzzle, next) >= 1;
        setTimeout(() => {
          audioManager.play("success");
          audioManager.speak(full ? "Every dot joined and the whole board filled! Amazing!" : "Every dot joined! Well done!");
        }, 300);
        void finishActivity(MODULE_ID, { score: level + 1, variant: String(level) });
      }
    }
  };

  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (won) return;
    const c = cellAt(e);
    if (!c) return;
    const r = begin(puzzle, live.current, c);
    if (r.color < 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = c;
    setDrawing(r.color);
    commit(r.paths);
    audioManager.playPop(0);
  };

  const move = (e: React.PointerEvent) => {
    if (drawing < 0 || won) return;
    const c = cellAt(e);
    const from = last.current;
    if (!c || !from || same(c, from)) return;
    // A fast finger can skip squares: walk there one square at a time
    const now = live.current;
    let next = now;
    let at = from;
    while (!same(at, c)) {
      at = at.x !== c.x ? { x: at.x + Math.sign(c.x - at.x), y: at.y } : { x: at.x, y: at.y + Math.sign(c.y - at.y) };
      const before = next;
      next = extend(puzzle, next, drawing, at);
      if (next === before) break;
    }
    last.current = next[drawing].length ? next[drawing][next[drawing].length - 1] : from;
    if (next !== now) {
      if (next[drawing].length > now[drawing].length) audioManager.playNote(Math.min(9, next[drawing].length % 10));
      settle(next, drawing);
    }
  };

  const up = () => {
    setDrawing(-1);
    last.current = null;
  };

  const hint = () => {
    // Fill in the first colour that isn't joined, cutting anything in its way
    const now = live.current;
    const color = puzzle.dots.findIndex((d) => !isJoined(puzzle, now, d.color));
    if (color < 0) return;
    const sol = solutionPath(puzzle, color);
    const key = new Set(sol.map((c) => `${c.x},${c.y}`));
    const next = now.map((p, i) => {
      if (i === color) return sol;
      const k = p.findIndex((c) => key.has(`${c.x},${c.y}`));
      return k < 0 ? p : p.slice(0, k);
    });
    audioManager.speak("Here's one!");
    settle(next, color);
  };

  const restart = () => {
    commit(emptyPaths(puzzle));
    setWon(false);
    audioManager.playPop(2);
  };

  const nextLevel = () => {
    const n = level + 1;
    saveLevel(MODULE_ID, n);
    setLevel(n);
    const p = makeConnect(n, Math.random);
    setPuzzle(p);
    commit(emptyPaths(p));
    setWon(false);
  };

  const owner = Array(size * size).fill(-1);
  paths.forEach((p, color) => p.forEach((c) => (owner[c.y * size + c.x] = color)));

  return (
    <div className="flex w-full flex-1 flex-col items-center gap-4 pb-4">
      <PuzzleBar
        info={
          <>
            <Pill>Level {level + 1}</Pill>
            <Pill>
              🔗 {joined}/{puzzle.dots.length}
            </Pill>
            <Pill>{Math.round(filled(puzzle, paths) * 100)}%</Pill>
          </>
        }
      >
        <ToolButton icon="💡" label="Hint" onClick={hint} disabled={won} />
        <ToolButton icon="🔄" label="Clear" onClick={restart} disabled={won} />
      </PuzzleBar>

      <div className="relative w-full" style={{ maxWidth: "min(40rem, calc(100dvh - 17rem))" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size * U} ${size * U}`}
          className="h-auto w-full touch-none select-none rounded-3xl bg-slate-800 shadow-xl"
          role="img"
          aria-label={`Colour connect board, ${joined} of ${puzzle.dots.length} pairs joined`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {owner.map((o, i) => (
            <rect key={i} x={(i % size) * U + 3} y={Math.floor(i / size) * U + 3} width={U - 6} height={U - 6} rx={14} fill={o >= 0 ? COLORS[o] : "#334155"} opacity={o >= 0 ? 0.28 : 1} />
          ))}
          {paths.map((p, color) =>
            p.length > 1 ? (
              <polyline
                key={color}
                points={p.map((c) => `${centre(c).x},${centre(c).y}`).join(" ")}
                fill="none"
                stroke={COLORS[color]}
                strokeWidth={drawing === color ? 40 : 34}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null,
          )}
          {puzzle.dots.map((d) =>
            [d.a, d.b].map((c, k) => {
              const ok = isJoined(puzzle, paths, d.color);
              return (
                <motion.circle
                  key={`${d.color}-${k}`}
                  cx={centre(c).x}
                  cy={centre(c).y}
                  r={34}
                  fill={COLORS[d.color]}
                  stroke="#fff"
                  strokeWidth={ok ? 6 : 0}
                  animate={reduced || ok ? { scale: ok ? [1, 1.25, 1] : 1 } : { scale: [1, 1.08, 1] }}
                  transition={ok ? { duration: 0.4 } : { duration: 1.6, repeat: Infinity, delay: (d.color % 4) * 0.2 }}
                  style={{ transformOrigin: `${centre(c).x}px ${centre(c).y}px` }}
                  pointerEvents="none"
                />
              );
            }),
          )}
        </svg>
        {joinedBurst && (
          <Burst
            trigger={joinedBurst.n}
            items={["✨", "⭐"]}
            count={8}
            spread={50}
            className=""
            size="text-2xl"
            style={{ left: `${((joinedBurst.at.x + 0.5) / size) * 100}%`, top: `${((joinedBurst.at.y + 0.5) / size) * 100}%` }}
          />
        )}
        <PuzzleCard show={won} emoji="🌈" title={`Level ${level + 1} done!`}>
          {filled(puzzle, paths) >= 1 && <p className="text-xl font-bold text-muted">Whole board filled! ⭐</p>}
          <BigButton onClick={nextLevel}>Next level ▶</BigButton>
        </PuzzleCard>
      </div>
      <p className="text-center text-lg font-bold text-muted">Drag from a dot to its twin. Try to fill every square!</p>
    </div>
  );
}
