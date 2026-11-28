"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { Burst } from "@/components/Burst";

/** A big round tool button (undo, restart, hint) with a word under it. */
export function ToolButton({ icon, label, onClick, disabled = false, glow = false }: { icon: string; label: string; onClick: () => void; disabled?: boolean; glow?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex min-w-16 flex-col items-center gap-0.5 rounded-3xl bg-surface px-3 py-2 text-sm font-extrabold shadow-md transition-transform active:scale-90 disabled:opacity-40 ${glow ? "animate-pulse ring-4 ring-kid-yellow" : ""}`}
    >
      <span className="text-3xl leading-none" aria-hidden>
        {icon}
      </span>
      {label}
    </button>
  );
}

/**
 * Page layout shared by the puzzles: tools, board and tray stacked, or on a phone held sideways
 * (the `short` variant) the board on the left with everything else in a column beside it.
 */
export const LAYOUT = {
  page: "flex w-full flex-1 flex-col items-center gap-4 pb-4 short:grid short:grid-cols-[auto_minmax(0,1fr)] short:grid-rows-[auto_1fr] short:items-start short:gap-x-6 short:gap-y-3",
  board: "short:col-start-1 short:row-span-2 short:row-start-1 short:self-center",
  side: "short:col-start-2",
};

/** The row above a puzzle: level (or score) pills on the left, tools on the right. */
export function PuzzleBar({ info, children }: { info: ReactNode; children?: ReactNode }) {
  return (
    <div className={`flex w-full flex-wrap items-center justify-between gap-2 ${LAYOUT.side}`}>
      <div className="flex flex-wrap items-center gap-2 text-lg font-extrabold sm:text-xl" role="status">
        {info}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-surface px-4 py-1 shadow">{children}</span>;
}

/** A card over the puzzle for "Level done!" or "The box is full", with a sparkle burst. */
export function PuzzleCard({ show, emoji, title, children }: { show: boolean; emoji: string; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-black/25 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative flex flex-col items-center gap-3 rounded-[2rem] bg-surface px-8 py-6 text-center shadow-2xl"
            initial={{ scale: 0.5, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 16 }}
          >
            <Burst trigger={1} items={["⭐", "✨", "🎉", "🌟"]} count={14} spread={150} />
            <motion.span className="text-7xl" animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }} aria-hidden>
              {emoji}
            </motion.span>
            <h2 className="text-3xl font-extrabold">{title}</h2>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BigButton({ children, onClick, color = "bg-kid-green" }: { children: ReactNode; onClick: () => void; color?: string }) {
  return (
    <button type="button" onClick={onClick} className={`min-h-16 rounded-3xl px-8 text-2xl font-extrabold text-white shadow-md transition-transform active:scale-95 ${color}`}>
      {children}
    </button>
  );
}
