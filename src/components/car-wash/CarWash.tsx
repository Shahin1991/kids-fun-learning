"use client";

import { AnimatePresence, motion, useAnimationControls, type TargetAndTransition, type Transition } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import { finishActivity } from "@/lib/activity";
import { audioManager } from "@/lib/audio/AudioManager";
import { ANIMALS, type TapItem } from "@/data/animals";
import { BODY, cleared, coveredCount, FACE, FOUND_AT, FRIENDS, HIDE_R, hideSpot, mudSplats, PERCH, pickChoices, SOAPS, SPARKLES, sparkleSpots, STEP_DONE, STEPS, uncovered, WHEEL_RUB, wheelAt, WHEELS, type Car, type Splat } from "@/lib/car-wash/wash";

const MODULE_ID = "car-wash";
const STAR_EVERY = 2;
const LOW_W = 80;
const LOW_H = 48;
/** How long the car takes to drive in and stop */
const DRIVE_MS = 1000;
const INK = "#33303b";
/** No rubbing for this long: the sponge hops and the line is said again */
const IDLE_MS = 9000;
/** The shine step finishes by itself after this long, so nobody is ever stuck */
const SHINE_MAX_MS = 14000;

type Phase = "pick" | "arrive" | "scrub" | "rinse" | "lever" | "brush" | "shine" | "leave";
type Mood = "muddy" | "giggle" | "happy";

/** A muddy car waiting to be picked, with the friend hiding in its mud. The same car then drives in. */
interface Visit {
  car: Car;
  splats: Splat[];
  friend: TapItem;
  spot: Splat;
}
const muddy = (car: Car): Visit => {
  const spot = hideSpot(car.kind);
  const id = FRIENDS[Math.floor(Math.random() * FRIENDS.length)];
  return { car, splats: [...mudSplats(car.kind), spot], friend: ANIMALS.find((a) => a.id === id)!, spot };
};
const lineUp = (last: Car | null): Visit[] => pickChoices(last).map(muddy);
/** With nothing pressed at the end, the car says goodbye by itself after this long */
const LEAVE_MS = 12000;
/** A found friend's call and line get this long before the next instruction */
const FRIEND_LINE_MS = 2600;
/** A finished step waits for the finger to lift, or to rest this long, before the tool changes */
const REST_MS = 1500;
/** The big machine: brushes sweep the car, then the dryer blows. Both start with one pull of the lever. */
const BRUSH_MS = 3000;
const DRY_MS = 1500;
/** Nobody pulled the lever: ask again, then pull it for them */
const LEVER_ASK_MS = 7000;
const LEVER_AUTO_MS = 14000;
const LEVER_LINE = "Pull, pull, pull!";
/** The car box is as big as the bay allows. Widths are in units of the bay, so it fits any screen (see the bay's container). */
const CAR_W = "min(106cqw, calc((100cqh - 3.5rem) * 1.667))";
/** Road left under the car: about a third of the spare height, so a tall bay doesn't leave it at the very bottom */
const CAR_GAP = `max(0.25rem, calc((100cqh - 2rem - ${CAR_W} * 0.6) * 0.3))`;
const PICK_LINE = "Which car shall we wash?";

/** The body: everything that bobs on the springs (the wheels and shadow stay on the ground). */
function CarBody({ car }: { car: Car }) {
  return (
    <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" aria-hidden>
      <path d={BODY[car.kind]} fill={car.color} stroke={car.trim} strokeWidth={5} strokeLinejoin="round" />
      {car.kind === "hatch" && (
        <>
          <path d="M162 70 L178 62 L262 62 Q276 62 286 74 L310 102 L148 102 Z" fill="#cfefff" stroke={car.trim} strokeWidth={4} />
          <line x1={226} y1={62} x2={226} y2={102} stroke={car.trim} strokeWidth={5} />
          <line x1={226} y1={106} x2={226} y2={160} stroke={car.trim} strokeWidth={3} opacity={0.6} />
        </>
      )}
      {car.kind === "pickup" && (
        <>
          <path d="M182 60 L262 60 Q274 60 282 72 L304 102 L182 102 Z" fill="#cfefff" stroke={car.trim} strokeWidth={4} />
          <line x1={170} y1={112} x2={170} y2={160} stroke={car.trim} strokeWidth={4} />
        </>
      )}
      {car.kind === "bus" &&
        [50, 104, 158, 212, 266].map((x) => <rect key={x} x={x} y={58} width={42} height={44} rx={8} fill="#cfefff" stroke={car.trim} strokeWidth={4} />)}
      {car.kind === "bus" && <path d="M326 58 L350 58 Q366 60 368 84 L368 102 L326 102 Z" fill="#cfefff" stroke={car.trim} strokeWidth={4} />}
      {car.deco === "fire" && (
        <>
          {/* A ladder along the roof, a siren light and a hose reel */}
          <rect x={52} y={26} width={250} height={12} rx={3} fill="#d9dde6" stroke={car.trim} strokeWidth={3} />
          {[72, 100, 128, 156, 184, 212, 240, 268].map((x) => <line key={x} x1={x} y1={26} x2={x} y2={38} stroke={car.trim} strokeWidth={3} />)}
          <rect x={330} y={26} width={26} height={14} rx={6} fill="#4dc3ff" stroke={car.trim} strokeWidth={3} />
          <circle cx={150} cy={134} r={20} fill="#ffd93d" stroke={car.trim} strokeWidth={4} />
          <circle cx={150} cy={134} r={8} fill={car.trim} />
        </>
      )}
      {car.deco === "police" && (
        <>
          {/* A light bar on the roof and a blue door stripe */}
          <rect x={196} y={38} width={34} height={14} rx={5} fill="#ff4d4d" stroke={car.trim} strokeWidth={3} />
          <rect x={230} y={38} width={34} height={14} rx={5} fill="#4d8dff" stroke={car.trim} strokeWidth={3} />
          <rect x={40} y={130} width={320} height={12} fill={car.trim} opacity={0.85} />
          <path d="M214 130 l8 -10 l8 10 z" fill="#ffd93d" />
        </>
      )}
      <rect x={car.kind === "bus" ? 360 : 358} y={124} width={16} height={14} rx={5} fill="#fff6b0" stroke={car.trim} strokeWidth={3} />
      <rect x={22} y={156} width={358} height={14} rx={7} fill={car.trim} />
    </svg>
  );
}

const NO_TURNS = [0, 0];
/** Mud caked on a wheel, around its centre */
const WHEEL_MUD = [[-14, -14, 11], [13, -11, 12], [15, 13, 10], [-10, 16, 12], [0, 0, 9]];

/** `turns` counts how often each wheel has been flicked round; `dirt` (0..1) is the mud left on it. */
function Wheels({ car, spinning, fast, reduced, turns = NO_TURNS, dirt = NO_TURNS }: { car: Car; spinning: boolean; fast: boolean; reduced: boolean; turns?: number[]; dirt?: number[] }) {
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {WHEELS[car.kind].map(([x, y], w) => (
        <motion.g
          key={x}
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          initial={{ rotate: 0 }}
          animate={spinning && !reduced ? { rotate: [0, 360] } : { rotate: 360 * (1 + turns[w]) }}
          // Stopping rolls on to a full turn and slows down, rather than snapping back
          transition={spinning && !reduced ? { repeat: Infinity, duration: fast ? 0.3 : 0.45, ease: "linear" } : { duration: reduced ? 0 : 0.5, ease: "easeOut" }}
        >
          <circle cx={x} cy={y} r={30} fill={INK} />
          <circle cx={x} cy={y} r={14} fill="#c9ccd3" />
          <rect x={x - 3} y={y - 14} width={6} height={28} fill="#8d909a" />
          <rect x={x - 14} y={y - 3} width={28} height={6} fill="#8d909a" />
          {dirt[w] > 0 && WHEEL_MUD.map(([dx, dy, mr], i) => <circle key={i} cx={x + dx} cy={y + dy} r={mr} fill={i % 2 ? "#9a6c40" : "#7a5230"} opacity={Math.min(1, dirt[w] * 1.6)} />)}
        </motion.g>
      ))}
    </svg>
  );
}

/** Eyes that blink and follow the sponge, and a mouth that goes from worried to giggly to proud. Drawn over the mud so the child always sees it. */
function CarFace({ car, mood, look, glint, reduced }: { car: Car; mood: Mood; look: { x: number; y: number } | null; glint: boolean; reduced: boolean }) {
  const { eyes, r, mouth } = FACE[car.kind];
  const [mx, my] = mouth;
  const clip = `body-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <path d={BODY[car.kind]} />
        </clipPath>
      </defs>
      {glint && !reduced && (
        <motion.g clipPath={`url(#${clip})`} initial={{ x: -120 }} animate={{ x: 520 }} transition={{ duration: 0.9, delay: 0.15, repeat: 1, repeatDelay: 0.5, ease: "easeInOut" }}>
          <polygon points="0,0 46,0 -14,240 -60,240" fill="#fff" opacity={0.65} />
          <polygon points="64,0 78,0 18,240 4,240" fill="#fff" opacity={0.5} />
        </motion.g>
      )}
      {eyes.map(([x, y], i) => {
        if (mood === "giggle") {
          return <path key={i} d={`M${x - r} ${y + 3} Q${x} ${y - r * 1.2} ${x + r} ${y + 3}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
        }
        let px = r * 0.3;
        let py = 0;
        if (look) {
          const dx = look.x - x;
          const dy = look.y - y;
          const d = Math.hypot(dx, dy) || 1;
          const m = Math.min(1, d / 60) * r * 0.45;
          px = (dx / d) * m;
          py = (dy / d) * m;
        }
        return (
          <g key={i}>
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
              animate={reduced ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 3.6, times: [0, 0.92, 0.96, 1], repeat: Infinity, delay: 0.4 }}
            >
              <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={2.5} />
              <motion.circle cx={x} cy={y} r={r * 0.5} fill={INK} animate={{ x: px, y: py }} transition={{ type: "spring", stiffness: 320, damping: 22 }} />
            </motion.g>
            {mood === "muddy" && (
              // Worried brows: the inner ends lift
              <line x1={i === 0 ? x - r : x - r * 0.8} y1={i === 0 ? y - r - 2 : y - r - 8} x2={i === 0 ? x + r * 0.8 : x + r} y2={i === 0 ? y - r - 8 : y - r - 2} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            )}
          </g>
        );
      })}
      <motion.path
        key={mood}
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
        initial={reduced ? false : { scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 14 }}
        d={
          mood === "muddy"
            ? `M${mx - 9} ${my + 4} Q${mx} ${my - 5} ${mx + 9} ${my + 4}`
            : mood === "giggle"
              ? `M${mx - 11} ${my - 3} Q${mx} ${my + 16} ${mx + 11} ${my - 3} Z`
              : `M${mx - 10} ${my - 2} Q${mx} ${my + 10} ${mx + 10} ${my - 2}`
        }
        fill={mood === "giggle" ? "#7a2b3a" : "none"}
        stroke={INK}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The cars waiting outside. Tap one and it drives in. */
function CarPicker({ visits, reduced, onPick }: { visits: Visit[]; reduced: boolean; onPick: (v: Visit) => void }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div className="absolute inset-x-0 bottom-0 top-14 flex items-center justify-evenly pb-3 [@container_(orientation:portrait)]:flex-col">
      {visits.map((v, i) => (
        <motion.button
          key={`${v.car.name}-${i}`}
          type="button"
          aria-label={`Wash the ${v.car.name}`}
          onClick={() => onPick(v)}
          className="relative aspect-[400/240] w-[min(31cqw,calc((100cqh-5rem)*1.6))] rounded-3xl [@container_(orientation:portrait)]:w-[min(88cqw,calc((100cqh-5rem)*0.5))]"
          initial={reduced ? false : { x: -120, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 14, delay: i * 0.12 }}
          whileTap={reduced ? undefined : { scale: 0.92 }}
        >
          {/* Each car hops in turn: "pick me!" */}
          <motion.span className="absolute inset-0 block" animate={reduced ? undefined : { y: [0, -9, 0] }} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2.4, delay: 0.8 + i * 0.5, ease: "easeInOut" }}>
            <CarBody car={v.car} />
            <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" aria-hidden>
              <clipPath id={`${id}-${i}`}>
                <path d={BODY[v.car.kind]} />
              </clipPath>
              <g clipPath={`url(#${id}-${i})`}>
                {/* About half of the mud, so the colour still shows */}
                {v.splats.filter((_, k) => k % 2 === 0).map((s, k) => (
                  <circle key={k} cx={s.x} cy={s.y} r={s.r * 0.8} fill="#7a5230" />
                ))}
              </g>
            </svg>
            <CarFace car={v.car} mood="muddy" look={null} glint={false} reduced={reduced} />
            <Wheels car={v.car} spinning={false} fast={false} reduced dirt={[1, 1]} />
          </motion.span>
        </motion.button>
      ))}
    </div>
  );
}

const BRISTLES = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);

/** Two big fluffy brushes on arms from the ceiling: they roll across the car, past each other and back. */
function Brushes({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {[
        { a: "#ff8fb1", b: "#ffd93d", from: 20, to: 380 },
        { a: "#5cc8ff", b: "#6bcb77", from: 380, to: 20 },
      ].map(({ a, b, from, to }, k) => (
        <motion.g
          key={a}
          initial={reduced ? { x: from, y: 80, opacity: 0 } : { x: from, y: -260 }}
          animate={reduced ? { opacity: [0, 1, 1, 0] } : { x: [from, from, to, from, from], y: [-260, 80, 80, 80, -260] }}
          transition={{ duration: BRUSH_MS / 1000, times: reduced ? [0, 0.2, 0.8, 1] : [0, 0.18, 0.5, 0.82, 1], ease: "easeInOut" }}
        >
          <rect x={-7} y={-900} width={14} height={900} fill="#8d909a" />
          <motion.g initial={{ rotate: 0 }} animate={reduced ? undefined : { rotate: k ? -1440 : 1440 }} transition={{ duration: BRUSH_MS / 1000, ease: "linear" }}>
            {BRISTLES.map((t, i) => (
              <line key={i} x1={0} y1={0} x2={Math.cos(t) * 68} y2={Math.sin(t) * 68} stroke={i % 2 ? a : b} strokeWidth={16} strokeLinecap="round" />
            ))}
            <circle r={20} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={9} r={4} fill={INK} />
          </motion.g>
        </motion.g>
      ))}
    </svg>
  );
}

/** Mud flying up out of the puddle, in fixed arcs. */
const FLYING = Array.from({ length: 16 }, (_, i) => ({ dx: (i - 7.5) * 26, up: 110 + ((i * 53) % 90), r: 7 + ((i * 5) % 10) }));
function MudSplash() {
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <motion.ellipse cx={200} cy={208} rx={190} ry={16} fill="#7a5230" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.8, delay: 0.7 }} />
      {FLYING.map(({ dx, up, r }, i) => (
        <motion.circle key={i} cx={200 + dx * 0.5} cy={200} r={r} fill={i % 3 ? "#7a5230" : "#9a6c40"} initial={{ x: 0, y: 0 }} animate={{ x: dx * 0.9, y: [0, -up, 30], opacity: [1, 1, 0] }} transition={{ duration: 1, times: [0, 0.4, 1], ease: "easeOut" }} />
      ))}
    </svg>
  );
}

/** Warm wind from the dryer, streaming over the car. */
function Wind() {
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {[20, 62, 104, 146, 184].map((y, i) => (
        <motion.path
          key={y}
          d={`M0 ${y} q30 -16 60 0 t60 0 t60 0`}
          fill="none"
          stroke="#fff"
          strokeWidth={8}
          strokeLinecap="round"
          initial={{ x: 420, opacity: 0 }}
          animate={{ x: -240, opacity: [0, 0.95, 0.95, 0] }}
          transition={{ duration: 0.7, delay: i * 0.09, repeat: 1, ease: "linear" }}
        />
      ))}
    </svg>
  );
}

/** The big lever. One touch pulls it: a drag would be too hard for the youngest. */
function Lever({ pulled, nudge, reduced, onPull }: { pulled: boolean; nudge: boolean; reduced: boolean; onPull: () => void }) {
  return (
    <motion.button
      type="button"
      aria-label="Pull the lever"
      disabled={pulled}
      onPointerDown={onPull}
      onClick={(e) => e.detail === 0 && onPull()}
      className="h-28 w-40 touch-none select-none rounded-3xl bg-kid-yellow shadow-lg short:w-28"
      initial={reduced ? false : { scale: 0 }}
      animate={reduced || pulled ? { scale: 1 } : { scale: nudge ? [1, 1.18, 1] : [1, 1.06, 1] }}
      transition={reduced || pulled ? { duration: 0.2 } : { repeat: Infinity, duration: nudge ? 0.6 : 1.2, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 160 112" className="h-full w-full" aria-hidden>
        <motion.g style={{ transformOrigin: "80px 92px", transformBox: "view-box" }} initial={{ rotate: -42 }} animate={{ rotate: pulled ? 42 : reduced ? -42 : [-42, -30, -42] }} transition={pulled ? { type: "spring", stiffness: 260, damping: 12 } : { repeat: reduced ? 0 : Infinity, duration: 1.2, ease: "easeInOut" }}>
          <line x1={80} y1={92} x2={80} y2={32} stroke="#8d909a" strokeWidth={12} strokeLinecap="round" />
          <circle cx={80} cy={26} r={18} fill="#ff4d4d" stroke={INK} strokeWidth={4} />
          <circle cx={74} cy={20} r={5} fill="#fff" opacity={0.8} />
        </motion.g>
        <path d="M44 106 Q44 82 80 82 Q116 82 116 106 Z" fill="#3b82f6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </motion.button>
  );
}

/** Two eyes blink out of the mud; once the mud is rubbed off, a friend pops out and rides on the car. */
function HiddenFriend({ visit, found, reduced }: { visit: Visit; found: boolean; reduced: boolean }) {
  const { friend, spot, car } = visit;
  const [px, py] = PERCH[car.kind];
  const S = 64;
  if (!found) {
    return (
      <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <motion.g style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }} animate={reduced ? undefined : { scaleY: [0.05, 1, 1, 0.05, 1, 1, 0.05] }} transition={{ duration: 4, times: [0, 0.06, 0.4, 0.44, 0.48, 0.8, 0.86], repeat: Infinity, repeatDelay: 0.8 }}>
          {[-9, 9].map((dx) => (
            <g key={dx}>
              <circle cx={spot.x + dx} cy={spot.y} r={7} fill="#fff" stroke={INK} strokeWidth={2} />
              <circle cx={spot.x + dx} cy={spot.y + 1} r={3.2} fill={INK} />
            </g>
          ))}
        </motion.g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`A ${friend.label.toLowerCase()} was hiding!`}>
      <motion.image
        href={friend.art}
        width={S}
        height={S}
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
        initial={reduced ? false : { x: spot.x - S / 2, y: spot.y - S / 2, scale: 0.4 }}
        animate={reduced ? { x: px - S / 2, y: py - S / 2 } : { x: [spot.x - S / 2, spot.x - S / 2, px - S / 2], y: [spot.y - S / 2, spot.y - S, py - S / 2], scale: [0.4, 1.7, 1] }}
        transition={{ duration: reduced ? 0 : 1.3, times: [0, 0.45, 1], ease: "easeInOut" }}
      />
    </svg>
  );
}

/** A soap bubble in car units, and a few of them scattered around a point. */
interface Bubble {
  x: number;
  y: number;
  r: number;
  fill: string;
}
const newBubbles = (x: number, y: number, colors: readonly string[]): Bubble[] =>
  Array.from({ length: 3 }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * 26;
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 6 + Math.random() * 10, fill: colors[Math.floor(Math.random() * colors.length)] };
  });

function drawBubble(g: CanvasRenderingContext2D, b: Bubble, r: number) {
  g.fillStyle = b.fill;
  g.strokeStyle = "rgba(160,200,255,0.9)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(b.x, b.y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

/** Bubbles swell to full size over this long */
const GROW_MS = 280;
/** A droplet of the shower spray, in car units */
interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}
const GRAVITY = 900;
const RAINBOW = ["#ff6b6b", "#ff9f43", "#ffd93d", "#6bcb77", "#3b82f6", "#9b51e0"];

/** Wipes a layer along a stroke (car units). */
function wipe(g: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }, width: number) {
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = width;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(from.x, from.y);
  g.lineTo(to.x + 0.01, to.y);
  g.stroke();
}

/** A falling water drop, a rising soap bubble or a fleck of mud off a wheel, in pixels within the car box. */
interface Fx {
  id: number;
  kind: "drop" | "bubble" | "mud";
  x: number;
  y: number;
  /** Sideways drift */
  dx: number;
  size: number;
}

const newFx = (id: number, kind: Fx["kind"], x: number, y: number): Fx => ({
  id,
  kind,
  x: x + (Math.random() - 0.5) * 40,
  y,
  dx: (Math.random() - 0.5) * 50,
  size: kind === "drop" ? 1 : kind === "mud" ? 8 + Math.random() * 10 : 10 + Math.random() * 16,
});

const BURST = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * Math.PI * 2 + 0.2, d: 150 + (i % 3) * 40 }));

/** Background soap bubbles drifting up the wash bay. */
const BAY_BUBBLES = [
  { left: 6, size: 26, dur: 6, delay: 0 },
  { left: 22, size: 16, dur: 5, delay: 2.2 },
  { left: 48, size: 20, dur: 6.5, delay: 1 },
  { left: 71, size: 30, dur: 7, delay: 3.4 },
  { left: 90, size: 18, dur: 5.5, delay: 1.6 },
];

export default function CarWash() {
  const reduced = useAppReducedMotion();
  /** Cars picked so far; each pick starts a new round */
  const [count, setCount] = useState(0);
  const [visits, setVisits] = useState<Visit[]>(() => lineUp(null));
  const [visit, setVisit] = useState<Visit>(visits[0]);
  const car = visit.car;
  const [found, setFound] = useState(false);
  const foundAt = useRef<number | null>(null);
  const [soap, setSoap] = useState(0);
  const soapRef = useRef(0);
  /** Wheels: mud left on each, and how often each has been spun round by a finger */
  const [dirt, setDirt] = useState([1, 1]);
  const [turns, setTurns] = useState(NO_TURNS);
  const wheelRub = useRef([0, 0]);
  /** This round began with a jump in the puddle, not by driving in */
  const [splashed, setSplashed] = useState(false);
  const [phase, setPhase] = useState<Phase>("pick");
  const [driving, setDriving] = useState(true);
  const [held, setHeld] = useState(false);
  /** How clean the current step is (0..1), for the ring on its badge */
  const [clean, setClean] = useState(0);
  const [pointer, setPointer] = useState<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const [fx, setFx] = useState<Fx[]>([]);
  const [burst, setBurst] = useState<{ id: number; emoji: string } | null>(null);
  /** Shine step: the sparkles to tap, and whether the car is cheering that it is done */
  const [sparkles, setSparkles] = useState<{ x: number; y: number; got: boolean }[]>([]);
  const [cheer, setCheer] = useState(false);
  /** The second half of the big machine: the dryer */
  const [drying, setDrying] = useState(false);
  /** The sponge or shower hops to say "rub me" after a quiet spell */
  const [nudge, setNudge] = useState(false);
  const squash = useAnimationControls();
  const lastRub = useRef(0);
  const tier = useRef(0);
  const gotCount = useRef(0);
  const shined = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const mud = useRef<HTMLCanvasElement>(null);
  const foam = useRef<HTMLCanvasElement>(null);
  const low = useRef<HTMLCanvasElement | null>(null);
  const start = useRef({ mud: 0, foam: 0 });
  const rubbing = useRef(false);
  /** Only the first finger on the car rubs; a second finger or a resting palm is ignored. */
  const activePointer = useRef<number | null>(null);
  const moves = useRef(0);
  /** The last rub point (car units), so a fast swipe wipes the whole way and not just dots */
  const lastPt = useRef<{ x: number; y: number } | null>(null);
  const fxId = useRef(0);
  const spray = useRef<HTMLCanvasElement>(null);
  /** Bubbles still swelling, and spray droplets in flight (drawn by one animation loop) */
  const growing = useRef<(Bubble & { t0: number })[]>([]);
  const drops = useRef<Drop[]>([]);
  const pointerRef = useRef<{ cx: number; cy: number } | null>(null);
  /** Distance rubbed since the last squeak, so the sound follows the finger */
  const sndDist = useRef(0);
  const leaveFn = useRef<(() => void) | null>(null);
  /** The step is done, but the finger is still rubbing: keep the tool until it lifts */
  const stepDone = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const working = phase === "scrub" || phase === "rinse";
  // A quiet spell while scrubbing or rinsing: hop the tool and say the line again
  useEffect(() => {
    if (!working) return;
    lastRub.current = performance.now();
    const id = setInterval(() => {
      if (performance.now() - lastRub.current < IDLE_MS) return;
      lastRub.current = performance.now();
      setNudge(true);
      audioManager.speak(STEPS[phaseRef.current === "rinse" ? 1 : 0].say);
    }, 1000);
    return () => clearInterval(id);
  }, [working]);
  // Ask which car to wash, and ask again after a quiet spell
  useEffect(() => {
    if (phase !== "pick") return;
    const ask = () => audioManager.speak(PICK_LINE);
    const first = setTimeout(ask, 500);
    const again = setInterval(ask, IDLE_MS + 3000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [phase]);
  // A quiet spell while shining: make the sparkles bounce and say what to do
  const lastShineTap = useRef(0);
  useEffect(() => {
    if (phase !== "shine") return;
    lastShineTap.current = performance.now();
    const id = setInterval(() => {
      if (performance.now() - lastShineTap.current < IDLE_MS) return;
      lastShineTap.current = performance.now();
      setNudge(true);
      audioManager.speak("Tap the sparkles!");
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);
  // One animation loop while scrubbing or rinsing: swelling bubbles on the foam layer, spray droplets above the car
  useEffect(() => {
    if (!working) return;
    let raf = 0;
    let last = 0;
    const sprayEl = spray.current;
    const body = new Path2D(BODY[car.kind]);
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const fc = foam.current;
      if (fc && growing.current.length) {
        const g = fc.getContext("2d")!;
        g.save();
        g.scale(fc.width / 400, fc.width / 400);
        g.clip(body);
        growing.current = growing.current.filter((b) => {
          // A pointer event can be stamped a hair after the frame that draws it, so never go below 0
          const a = Math.max(0, Math.min(1, (now - b.t0) / GROW_MS));
          drawBubble(g, b, b.r * (1 - Math.pow(1 - a, 3)));
          return a < 1;
        });
        g.restore();
      }
      const sc = spray.current;
      if (sc) {
        const g = sc.getContext("2d")!;
        g.clearRect(0, 0, sc.width, sc.height);
        const pt = pointerRef.current;
        if (phaseRef.current === "rinse" && rubbing.current && pt && !reduced) {
          // A fan of water from the shower head, arcing down onto the finger
          const nx = Math.min(360, pt.cx + 50);
          const ny = pt.cy - 100;
          for (let i = 0; i < 3; i++) {
            const T = 0.35 + Math.random() * 0.1;
            const tx = pt.cx + (Math.random() - 0.5) * 36;
            const ty = pt.cy + (Math.random() - 0.5) * 12;
            drops.current.push({ x: nx, y: ny, vx: (tx - nx) / T, vy: (ty - ny) / T - 0.5 * GRAVITY * T, life: 1 });
          }
        }
        const k = sc.width / 400;
        drops.current = drops.current.filter((d) => {
          d.x += d.vx * dt;
          d.vy += GRAVITY * dt;
          d.y += d.vy * dt;
          d.life -= dt / 0.4;
          if (d.life <= 0 || d.y > 240) return false;
          g.fillStyle = `rgba(110,196,255,${Math.min(1, d.life + 0.3) * 0.85})`;
          g.beginPath();
          g.arc(d.x * k, d.y * k, 4 * k, 0, Math.PI * 2);
          g.fill();
          return true;
        });
        drops.current = drops.current.slice(-120);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      growing.current = [];
      drops.current = [];
      sprayEl?.getContext("2d")?.clearRect(0, 0, sprayEl.width, sprayEl.height);
    };
  }, [working, car, reduced]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  /** Every timer belongs to one car: call this when its turn ends, or an old timer would finish the next car's wash. */
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const scale = () => (mud.current ? mud.current.width / 400 : 1);

  const measure = (c: HTMLCanvasElement) => {
    low.current ??= Object.assign(document.createElement("canvas"), { width: LOW_W, height: LOW_H });
    const g = low.current.getContext("2d", { willReadFrequently: true })!;
    g.clearRect(0, 0, LOW_W, LOW_H);
    g.drawImage(c, 0, 0, LOW_W, LOW_H);
    const rgba = g.getImageData(0, 0, LOW_W, LOW_H).data;
    const alpha = new Uint8Array(LOW_W * LOW_H);
    for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3];
    return alpha;
  };

  const celebrate = (emoji: string) => {
    if (reduced) return;
    const id = ++fxId.current;
    setBurst({ id, emoji });
    later(() => setBurst((b) => (b?.id === id ? null : b)), 1400);
  };

  // A new, muddy car drives in
  useEffect(() => {
    if (!count) return;
    clearTimers();
    const el = box.current;
    const m = mud.current;
    const f = foam.current;
    if (!el || !m || !f) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(el.clientWidth * dpr);
    const h = Math.round((w * 240) / 400);
    for (const c of [m, f, spray.current]) {
      if (!c) continue;
      c.width = w;
      c.height = h;
      c.getContext("2d")!.clearRect(0, 0, w, h);
    }
    const k = w / 400;
    const g = m.getContext("2d")!;
    g.save();
    g.scale(k, k);
    g.clip(new Path2D(BODY[car.kind]));
    for (const s of visit.splats) {
      g.fillStyle = "#7a5230";
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#9a6c40";
      g.beginPath();
      g.arc(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.35, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    start.current.mud = coveredCount(measure(m));
    stepDone.current = false;
    foundAt.current = null;
    wheelRub.current = [0, 0];
    rubbing.current = false;
    activePointer.current = null;
    pointerRef.current = null;
    tier.current = 0;
    growing.current = [];
    drops.current = [];
    leaveFn.current = null;
    gotCount.current = 0;
    shined.current = false;
    later(() => setDriving(false), reduced ? 0 : DRIVE_MS);
    later(
      () => {
        phaseRef.current = "scrub";
        setPhase("scrub");
        audioManager.speak(`Oh no, a muddy ${car.name}! ${STEPS[0].say}`);
      },
      reduced ? 300 : 1600,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one setup per car
  }, [count]);

  const local = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, cx: ((e.clientX - r.left) / r.width) * 400, cy: ((e.clientY - r.top) / r.width) * 400 };
  };

  const spawn = (kind: Fx["kind"], x: number, y: number) => {
    if (reduced) return;
    const id = ++fxId.current;
    setFx((all) => [...all.slice(-24), newFx(id, kind, x, y)]);
  };

  /** A wheel spins under the finger and flings its mud off */
  const rubWheel = (w: number, dist: number, x: number, y: number) => {
    const was = wheelRub.current[w];
    const now = was + dist;
    wheelRub.current[w] = now;
    if (was < WHEEL_RUB) {
      setDirt((all) => all.map((d, i) => (i === w ? Math.max(0, 1 - now / WHEEL_RUB) : d)));
      spawn("mud", x, y);
      if (now >= WHEEL_RUB) audioManager.playBell(784);
    }
    // One turn for every so much rubbing, for as long as they like
    if (Math.floor(now / 45) > Math.floor(was / 45)) setTurns((all) => all.map((t, i) => (i === w ? t + 1 : t)));
  };

  const rub = (e: React.PointerEvent) => {
    if (activePointer.current !== null && e.pointerId !== activePointer.current) return;
    const p = local(e);
    setPointer(p);
    pointerRef.current = p;
    const ph = phaseRef.current;
    if (!rubbing.current || (ph !== "scrub" && ph !== "rinse")) return;
    lastRub.current = e.timeStamp;
    if (nudge) setNudge(false);
    const k = scale();
    const from = lastPt.current ?? { x: p.cx, y: p.cy };
    const dist = Math.hypot(p.cx - from.x, p.cy - from.y);
    sndDist.current += dist;
    moves.current++;
    if (ph === "scrub") {
      const g = mud.current!.getContext("2d")!;
      g.save();
      g.scale(k, k);
      wipe(g, from, { x: p.cx, y: p.cy }, 60);
      g.restore();
      const w = wheelAt(car.kind, p.cx, p.cy);
      if (w >= 0 && dist > 0) rubWheel(w, dist, p.x, p.y);
      // Soap bubbles swell up where the sponge goes (all at once when motion is reduced)
      const steps = Math.max(1, Math.round(dist / 22));
      const made: Bubble[] = [];
      for (let i = 1; i <= steps; i++) made.push(...newBubbles(from.x + ((p.cx - from.x) * i) / steps, from.y + ((p.cy - from.y) * i) / steps, SOAPS[soapRef.current].colors));
      if (reduced) {
        const fg = foam.current!.getContext("2d")!;
        fg.save();
        fg.scale(k, k);
        fg.clip(new Path2D(BODY[car.kind]));
        made.forEach((b) => drawBubble(fg, b, b.r));
        fg.restore();
      } else {
        growing.current = [...growing.current, ...made.map((b) => ({ ...b, t0: e.timeStamp }))].slice(-150);
      }
      if (moves.current % 5 === 0) spawn("bubble", p.x, p.y - 20);
      if (sndDist.current > 60) {
        sndDist.current = 0;
        audioManager.playSfx("scrub", Math.min(1, 0.4 + dist / 40));
      }
    } else {
      const g = foam.current!.getContext("2d")!;
      g.save();
      g.scale(k, k);
      wipe(g, from, { x: p.cx, y: p.cy }, 72);
      g.restore();
      if (moves.current % 2 === 0) spawn("drop", p.x - 10, p.y + 18);
      if (sndDist.current > 80) {
        sndDist.current = 0;
        audioManager.playSfx("hiss", Math.min(1, 0.35 + dist / 60));
      }
      if (moves.current % 6 === 0) audioManager.playPop(moves.current);
    }
    lastPt.current = { x: p.cx, y: p.cy };
    if (moves.current % 8 === 0) progress(e.timeStamp);
  };

  /** A little squash and wobble each time the car gets another quarter cleaner */
  const cheerTier = (f: number) => {
    const t = Math.floor(f * 4);
    if (t <= tier.current) return;
    tier.current = t;
    if (reduced) return;
    void squash.start({ scaleX: [1, 1.05, 0.97, 1], scaleY: [1, 0.93, 1.04, 1], rotate: [0, -1.5, 1.2, 0], transition: { duration: 0.45, ease: "easeOut" } });
  };

  /** Rinse is done: one pull of the lever starts the brushes (it pulls itself if they wander off) */
  const startLever = () => {
    phaseRef.current = "lever";
    setPhase("lever");
    setHeld(false);
    setNudge(false);
    setDrying(false);
    rubbing.current = false;
    later(() => phaseRef.current === "lever" && audioManager.speak(LEVER_LINE), 700);
    later(() => {
      if (phaseRef.current !== "lever") return;
      setNudge(true);
      audioManager.speak(LEVER_LINE);
    }, LEVER_ASK_MS);
    later(pullLever, LEVER_AUTO_MS);
  };

  const pullLever = () => {
    if (phaseRef.current !== "lever") return;
    phaseRef.current = "brush";
    setPhase("brush");
    setNudge(false);
    audioManager.playSfx("knock");
    // Swish, swish... then the wind
    for (let t = 450; t < BRUSH_MS - 400; t += 260) later(() => audioManager.playSfx("scrub", 0.5), t);
    later(() => {
      setDrying(true);
      audioManager.playSfx("whoosh", 0.7);
      later(() => audioManager.playSfx("whoosh", 0.7), 500);
    }, BRUSH_MS);
    later(startShine, BRUSH_MS + DRY_MS);
  };

  /** The car is dry: the child taps the sparkles to make it shine (it finishes by itself if they wander off) */
  const startShine = () => {
    phaseRef.current = "shine";
    setPhase("shine");
    setHeld(false);
    rubbing.current = false;
    gotCount.current = 0;
    shined.current = false;
    setSparkles(sparkleSpots().map((p) => ({ ...p, got: false })));
    audioManager.speak("Now make it shine! Tap the sparkles!");
    later(finishShine, SHINE_MAX_MS);
  };

  const tapSparkle = (i: number, at: number) => {
    if (shined.current) return;
    lastShineTap.current = at;
    setNudge(false);
    setSparkles((all) => all.map((sp, j) => (j === i ? { ...sp, got: true } : sp)));
    gotCount.current++;
    audioManager.playBell(523 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(gotCount.current - 1, SPARKLES - 1)] / 12));
    if (gotCount.current >= SPARKLES) finishShine();
  };

  const finishShine = () => {
    if (shined.current) return;
    shined.current = true;
    setCheer(true);
    celebrate("⭐");
    const n = count;
    // A star round plays the jingle with its celebration
    if (n % STAR_EVERY !== 0) audioManager.play("reward");
    audioManager.speak(`Sparkly clean! Beep beep! Thank you!`);
    if (n % STAR_EVERY === 0) void finishActivity(MODULE_ID, { score: n });
    // The child can beep the horn to drive off; otherwise the car leaves by itself
    const leave = () => {
      if (!leaveFn.current) return;
      leaveFn.current = null;
      clearTimers();
      setPhase("leave");
      setDriving(true);
      audioManager.playSfx("whoosh", 0.6);
      later(() => {
        setVisits(lineUp(car));
        setPhase("pick");
      }, reduced ? 300 : 1400);
    };
    leaveFn.current = leave;
    later(leave, LEAVE_MS);
  };

  const findFriend = (at: number) => {
    if (foundAt.current !== null) return;
    foundAt.current = at;
    setFound(true);
    audioManager.playPop(1);
    audioManager.playAnimal(visit.friend.sound, `${visit.friend.label}. ${visit.friend.phrase}`);
  };

  /** `at` is the time of the rub that caused the check */
  const progress = (at: number) => {
    const ph = phaseRef.current;
    if (stepDone.current) {
      if (!rubbing.current) nextStep(at);
      return;
    }
    if (ph === "scrub") {
      const alpha = measure(mud.current!);
      const f = cleared(start.current.mud, alpha);
      // The step can finish with a little mud left, so a friend never stays stuck in it
      if (f >= STEP_DONE || uncovered(alpha, LOW_W, LOW_H, visit.spot, HIDE_R) >= FOUND_AT) findFriend(at);
      setClean(f / STEP_DONE);
      audioManager.playNote(Math.min(9, Math.floor(f * 10)));
      cheerTier(f);
      if (f < STEP_DONE) return;
      mud.current!.getContext("2d")!.clearRect(0, 0, mud.current!.width, mud.current!.height);
      endStep(at);
    } else if (ph === "rinse") {
      const f = cleared(start.current.foam, measure(foam.current!));
      setClean(f / STEP_DONE);
      audioManager.playNote(Math.min(9, Math.floor(f * 10)));
      cheerTier(f);
      if (f < STEP_DONE) return;
      foam.current!.getContext("2d")!.clearRect(0, 0, foam.current!.width, foam.current!.height);
      endStep(at);
    }
  };

  /** Cheer straight away, but never swap the tool under a rubbing finger */
  const endStep = (at: number) => {
    stepDone.current = true;
    celebrate("🫧");
    audioManager.play("success");
    if (rubbing.current) whenResting();
    else nextStep(at);
  };

  /** A finger (or a palm) left lying still must not hold the game up */
  const whenResting = () => {
    const seen = moves.current;
    later(() => {
      if (!stepDone.current) return;
      if (moves.current === seen) nextStep(lastRub.current + REST_MS);
      else whenResting();
    }, REST_MS);
  };

  const nextStep = (at: number) => {
    stepDone.current = false;
    if (phaseRef.current === "rinse") {
      startLever();
      return;
    }
    start.current.foam = coveredCount(measure(foam.current!));
    phaseRef.current = "rinse";
    setPhase("rinse");
    // Wheels that were missed give themselves a spin and come clean too
    setTurns((all) => all.map((t, i) => (wheelRub.current[i] < WHEEL_RUB ? t + 2 : t)));
    setDirt(NO_TURNS);
    setClean(0);
    // Let a friend found a moment ago finish its line first
    const wait = FRIEND_LINE_MS - (at - (foundAt.current ?? 0));
    if (wait > 0) later(() => phaseRef.current === "rinse" && audioManager.speak(STEPS[1].say), wait);
    else audioManager.speak(STEPS[1].say);
  };

  const pickSoap = (i: number) => {
    soapRef.current = i;
    setSoap(i);
    audioManager.playPop(i);
  };

  const pick = (v: Visit) => {
    if (phaseRef.current !== "pick") return;
    audioManager.playSfx("horn", 0.5);
    startRound(v, false);
  };

  /** "Oh no, dirty again!": the clean car jumps in the puddle and the wash starts over */
  const jumpInPuddle = () => {
    if (!leaveFn.current) return;
    leaveFn.current = null;
    audioManager.playSfx("plunk");
    audioManager.playPop(0);
    startRound(muddy(car), true);
  };

  const startRound = (v: Visit, splash: boolean) => {
    phaseRef.current = "arrive";
    setVisit(v);
    setSplashed(splash);
    setDirt([1, 1]);
    setTurns(NO_TURNS);
    setPhase("arrive");
    setDriving(!splash);
    setClean(0);
    setFound(false);
    setSparkles([]);
    setCheer(false);
    setNudge(false);
    setHeld(false);
    setPointer(null);
    setBurst(null);
    setFx([]);
    setCount((n) => n + 1);
  };

  const tool = phase === "rinse" ? STEPS[1].tool : STEPS[0].tool;
  const mood: Mood = (working && held) || phase === "brush" || (phase === "arrive" && splashed) ? "giggle" : phase === "arrive" || phase === "scrub" ? "muddy" : "happy";

  // The whole car: drive in, hop for joy, then wind up and zoom off
  let carMove: TargetAndTransition = { x: "0%" };
  let carTween: Transition = { duration: 1, ease: [0.22, 1, 0.36, 1] };
  if (reduced) carTween = { duration: 0 };
  else if (phase === "arrive" && splashed) {
    // Up out of the puddle, and down with a wobble
    carMove = { x: "0%", y: [0, -46, 0, -10, 0], rotate: [0, -5, 3, -1, 0], scaleY: [0.86, 1.06, 0.9, 1.02, 1] };
    carTween = { duration: 1, times: [0, 0.35, 0.65, 0.82, 1], ease: "easeOut" };
  }
  else if (cheer && phase !== "leave") {
    carMove = { x: "0%", y: [0, 0, -26, 0, 0], scaleY: [1, 0.86, 1.1, 0.94, 1], scaleX: [1, 1.08, 0.94, 1.05, 1] };
    carTween = { duration: 0.7, times: [0, 0.2, 0.5, 0.8, 1], repeat: 2, repeatDelay: 0.15, ease: "easeOut" };
  } else if (phase === "leave") {
    carMove = { x: ["0%", "-6%", "130%"], scaleX: [1, 0.92, 1.12] };
    carTween = { duration: 1.3, times: [0, 0.3, 1], ease: ["easeOut", "easeIn"] };
  }

  // The body on its springs: bounce while driving, nod on the brakes, giggle while being scrubbed, breathe while waiting
  let bodyMove: TargetAndTransition = { y: 0, rotate: 0, scaleY: 1 };
  let bodyTween: Transition = { duration: 0.3 };
  if (!reduced) {
    if (driving) {
      bodyMove = { y: [0, -4, 0], rotate: 0, scaleY: 1 };
      bodyTween = { y: { repeat: Infinity, duration: 0.26, ease: "easeInOut" } };
    } else if (phase === "arrive") {
      bodyMove = { y: 0, rotate: [0, 3, -1.2, 0], scaleY: 1 };
      bodyTween = { rotate: { duration: 0.6, ease: "easeOut" } };
    } else if ((working && held) || phase === "brush") {
      bodyMove = { y: 0, rotate: [-0.7, 0.7, -0.7], scaleY: 1 };
      bodyTween = { rotate: { repeat: Infinity, duration: 0.24 } };
    } else if (working) {
      bodyMove = { y: 0, rotate: 0, scaleY: [1, 1.015, 1] };
      bodyTween = { scaleY: { repeat: Infinity, duration: 2.4, ease: "easeInOut" } };
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-3 short:flex-row">
      <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 to-sky-100 shadow-inner [container-type:size] short:h-full dark:from-sky-900 dark:to-slate-800">
        {/* wash bay: a sign, swaying curtain strips, drifting bubbles and the floor */}
        <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center justify-center bg-kid-blue text-lg font-extrabold tracking-widest text-white" aria-hidden>
          🫧 WASH 🫧
        </div>
        <div className="absolute inset-x-6 top-8 flex justify-between" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <motion.div
              key={i}
              className={`h-6 w-[7%] rounded-b-lg ${i % 2 ? "bg-sky-400/70" : "bg-kid-blue/60"}`}
              style={{ transformOrigin: "50% 0%" }}
              animate={reduced ? undefined : { rotate: working && held ? [-12, 12, -12] : [-5, 5, -5] }}
              transition={{ repeat: Infinity, duration: working && held ? 0.6 : 2.6, delay: i * 0.18, ease: "easeInOut" }}
            />
          ))}
        </div>
        {!reduced &&
          BAY_BUBBLES.map((b, i) => (
            <motion.div
              key={i}
              className="pointer-events-none absolute bottom-10 rounded-full border-2 border-white/80 bg-white/25"
              style={{ left: `${b.left}%`, width: b.size, height: b.size }}
              animate={{ y: [0, -260], x: [0, 14, -10, 6], opacity: [0, 0.9, 0.9, 0] }}
              transition={{ repeat: Infinity, duration: b.dur, delay: b.delay, ease: "easeOut" }}
              aria-hidden
            />
          ))}
        <div className="absolute inset-x-0 bottom-0 bg-slate-300 dark:bg-slate-600" style={{ height: `calc(${CAR_GAP} + ${CAR_W} * 0.12)` }} aria-hidden />
        {phase === "pick" ? (
          <CarPicker visits={visits} reduced={reduced} onPick={pick} />
        ) : (
        <motion.div
          key={count}
          ref={box}
          className="absolute aspect-[400/240] touch-none select-none"
          style={{ transformOrigin: "50% 85%", width: CAR_W, bottom: CAR_GAP, left: `calc((100cqw - ${CAR_W}) / 2)` }}
          initial={reduced || splashed ? false : { x: "-120%" }}
          animate={carMove}
          transition={carTween}
          onPointerDown={(e) => {
            if (activePointer.current !== null) return;
            activePointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            rubbing.current = true;
            lastPt.current = null;
            if (working) setHeld(true);
            rub(e);
          }}
          onPointerMove={rub}
          onPointerUp={(e) => {
            if (e.pointerId !== activePointer.current) return;
            activePointer.current = null;
            rubbing.current = false;
            setHeld(false);
            if (working) progress(e.timeStamp);
          }}
          onPointerCancel={(e) => {
            if (e.pointerId !== activePointer.current) return;
            activePointer.current = null;
            rubbing.current = false;
            setHeld(false);
            if (working) progress(e.timeStamp);
          }}
          onPointerLeave={() => {
            setPointer(null);
            pointerRef.current = null;
          }}
          role="img"
          aria-label={`A ${car.name} to wash. Rub it clean.`}
        >
          <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" aria-hidden>
            <ellipse cx={200} cy={206} rx={185} ry={12} fill="#000" opacity={0.15} />
          </svg>
          <motion.div className="absolute inset-0" style={{ transformOrigin: "60% 75%" }} animate={bodyMove} transition={bodyTween}>
            <motion.div className="absolute inset-0" style={{ transformOrigin: "50% 90%" }} animate={squash}>
            <CarBody car={car} />
            <canvas ref={mud} className="pointer-events-none absolute inset-0 h-full w-full" />
            <canvas ref={foam} className="pointer-events-none absolute inset-0 h-full w-full" />
            <canvas ref={spray} className="pointer-events-none absolute inset-0 h-full w-full" />
            {(phase === "scrub" || found) && <HiddenFriend visit={visit} found={found} reduced={reduced} />}
            <CarFace car={car} mood={mood} look={pointer && { x: pointer.cx, y: pointer.cy }} glint={phase === "shine"} reduced={reduced} />
            </motion.div>
          </motion.div>
          <Wheels car={car} spinning={driving} fast={phase === "leave"} reduced={reduced} turns={turns} dirt={dirt} />
          {driving &&
            !reduced &&
            [0, 1, 2].map((i) => (
              // Exhaust puffs from the back of the car
              <motion.span
                key={i}
                className="pointer-events-none absolute left-0 top-[58%] text-3xl"
                initial={{ x: 0, scale: 0.4, opacity: 0 }}
                animate={{ x: -60, y: -14, scale: 1.4, opacity: [0, 0.9, 0] }}
                transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.23, ease: "easeOut" }}
                aria-hidden
              >
                💨
              </motion.span>
            ))}
          {!reduced && phase === "shine" && (
            // A rainbow arches over the clean car, then fades
            <svg viewBox="0 0 400 240" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              {RAINBOW.map((c, i) => {
                const r = 178 - i * 9;
                return (
                  <motion.path
                    key={c}
                    d={`M${200 - r} 172 A${r} ${r} 0 0 1 ${200 + r} 172`}
                    stroke={c}
                    strokeWidth={9}
                    strokeLinecap="round"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0.85 }}
                    animate={{ pathLength: 1, opacity: [0.85, 0.85, 0] }}
                    transition={{ pathLength: { duration: 0.9, delay: i * 0.08, ease: "easeOut" }, opacity: { duration: 3, times: [0, 0.7, 1], delay: 0.5 } }}
                  />
                );
              })}
            </svg>
          )}
          {phase === "shine" &&
            sparkles.map((sp, i) => (
              <motion.button
                key={i}
                type="button"
                aria-label={sp.got ? "Shiny" : "Tap the sparkle"}
                tabIndex={sp.got ? -1 : 0}
                className="absolute flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-5xl"
                style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (!sp.got) tapSparkle(i, e.timeStamp);
                }}
                initial={reduced ? false : { scale: 0 }}
                animate={sp.got ? { scale: reduced ? 0 : [1, 1.8, 0], opacity: [1, 1, 0], rotate: 90 } : reduced ? { scale: 1 } : { scale: nudge ? [1, 1.45, 1] : [1, 1.2, 1], rotate: [0, 12, -12, 0] }}
                transition={sp.got ? { duration: 0.45 } : { repeat: Infinity, duration: 1.4, delay: i * 0.17, ease: "easeInOut" }}
              >
                {sp.got && reduced ? "" : "✨"}
              </motion.button>
            ))}
          {phase === "arrive" && splashed && !reduced && <MudSplash />}
          {phase === "brush" && !drying && <Brushes reduced={reduced} />}
          {phase === "brush" && drying && !reduced && <Wind />}
          <AnimatePresence>
            {fx.map((d) =>
              d.kind === "drop" ? (
                <motion.span
                  key={d.id}
                  className="pointer-events-none absolute -translate-x-1/2 text-2xl"
                  style={{ left: d.x, top: d.y }}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: d.dx * 0.5, y: 120, scale: 0.7, opacity: 0 }}
                  // Ease-in reads as gravity
                  transition={{ duration: 0.75, ease: [0.55, 0, 1, 0.45] }}
                  onAnimationComplete={() => setFx((all) => all.filter((x) => x.id !== d.id))}
                  aria-hidden
                >
                  💧
                </motion.span>
              ) : d.kind === "mud" ? (
                <motion.span
                  key={d.id}
                  className="pointer-events-none absolute rounded-full bg-[#7a5230]"
                  style={{ left: d.x, top: d.y, width: d.size, height: d.size }}
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: d.dx * 3, y: [0, -50, 40], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  onAnimationComplete={() => setFx((all) => all.filter((x) => x.id !== d.id))}
                  aria-hidden
                />
              ) : (
                <motion.span
                  key={d.id}
                  className="pointer-events-none absolute rounded-full border-2 border-sky-300/90 bg-white/60"
                  style={{ left: d.x, top: d.y, width: d.size, height: d.size }}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                  animate={{ x: [0, d.dx, -d.dx / 2], y: -80, scale: [0.3, 1, 1.15], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                  onAnimationComplete={() => setFx((all) => all.filter((x) => x.id !== d.id))}
                  aria-hidden
                />
              ),
            )}
          </AnimatePresence>
          {working && pointer && (
            <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pointer.x, top: pointer.y }} aria-hidden>
              <motion.span
                className="block text-6xl drop-shadow"
                animate={reduced ? undefined : held ? { rotate: [-14, 14, -14], scale: 0.9 } : nudge ? { y: [0, -22, 0], rotate: [0, -12, 12, 0], scale: 1 } : { rotate: 0, scale: 1 }}
                transition={held ? { rotate: { repeat: Infinity, duration: 0.22 }, scale: { type: "spring", stiffness: 500, damping: 15 } } : nudge ? { repeat: Infinity, duration: 0.8, ease: "easeInOut" } : { type: "spring", stiffness: 400, damping: 12 }}
              >
                {tool}
              </motion.span>
            </span>
          )}
          {working && !pointer && (
            <motion.span
              className="pointer-events-none absolute left-1/2 top-1/2 text-6xl drop-shadow"
              animate={reduced ? undefined : { x: [-40, 40, -40], y: [-10, 10, -10], rotate: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
              aria-hidden
            >
              {tool}
            </motion.span>
          )}
        </motion.div>
        )}
        {burst &&
          BURST.map(({ a, d }, i) => (
            <motion.span
              key={`${burst.id}-${i}`}
              className="pointer-events-none absolute left-1/2 top-1/2 text-3xl"
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ x: [0, Math.cos(a) * d], y: [0, Math.sin(a) * d * 0.55 - 20, Math.sin(a) * d * 0.55 + 50], scale: [0, 1.3, 0.8], opacity: [1, 1, 0], rotate: i % 2 ? 120 : -120 }}
              transition={{ duration: 1.2, times: [0, 0.45, 1], ease: "easeOut" }}
              aria-hidden
            >
              {burst.emoji}
            </motion.span>
          ))}
      </div>
      {/* The shelf: one thing at a time, in the same place, so the bay never changes size */}
      <div className="flex h-28 shrink-0 items-center justify-center short:h-full short:w-32">
      {phase === "lever" || phase === "brush" ? (
        <Lever pulled={phase === "brush"} nudge={nudge} reduced={reduced} onPull={pullLever} />
      ) : phase === "scrub" ? (
        <div className="flex items-center gap-3 short:flex-col short:gap-2" role="group" aria-label="Soaps">
          {SOAPS.map((sp, i) => (
            <button
              key={sp.id}
              type="button"
              aria-label={sp.label}
              aria-pressed={soap === i}
              className="touch-none rounded-full"
              onPointerDown={() => pickSoap(i)}
              onClick={(e) => e.detail === 0 && pickSoap(i)}
            >
              <StepBadge state={soap === i ? "now" : "choice"} fill={clean} reduced={reduced}>
                <SoapBottle id={sp.id} colors={sp.colors} />
              </StepBadge>
            </button>
          ))}
        </div>
      ) : phase === "shine" && cheer ? (
        <div className="flex items-center gap-3 short:flex-col">
              <motion.button
          type="button"
          initial={reduced ? false : { scale: 0 }}
          animate={reduced ? { scale: 1 } : { scale: [1, 1.1, 1] }}
          transition={reduced ? { type: "spring", stiffness: 500, damping: 14 } : { repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          className="min-h-touch rounded-full bg-kid-orange px-5 py-3 text-2xl sm:px-8 sm:text-3xl font-extrabold text-white shadow-lg short:px-2 short:text-xl active:scale-95"
          onClick={() => {
            audioManager.playSfx("horn");
            leaveFn.current?.();
          }}
        >
          📯 Beep beep!
        </motion.button>
        <motion.button
          type="button"
          aria-label="Splash in the puddle"
          initial={reduced ? false : { scale: 0 }}
          animate={reduced ? { scale: 1 } : { scale: [1, 1.1, 1] }}
          transition={reduced ? { duration: 0 } : { repeat: Infinity, duration: 1.2, delay: 0.6, ease: "easeInOut" }}
          className="h-20 w-28 rounded-3xl bg-kid-green shadow-lg active:scale-95"
          onClick={jumpInPuddle}
        >
          <svg viewBox="0 0 112 80" className="h-full w-full" aria-hidden>
            <path d="M14 56 Q12 42 32 42 Q42 32 60 38 Q84 32 88 44 Q104 46 98 58 Q92 70 58 68 Q20 70 14 56 Z" fill="#7a5230" stroke={INK} strokeWidth={3} />
            <ellipse cx={46} cy={51} rx={16} ry={4} fill="#9a6c40" />
            <circle cx={36} cy={24} r={6} fill="#7a5230" />
            <circle cx={56} cy={14} r={8} fill="#7a5230" />
            <circle cx={78} cy={24} r={5} fill="#7a5230" />
          </svg>
        </motion.button>
        </div>
      ) : (
      <div className={`flex items-center gap-3 short:flex-col short:gap-2 ${phase === "pick" ? "invisible" : ""}`} aria-live="polite">
        {STEPS.map((s, i) => {
          const done = (phase === "rinse" && i === 0) || phase === "shine" || phase === "leave";
          const now = phase === "rinse" && i === 1;
          return (
            <StepBadge key={s.id} label={`${s.id}${done ? " done" : ""}`} state={now ? "now" : done ? "done" : "todo"} fill={now ? clean : 0} reduced={reduced}>
              {done ? "✓" : s.tool}
            </StepBadge>
          );
        })}
        <StepBadge label="shine" state={phase === "shine" ? "now" : phase === "leave" ? "done" : "todo"} fill={phase === "shine" ? sparkles.filter((x) => x.got).length / SPARKLES : 0} reduced={reduced}>
          ✨
        </StepBadge>
      </div>
      )}
      </div>
    </div>
  );
}

/** A soap bottle in its own colours. */
function SoapBottle({ id, colors }: { id: string; colors: readonly string[] }) {
  const fill = id === "rainbow" ? RAINBOW : id === "pink" ? ["#ff6fa5"] : ["#4dabf7"];
  return (
    <svg viewBox="0 0 60 60" className="h-14 w-14" aria-hidden>
      <rect x={25} y={4} width={10} height={10} rx={2} fill={INK} />
      <path d="M22 5 H38 V9 H22 Z" fill={INK} />
      <clipPath id={`soap-${id}`}>
        <rect x={14} y={14} width={32} height={42} rx={9} />
      </clipPath>
      <g clipPath={`url(#soap-${id})`}>
        {fill.map((c, i) => (
          <rect key={c} x={14} y={14 + (i * 42) / fill.length} width={32} height={42 / fill.length + 1} fill={c} />
        ))}
      </g>
      <rect x={14} y={14} width={32} height={42} rx={9} fill="none" stroke={INK} strokeWidth={3} />
      <circle cx={26} cy={38} r={6} fill={colors[0]} />
      <circle cx={35} cy={31} r={4} fill="#fff" />
    </svg>
  );
}

/** A step bubble: breathes while it's the current step, fills a ring as the car gets clean, and pops when done. */
function StepBadge({ state, fill, label, reduced, children }: { state: "todo" | "now" | "done" | "choice"; fill: number; label?: string; reduced: boolean; children: React.ReactNode }) {
  return (
    <motion.span
      className={`relative flex h-20 w-20 items-center justify-center rounded-full text-4xl shadow ${state === "now" ? "bg-kid-yellow" : state === "done" ? "bg-kid-green" : state === "choice" ? "bg-surface" : "bg-surface opacity-60"}`}
      animate={reduced ? undefined : state === "now" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={state === "now" ? { repeat: Infinity, duration: 1.4, ease: "easeInOut" } : { duration: 0.2 }}
      aria-label={label}
    >
      {state === "now" && (
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute -left-1.5 -top-1.5 h-[92px] w-[92px] -rotate-90" aria-hidden>
          <circle cx={50} cy={50} r={46} fill="none" strokeWidth={7} className="stroke-kid-orange/40" />
          <motion.circle cx={50} cy={50} r={46} fill="none" strokeWidth={7} strokeLinecap="round" className="stroke-kid-orange" initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, fill) }} transition={{ type: "spring", stiffness: 120, damping: 18 }} />
        </svg>
      )}
      <motion.span key={state} initial={reduced || state !== "done" ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
        {children}
      </motion.span>
    </motion.span>
  );
}
