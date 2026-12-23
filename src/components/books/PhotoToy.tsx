"use client";

import Image from "next/image";
import { motion, useAnimationControls, type TargetAndTransition } from "framer-motion";
import { useEffect, useState } from "react";
import { Burst } from "@/components/Burst";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import type { PhotoDef, PhotoMove } from "@/data/abc-photos";

/** Every move starts and ends at rest, so a tap in the middle of one simply starts it again. */
const MOVES: Record<PhotoMove, TargetAndTransition> = {
  bounce: { y: [0, 6, -34, 0, -12, 0], scaleX: [1, 1.1, 0.95, 1.1, 0.98, 1], scaleY: [1, 0.88, 1.06, 0.9, 1.02, 1] },
  roll: { x: [0, 46, -46, 0], rotate: [0, 120, -120, 0] },
  wiggle: { rotate: [0, -9, 9, -6, 6, 0], scale: [1, 1.06, 1.06, 1.04, 1.02, 1] },
  swim: { x: [0, 26, -26, 14, 0], y: [0, -10, 6, -6, 0], rotate: [0, -6, 6, -3, 0] },
  float: { y: [0, -30, -20, -28, 0], rotate: [0, 6, -6, 4, 0] },
  spin: { rotate: [0, 380, 360], scale: [1, 1.08, 1] },
  grow: { scale: [1, 0.94, 1.16, 1.12, 1] },
  hop: { y: [0, 4, -26, 0, -26, 0], scaleY: [1, 0.92, 1.04, 0.92, 1.04, 1] },
  sway: { rotate: [0, -7, 7, -4, 0], x: [0, -8, 8, -4, 0] },
};
const REST = { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 };

/**
 * A real photo on a book page that plays when tapped. The book owns the pointer (a drag turns the page), so it
 * passes taps in as `taps`; `onActivate` covers keyboards and screen readers.
 */
export function PhotoToy({ photo, emoji, label, active, taps, onActivate }: { photo: PhotoDef; emoji: string; label: string; active: boolean; taps: number; onActivate: () => void }) {
  const reduced = useAppReducedMotion();
  const controls = useAnimationControls();
  const [failed, setFailed] = useState(false);
  const shape = photo.round ? "rounded-full" : "rounded-[2rem]";

  useEffect(() => {
    if (!taps || reduced) return;
    controls.set(REST);
    void controls.start({ ...MOVES[photo.move], transition: { duration: 1.1, ease: "easeInOut" } });
  }, [taps, reduced, controls, photo.move]);

  return (
    <button
      type="button"
      data-photo
      tabIndex={active ? 0 : -1}
      aria-label={`${label}. Tap to play`}
      // Fingers and mice are handled by the book; a click without a pointer (detail 0) is a key or a screen reader.
      onClick={(e) => e.detail === 0 && onActivate()}
      className="relative aspect-square h-[min(32dvh,16rem,64dvh-9rem)] max-w-full"
    >
      <motion.span className="block h-full w-full" animate={controls}>
        <motion.span
          className={`relative block h-full w-full overflow-hidden border-[6px] border-white bg-white shadow-xl ${shape}`}
          animate={active && !reduced ? { scale: [1, 1.025, 1] } : { scale: 1 }}
          transition={active && !reduced ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
        >
          {failed ? (
            <span className="flex h-full items-center justify-center text-[6rem] leading-none" aria-hidden>{emoji}</span>
          ) : (
            <Image src={photo.src} alt="" fill sizes="16rem" loading="eager" unoptimized draggable={false} className="object-cover" onError={() => setFailed(true)} />
          )}
        </motion.span>
      </motion.span>
      <Burst trigger={taps} count={8} spread={130} />
    </button>
  );
}
