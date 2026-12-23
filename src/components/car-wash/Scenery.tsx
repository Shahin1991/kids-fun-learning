"use client";

import { motion } from "framer-motion";
import { memo } from "react";
import { INK } from "./art";
import s from "./car-wash.module.css";

export type OctoMood = "watch" | "giggle" | "cheer" | "busy";

const SUCKERS = "var(--octo-light)";
const ARM = { fill: "none", stroke: "var(--octo)", strokeWidth: 26, strokeLinecap: "round" } as const;
const ARM_EDGE = { ...ARM, stroke: "var(--octo-dark)", strokeWidth: 32 } as const;

/** One arm: a dark edge under the same line. */
function Arm({ d }: { d: string }) {
  return (
    <>
      <path d={d} {...ARM_EDGE} />
      <path d={d} {...ARM} />
      <path d={d} fill="none" stroke={SUCKERS} strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 17" />
    </>
  );
}

/** The octopus who runs the car wash: a head about 150 wide, centred on 0,0. */
function Octopus({ mood, look, reduced }: { mood: OctoMood; look: { x: number; y: number } | null; reduced: boolean }) {
  const happy = mood === "giggle" || mood === "cheer";
  return (
    <>
      <path d="M-74 26 C-92 -100 92 -100 74 26 C72 62 -72 62 -74 26 Z" fill="var(--octo)" stroke="var(--octo-dark)" strokeWidth={5} />
      <path d="M-46 -44 Q-30 -66 -6 -68" stroke="var(--octo-light)" strokeWidth={11} strokeLinecap="round" fill="none" />
      <circle cx={34} cy={-50} r={6} fill="var(--octo-light)" opacity={0.7} />
      <circle cx={50} cy={-34} r={4} fill="var(--octo-light)" opacity={0.7} />
      {/* A little cap: this is a job */}
      <path d="M-34 -62 Q0 -104 34 -62 Q0 -74 -34 -62 Z" fill="var(--coral)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-40 -58 Q0 -78 52 -54" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M-38 -59 Q0 -78 49 -55" stroke="var(--cream)" strokeWidth={4} strokeLinecap="round" fill="none" />
      {[-27, 27].map((x) =>
        happy ? (
          <path key={x} d={`M${x - 15} 0 Q${x} -22 ${x + 15} 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <circle cx={x} cy={-6} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
            <motion.g animate={{ x: (look?.x ?? 0) * 7, y: (look?.y ?? 1) * 7 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 20 }}>
              <circle cx={x} cy={-6} r={9} fill={INK} />
              <circle cx={x + 3} cy={-10} r={3} fill="#fff" />
            </motion.g>
          </g>
        ),
      )}
      <ellipse cx={-50} cy={20} rx={11} ry={7} fill="var(--coral)" opacity={0.6} />
      <ellipse cx={50} cy={20} rx={11} ry={7} fill="var(--coral)" opacity={0.6} />
      <path d={happy ? "M-18 16 Q0 46 18 16 Z" : "M-14 20 Q0 34 14 20"} fill={happy ? "#7a2b3a" : "none"} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Tree({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-5} y={-30} width={10} height={32} fill="#a98a68" />
      <circle cy={-52} r={27} fill="var(--grass)" />
      <circle cx={-14} cy={-38} r={17} fill="var(--grass)" />
      <circle cx={16} cy={-38} r={17} fill="var(--grass)" />
    </g>
  );
}

function Hills() {
  return (
    <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <circle cx={655} cy={110} r={42} fill="var(--butter)" opacity={0.9} />
      <g fill="#fff" opacity={0.75}>
        <path d="M90 130 a22 22 0 0 1 38 -16 a28 28 0 0 1 52 6 a18 18 0 0 1 4 34 H96 a14 14 0 0 1 -6 -24 Z" />
        <path d="M520 78 a16 16 0 0 1 28 -12 a20 20 0 0 1 38 4 a13 13 0 0 1 3 25 H524 a10 10 0 0 1 -4 -17 Z" />
      </g>
      <path d="M0 300 Q120 190 280 270 Q420 170 580 262 Q700 200 800 270 V400 H0 Z" fill="var(--hill-far)" />
      <path d="M0 350 Q180 270 380 336 Q600 262 800 340 V400 H0 Z" fill="var(--hill)" />
      <Tree x={86} y={368} k={1.2} />
      <Tree x={160} y={384} k={0.85} />
      <Tree x={660} y={376} k={0.9} />
      <Tree x={735} y={366} k={1.3} />
    </svg>
  );
}

const AWNING = Array.from({ length: 9 }, (_, i) => i);

/** The street outside, with the car wash building at the end of it. The cars park on top of this. */
export const Street = memo(function Street({ reduced }: { reduced: boolean }) {
  return (
    <>
      <div className={s.hills}>
        <Hills />
      </div>
      <svg className={s.building} viewBox="0 0 440 320" preserveAspectRatio="xMidYMax meet" aria-hidden>
        {/* The boss sits on the roof and waves the sponge */}
        <motion.g animate={reduced ? undefined : { y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}>
          <Arm d="M168 132 C120 128 96 100 104 72" />
          <g transform="translate(220 86) scale(.92)">
            <Octopus mood="watch" look={null} reduced={reduced} />
          </g>
          <motion.g style={{ transformOrigin: "280px 128px", transformBox: "view-box" }} animate={reduced ? undefined : { rotate: [0, -9, 5, 0] }} transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 1.4, ease: "easeInOut" }}>
            <Arm d="M274 130 C318 128 344 104 338 70" />
            <rect x={312} y={32} width={56} height={38} rx={9} fill="#ffd23f" />
            <path d="M312 56 h56 v5 a9 9 0 0 1 -9 9 h-38 a9 9 0 0 1 -9 -9 Z" fill="#5fc98b" />
            <rect x={312} y={32} width={56} height={38} rx={9} fill="none" stroke={INK} strokeWidth={4} />
          </motion.g>
        </motion.g>
        <path d="M40 320 V152 Q40 132 60 132 H380 Q400 132 400 152 V320 Z" fill="var(--cream)" stroke="var(--lagoon)" strokeWidth={6} />
        <path d="M43 268 H397 V320 H43 Z" fill="var(--dado)" />
        <path d="M130 320 V240 Q130 196 220 196 Q310 196 310 240 V320 Z" fill="var(--lagoon-deep)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.rect key={i} x={142 + i * 26.5} y={206} width={23} height={84} rx={8} fill={i % 2 ? "var(--butter)" : "var(--coral)"} style={{ transformOrigin: "50% 0%", transformBox: "fill-box" }} animate={reduced ? undefined : { rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 2.6, delay: i * 0.15, ease: "easeInOut" }} />
        ))}
        {[72, 336].map((x) => (
          <g key={x}>
            <circle cx={x + 16} cy={234} r={22} fill="var(--water)" stroke="var(--lagoon)" strokeWidth={6} />
            <path d={`M${x + 6} 230 q4 -9 12 -9`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" />
          </g>
        ))}
        {AWNING.map((i) => (
          <path key={i} d={`M${32 + i * 41.8} 178 h41.8 v12 a20.9 16 0 0 1 -41.8 0 Z`} fill={i % 2 ? "var(--cream)" : "var(--coral)"} stroke="var(--lagoon)" strokeWidth={3} />
        ))}
        <rect x={112} y={132} width={216} height={50} rx={14} fill="var(--lagoon)" stroke="var(--cream)" strokeWidth={5} />
        <text x={220} y={170} textAnchor="middle" fontSize={36} fontWeight={800} fill="var(--cream)" letterSpacing={6}>
          WASH
        </text>
      </svg>
      <div className={s.road} data-ground />
    </>
  );
});

const Porthole = ({ side }: { side: "left" | "right" }) => (
  <svg className={s.window} style={{ [side]: "12cqw" }} viewBox="0 0 160 200" preserveAspectRatio="xMidYMid meet" aria-hidden>
    <clipPath id={`cw-win-${side}`}>
      <path d="M10 196 V80 A70 70 0 0 1 150 80 V196 Z" />
    </clipPath>
    <g clipPath={`url(#cw-win-${side})`}>
      <rect width={160} height={200} fill="var(--sky-top)" />
      {side === "right" && <circle cx={108} cy={62} r={18} fill="var(--butter)" />}
      <path d="M0 140 Q50 90 160 134 V200 H0 Z" fill="var(--hill-far)" />
      <path d="M0 166 Q90 128 160 164 V200 H0 Z" fill="var(--hill)" />
      <Tree x={side === "left" ? 50 : 118} y={176} k={0.8} />
    </g>
    <path d="M80 12 V196 M10 118 H150" stroke="var(--cream)" strokeWidth={7} />
    <path d="M10 196 V80 A70 70 0 0 1 150 80 V196 Z" fill="none" stroke="var(--cream)" strokeWidth={12} strokeLinejoin="round" />
    <path d="M2 196 H158" stroke="var(--lagoon)" strokeWidth={8} strokeLinecap="round" />
  </svg>
);

const BULBS = 12;

/** The wash bay: tiled wall, wet floor with a track, the octopus in its tank, and lights that fill up as the car gets clean. */
export const Bay = memo(function Bay({ mood, look, light, lit, stir, reduced }: { mood: OctoMood; look: { x: number; y: number } | null; light: string; /** 0..12 bulbs on */ lit: number; stir: boolean; reduced: boolean }) {
  return (
    <div aria-hidden>
      <div className={s.wall} />
      <div className={s.dado} />
      <Porthole side="left" />
      <Porthole side="right" />
      <svg className={s.tank} viewBox="0 0 400 290" preserveAspectRatio="xMidYMid meet">
        <defs>
          <clipPath id="cw-tank">
            <rect x={56} y={18} width={288} height={262} rx={70} />
          </clipPath>
        </defs>
        <rect x={56} y={18} width={288} height={262} rx={70} fill="var(--tile)" />
        <g clipPath="url(#cw-tank)">
          <motion.path d="M-60 62 q25 -16 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V300 H-60 Z" fill="var(--water)" animate={reduced ? undefined : { x: [0, 50, 0] }} transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }} />
          <path d="M56 252 Q120 232 200 250 T344 244 V290 H56 Z" fill="var(--cream)" opacity={0.6} />
          {[[96, 210, 7], [112, 172, 5], [310, 190, 8], [296, 140, 5], [90, 128, 6]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" fillOpacity={0.5} stroke="#fff" strokeWidth={2} />
          ))}
          <motion.g animate={reduced ? undefined : { y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3.4, ease: "easeInOut" }}>
            <Arm d="M168 180 C150 220 158 246 128 262" />
            <Arm d="M200 184 C196 226 214 240 196 268" />
            <Arm d="M232 180 C250 220 242 246 274 262" />
            <g transform="translate(200 142)">
              <Octopus mood={mood} look={look} reduced={reduced} />
            </g>
          </motion.g>
          <path d="M92 84 Q96 56 122 46" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
        <rect x={56} y={18} width={288} height={262} rx={70} fill="none" stroke="var(--lagoon)" strokeWidth={14} />
        <rect x={56} y={18} width={288} height={262} rx={70} fill="none" stroke="var(--dado)" strokeWidth={4} />
        {/* Two arms hang out over the edge, unless they are busy with the big brushes */}
        {mood !== "busy" && (
          <>
            <motion.g style={{ transformOrigin: "70px 200px", transformBox: "view-box" }} animate={reduced ? undefined : { rotate: mood === "cheer" ? [0, 22, 0] : [0, 5, 0] }} transition={{ repeat: Infinity, duration: mood === "cheer" ? 0.6 : 3, ease: "easeInOut" }}>
              <Arm d="M76 214 C30 214 14 176 26 146 C32 128 54 134 50 150" />
            </motion.g>
            <motion.g style={{ transformOrigin: "330px 200px", transformBox: "view-box" }} animate={reduced ? undefined : { rotate: mood === "cheer" ? [0, -22, 0] : [0, -5, 0] }} transition={{ repeat: Infinity, duration: mood === "cheer" ? 0.6 : 3.4, ease: "easeInOut" }}>
              <Arm d="M324 214 C370 214 386 176 374 146 C368 128 346 134 350 150" />
            </motion.g>
          </>
        )}
      </svg>
      {(["left", "right"] as const).map((side, k) => (
        <div key={side} className={s.strips} style={{ [side]: 0 }}>
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className={s.strip}
              style={{ background: (i + k) % 2 ? "var(--butter)" : "var(--coral)" }}
              animate={reduced ? undefined : { rotate: stir ? [-3, 3, -3] : [-1, 1, -1] }}
              transition={{ repeat: Infinity, duration: stir ? 0.8 : 3, delay: i * 0.2, ease: "easeInOut" }}
            />
          ))}
        </div>
      ))}
      <div className={s.floor} data-ground>
        <svg className={s.floorArt} viewBox="0 0 800 200" preserveAspectRatio="none">
          <ellipse cx={130} cy={150} rx={110} ry={16} fill="var(--sheen)" opacity={0.6} />
          <ellipse cx={640} cy={172} rx={140} ry={14} fill="var(--sheen)" opacity={0.6} />
          <ellipse cx={420} cy={186} rx={60} ry={7} fill="var(--sheen)" opacity={0.6} />
        </svg>
      </div>
      <div className={s.track} />
      <div className={s.gantry} />
      <div className={s.bulbs}>
        {Array.from({ length: BULBS }, (_, i) => (
          <span key={i} className={s.bulb} style={i < lit ? { background: light, boxShadow: `0 0 12px 3px ${light}` } : undefined} />
        ))}
      </div>
    </div>
  );
});

/** The arm that holds a big brush: it reaches down from above the screen to 0,0. */
export function BrushArm({ flip }: { flip: boolean }) {
  const k = flip ? -1 : 1;
  return <Arm d={`M${40 * k} -900 C${90 * k} -700 ${-60 * k} -560 ${20 * k} -400 C${70 * k} -280 ${-50 * k} -150 0 0`} />;
}
