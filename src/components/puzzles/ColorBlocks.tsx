"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/Burst";
import { finishActivity } from "@/lib/activity";
import { readBest, saveBest } from "@/lib/arcade/storage";
import { audioManager } from "@/lib/audio/AudioManager";
import { canPlace, deal, emptyGrid, fitsAnywhere, makeRoom, place, SIZE, type Grid, type Piece } from "@/lib/puzzles/blocks";
import { BigButton, LAYOUT, Pill, PuzzleBar, PuzzleCard, ToolButton } from "./PuzzleKit";

const MODULE_ID = "color-blocks";
const COLORS = ["#ff4d5e", "#3d8bff", "#33c25a", "#ffc61a", "#a855f7", "#ff922b"];
const INTRO = "Drag a block onto the board. Fill a whole row or column to make it pop!";
/** The dragged piece floats this far above the finger so the child can see where it goes */
const LIFT = 70;

function Block({ color, size, className = "" }: { color: number; size: number; className?: string }) {
  return (
    <div className={`rounded-[22%] border-b-4 border-black/20 ${className}`} style={{ width: size, height: size, background: COLORS[color], boxShadow: "inset 0 3px 0 rgba(255,255,255,0.45)" }} />
  );
}

function PieceView({ piece, cell, gap = 3 }: { piece: Piece; cell: number; gap?: number }) {
  const { shape } = piece;
  return (
    <div className="relative" style={{ width: shape.cols * (cell + gap) - gap, height: shape.rows * (cell + gap) - gap }}>
      {shape.cells.map(([r, c]) => (
        <div key={`${r}-${c}`} className="absolute" style={{ left: c * (cell + gap), top: r * (cell + gap) }}>
          <Block color={piece.color} size={cell} />
        </div>
      ))}
    </div>
  );
}

interface Drag {
  index: number;
  x: number;
  y: number;
  /** Where in the piece it was grabbed, as a fraction of its size */
  fx: number;
  fy: number;
  /** Top-left square it would land on */
  row: number;
  col: number;
}

export default function ColorBlocks() {
  const [grid, setGrid] = useState<Grid>(emptyGrid);
  const [tray, setTray] = useState<(Piece | null)[]>(() => deal(emptyGrid(), Math.random));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readBest(MODULE_ID));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [cell, setCell] = useState(40);
  const [pops, setPops] = useState({ n: 0, lines: 0 });
  const [stuck, setStuck] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const awarded = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => audioManager.speak(INTRO), 500);
    return () => clearTimeout(t);
  }, []);

  // Board squares are measured so the dragged piece matches them exactly
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => setCell(el.getBoundingClientRect().width / SIZE);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** The drag at a pointer position, with the top-left square the piece would land on */
  const dragAt = (index: number, x: number, y: number, fx: number, fy: number): Drag => {
    const piece = tray[index];
    const r = boardRef.current?.getBoundingClientRect();
    if (!piece || !r) return { index, x, y, fx, fy, row: -99, col: -99 };
    const left = x - fx * piece.shape.cols * cell;
    const top = y - LIFT - fy * piece.shape.rows * cell;
    return { index, x, y, fx, fy, row: Math.round((top - r.top) / cell), col: Math.round((left - r.left) / cell) };
  };

  const spot = drag;
  const dragPiece = drag ? tray[drag.index] : null;
  const valid = !!(dragPiece && spot && canPlace(grid, dragPiece.shape, spot.row, spot.col));
  const ghost = new Set<number>(valid && dragPiece && spot ? dragPiece.shape.cells.map(([r, c]) => (spot.row + r) * SIZE + spot.col + c) : []);

  const checkStuck = (g: Grid, t: (Piece | null)[]) => {
    const left = t.filter((p): p is Piece => !!p);
    if (left.length && !left.some((p) => fitsAnywhere(g, p.shape))) {
      setStuck(true);
      if (saveBest(MODULE_ID, score)) setBest(readBest(MODULE_ID));
      audioManager.speak("No room for these blocks! Tap Make room to keep playing.");
    }
  };

  const drop = (d: Drag) => {
    const piece = tray[d.index];
    const s = d;
    setDrag(null);
    if (!piece || !canPlace(grid, piece.shape, s.row, s.col)) {
      audioManager.playPop(2);
      return;
    }
    const res = place(grid, piece, s.row, s.col);
    let nextTray = tray.map((p, i) => (i === d.index ? null : p));
    if (nextTray.every((p) => !p)) nextTray = deal(res.grid, Math.random);
    const total = score + res.points;
    setGrid(res.grid);
    setTray(nextTray);
    setScore(total);
    audioManager.playSfx("thud", 0.6);
    if (res.lines) {
      setPops((p) => ({ n: p.n + 1, lines: res.lines }));
      audioManager.playNote(Math.min(9, 3 + res.lines * 2));
      setTimeout(() => audioManager.play("success"), 120);
      if (res.lines > 1) audioManager.speak(res.lines > 2 ? "Super combo!" : "Double!");
    }
    if (total >= 300 && !awarded.current) {
      awarded.current = true;
      void finishActivity(MODULE_ID, { score: total });
    }
    if (total > best) {
      saveBest(MODULE_ID, total);
      setBest(total);
    }
    checkStuck(res.grid, nextTray);
  };

  const start = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (stuck || !tray[index]) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(dragAt(index, e.clientX, e.clientY, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
    audioManager.playPop(0);
  };

  const keepGoing = () => {
    const g = makeRoom(grid);
    setGrid(g);
    setStuck(false);
    setPops((p) => ({ n: p.n + 1, lines: 3 }));
    audioManager.play("success");
    // Usually enough; if not, a fresh hand
    if (!tray.some((p) => p && fitsAnywhere(g, p.shape))) setTray(deal(g, Math.random));
  };

  const newGame = () => {
    if (saveBest(MODULE_ID, score)) setBest(score);
    const g = emptyGrid();
    setGrid(g);
    setTray(deal(g, Math.random));
    setScore(0);
    setStuck(false);
    awarded.current = false;
    audioManager.playPop(1);
  };

  const trayCell = Math.min(30, cell * 0.62);

  return (
    <div className={LAYOUT.page}>
      <PuzzleBar
        info={
          <>
            <Pill>Score {score}</Pill>
            <Pill>Best {best}</Pill>
          </>
        }
      >
        <ToolButton icon="🔄" label="New game" onClick={newGame} />
      </PuzzleBar>

      {/* Sized from the screen height so the tray stays in view, never below a playable 17rem; sideways it fills the height */}
      <div
        className={`relative w-full max-w-[min(34rem,max(17rem,calc(100dvh_-_22rem)))] rounded-3xl bg-slate-800 p-2 shadow-xl sm:p-3 short:w-[max(15rem,calc(100dvh_-_8.5rem))] short:max-w-none ${LAYOUT.board}`}
      >
        <div ref={boardRef} className="relative grid aspect-square w-full" style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }} role="grid" aria-label="Block board">
          {grid.map((v, i) => (
            <div key={i} className="relative p-[3px]" role="gridcell" aria-label={v >= 0 ? "filled" : "empty"}>
              <div className="h-full w-full rounded-[22%] bg-slate-700" />
              <AnimatePresence>
                {v >= 0 && (
                  <motion.div
                    key={`${i}-${v}`}
                    className="absolute inset-[3px]"
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: [1, 1.3, 0], rotate: 25, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  >
                    <div className="h-full w-full rounded-[22%] border-b-4 border-black/20" style={{ background: COLORS[v], boxShadow: "inset 0 3px 0 rgba(255,255,255,0.45)" }} />
                  </motion.div>
                )}
              </AnimatePresence>
              {ghost.has(i) && dragPiece && <div className="absolute inset-[3px] rounded-[22%] opacity-50" style={{ background: COLORS[dragPiece.color] }} />}
            </div>
          ))}
        </div>
        {pops.lines > 0 && <Burst trigger={pops.n} items={["✨", "⭐", "💥", "🌟"]} count={10 + pops.lines * 4} spread={140} />}
        <PuzzleCard show={stuck} emoji="🧱" title="No room left!">
          <p className="text-xl font-bold text-muted">Score {score}</p>
          <BigButton onClick={keepGoing}>Make room ✨</BigButton>
          <button type="button" onClick={newGame} className="text-lg font-bold text-muted underline">
            New game
          </button>
        </PuzzleCard>
      </div>

      <div className={`flex w-full max-w-xl flex-wrap items-center justify-around gap-2 ${LAYOUT.side}`} style={{ minHeight: trayCell * 4 + 24 }}>
        {tray.map((p, i) => (
          <button
            key={p?.id ?? `empty-${i}`}
            type="button"
            aria-label={p ? `Block with ${p.shape.cells.length} squares` : "Used"}
            disabled={!p}
            onPointerDown={(e) => start(i, e)}
            onPointerMove={(e) => drag && drag.index === i && setDrag(dragAt(i, e.clientX, e.clientY, drag.fx, drag.fy))}
            onPointerUp={(e) => drag && drag.index === i && drop(dragAt(i, e.clientX, e.clientY, drag.fx, drag.fy))}
            onPointerCancel={() => setDrag(null)}
            className="flex min-h-24 min-w-24 touch-none items-center justify-center rounded-3xl p-3"
          >
            {p && (
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0, opacity: drag?.index === i ? 0.25 : fitsAnywhere(grid, p.shape) ? 1 : 0.45 }}
                transition={{ type: "spring", stiffness: 380, damping: 15, delay: i * 0.06 }}
              >
                <PieceView piece={p} cell={trayCell} />
              </motion.div>
            )}
          </button>
        ))}
      </div>

      {drag && dragPiece && (
        <div
          className="pointer-events-none fixed z-40"
          style={{ left: drag.x - drag.fx * dragPiece.shape.cols * cell + 3, top: drag.y - LIFT - drag.fy * dragPiece.shape.rows * cell + 3, filter: "drop-shadow(0 10px 8px rgba(0,0,0,0.3))" }}
        >
          <PieceView piece={dragPiece} cell={cell - 6} gap={6} />
        </div>
      )}
    </div>
  );
}
