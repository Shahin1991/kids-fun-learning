"use client";

import { useId } from "react";
import { BODY, WHEELS, type Car } from "@/lib/car-wash/wash";

/** Drawn pieces for Car Wash: the cars and the tools. One ink colour and thick outlines mark the things a child can touch. */
export const INK = "#33303b";

const useClipId = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");
const GLASS = "#d8f3ff";

/** Shiny window: glass with a slanted glint, clipped by its own shape. */
function Pane({ d, trim, id }: { d: string; trim: string; id: string }) {
  return (
    <>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={GLASS} />
      <g clipPath={`url(#${id})`} fill="#fff" opacity={0.7}>
        <path d="M196 40 h16 l-26 70 h-16 Z M222 40 h7 l-26 70 h-7 Z M344 40 h8 l-26 70 h-8 Z" />
      </g>
      <path d={d} fill="none" stroke={trim} strokeWidth={4} strokeLinejoin="round" />
    </>
  );
}

/** The body: everything that bobs on the springs (the wheels and shadow stay on the ground). */
export function CarBody({ car }: { car: Car }) {
  const id = useClipId();
  const { kind, trim } = car;
  const bus = kind === "bus";
  return (
    <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" aria-hidden>
      <clipPath id={`${id}-b`}>
        <path d={BODY[kind]} />
      </clipPath>
      {kind === "pickup" && (
        // Crates in the back: this one is a working truck
        <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <rect x={52} y={84} width={44} height={36} rx={4} fill="#e7b873" />
          <rect x={102} y={94} width={40} height={26} rx={4} fill="#d69d55" />
          <path d="M52 100 h44 M102 107 h40" />
        </g>
      )}
      <path d={BODY[kind]} fill={car.color} />
      <g clipPath={`url(#${id}-b)`}>
        {/* Light from above, shade below, and dark arches over the wheels */}
        <path d={bus ? "M20 36 H384 V50 H20 Z" : "M20 100 H384 V116 Q200 108 20 122 Z"} fill="#fff" opacity={0.35} />
        <rect x={20} y={142} width={364} height={30} fill={trim} opacity={0.35} />
        {WHEELS[kind].map(([x, y]) => <circle key={x} cx={x} cy={y} r={39} fill={INK} />)}
      </g>
      {kind === "hatch" && (
        <>
          <Pane id={`${id}-w`} trim={trim} d="M162 70 L178 62 L262 62 Q276 62 286 74 L310 102 L148 102 Z" />
          <line x1={226} y1={62} x2={226} y2={102} stroke={trim} strokeWidth={6} />
          <path d="M226 104 V156 M146 104 V146" stroke={trim} strokeWidth={3} opacity={0.7} fill="none" />
          <rect x={192} y={114} width={22} height={7} rx={3.5} fill={trim} />
        </>
      )}
      {kind === "pickup" && (
        <>
          <Pane id={`${id}-w`} trim={trim} d="M182 60 L262 60 Q274 60 282 72 L304 102 L182 102 Z" />
          <line x1={170} y1={110} x2={170} y2={158} stroke={trim} strokeWidth={4} />
          <rect x={184} y={116} width={24} height={7} rx={3.5} fill={trim} />
        </>
      )}
      {bus && (
        <>
          {[50, 104, 158, 212, 266].map((x) => (
            <g key={x}>
              <rect x={x} y={58} width={42} height={44} rx={9} fill={GLASS} stroke={trim} strokeWidth={4} />
              <path d={`M${x + 10} 94 L${x + 24} 66`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
            </g>
          ))}
          <Pane id={`${id}-w`} trim={trim} d="M326 58 L350 58 Q366 60 368 84 L368 102 L326 102 Z" />
          {!car.deco && <path d="M26 118 H374" stroke="#fff" strokeWidth={8} opacity={0.75} />}
        </>
      )}
      {car.deco === "fire" && (
        <>
          {/* A ladder along the roof, a siren light and a hose reel */}
          <rect x={52} y={24} width={250} height={14} rx={4} fill="#eef1f6" stroke={INK} strokeWidth={3} />
          {[72, 100, 128, 156, 184, 212, 240, 268].map((x) => <line key={x} x1={x} y1={24} x2={x} y2={38} stroke={INK} strokeWidth={3} />)}
          <path d="M330 40 V32 Q330 22 343 22 Q356 22 356 32 V40 Z" fill="#4dc3ff" stroke={INK} strokeWidth={3} />
          <circle cx={200} cy={130} r={20} fill="#ffd93d" stroke={INK} strokeWidth={3} />
          <circle cx={200} cy={130} r={11} fill="none" stroke={trim} strokeWidth={4} />
        </>
      )}
      {car.deco === "police" && (
        <>
          {/* A light bar on the roof and a blue door stripe */}
          <path d="M196 52 V44 Q196 36 206 36 H230 V52 Z" fill="#ff4d4d" stroke={INK} strokeWidth={3} />
          <path d="M230 52 V36 H254 Q264 36 264 44 V52 Z" fill="#4d8dff" stroke={INK} strokeWidth={3} />
          <path d="M136 124 H266 V138 H136 Z" fill={trim} />
          <path d="M184 118 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#ffd93d" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      <path d={BODY[kind]} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={bus ? 361 : 357} y={120} width={16} height={18} rx={7} fill="#fff6b0" stroke={INK} strokeWidth={3} />
      <rect x={24} y={122} width={9} height={18} rx={4} fill="#ff5a4f" stroke={INK} strokeWidth={2.5} />
      {/* Bumpers, front and back: the wheel arches stay open between them */}
      <rect x={18} y={156} width={34} height={14} rx={7} fill="#e6e9ef" stroke={INK} strokeWidth={3} />
      <rect x={350} y={156} width={34} height={14} rx={7} fill="#e6e9ef" stroke={INK} strokeWidth={3} />
    </svg>
  );
}

/** A tyre with tread, a white wall and a bright hub, centred on 0,0. */
export function Tyre({ hub }: { hub: string }) {
  return (
    <>
      <circle r={30} fill={INK} />
      <circle r={27} fill="none" stroke="#55515f" strokeWidth={4} strokeDasharray="6 5" />
      <circle r={18} fill="#f4f1ea" />
      <circle r={13} fill={hub} stroke={INK} strokeWidth={2.5} />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={Math.round(Math.cos((a * Math.PI) / 180) * 80) / 10} cy={Math.round(Math.sin((a * Math.PI) / 180) * 80) / 10} r={2.2} fill="#fff" />
      ))}
    </>
  );
}

export function Sponge() {
  return (
    <svg viewBox="0 0 90 70" className="h-full w-full overflow-visible" aria-hidden>
      <path d="M12 20 Q12 8 26 9 L68 6 Q82 6 82 20 L84 46 Q84 60 70 60 L22 62 Q8 62 8 48 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M9 44 L84 41 L84 47 Q84 60 70 60 L22 62 Q8 62 8 48 Z" fill="#5fc98b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <g fill="#e5a91f">
        <ellipse cx={27} cy={22} rx={5} ry={4} />
        <ellipse cx={48} cy={30} rx={6} ry={4} />
        <ellipse cx={66} cy={19} rx={4} ry={3.5} />
        <circle cx={43} cy={17} r={2.5} />
        <circle cx={28} cy={35} r={2.5} />
        <circle cx={70} cy={33} r={3} />
      </g>
      <circle cx={14} cy={58} r={8} fill="#fff" stroke="#a9dbff" strokeWidth={2} />
      <circle cx={25} cy={64} r={6} fill="#fff" stroke="#a9dbff" strokeWidth={2} />
      <circle cx={78} cy={58} r={6} fill="#fff" stroke="#a9dbff" strokeWidth={2} />
    </svg>
  );
}

/** A spray gun: water comes out at the left end */
export function Sprayer() {
  return (
    <svg viewBox="0 0 90 70" className="h-full w-full overflow-visible" aria-hidden>
      <path d="M62 40 Q70 70 90 66" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M62 40 Q70 70 90 66" fill="none" stroke="#5fc98b" strokeWidth={6} strokeLinecap="round" />
      <path d="M50 28 L74 28 L72 56 Q71 62 64 62 L58 62 Q53 62 53 56 Z" fill="#ff7a63" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M22 16 H66 Q76 16 76 26 Q76 36 66 36 H22 Z" fill="#4db8e8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M8 8 L24 13 V39 L8 44 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M34 23 H58" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </svg>
  );
}

export function Sparkle() {
  return (
    <svg viewBox="0 0 80 80" className="h-full w-full overflow-visible" aria-hidden>
      <path d="M40 4 Q44 34 76 40 Q44 46 40 76 Q36 46 4 40 Q36 34 40 4 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M40 20 Q42 36 58 40 Q42 42 40 58 Q38 42 22 40 Q38 36 40 20 Z" fill="#fff7d1" />
    </svg>
  );
}

export function SoapBubble() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      <circle cx={20} cy={20} r={17} fill="#fff" fillOpacity={0.55} stroke="#6cc3e8" strokeWidth={3} />
      <path d="M10 18 Q12 10 20 9" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function StarShape() {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
      <path d="M20 3 L25 14 L37 15 L28 23 L31 35 L20 29 L9 35 L12 23 L3 15 L15 14 Z" fill="#ffd23f" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  );
}

export function WaterDrop() {
  return (
    <svg viewBox="0 0 20 28" className="h-6 w-4" aria-hidden>
      <path d="M10 2 Q18 14 18 19 A8 8 0 0 1 2 19 Q2 14 10 2 Z" fill="#58b9ec" stroke="#2f86bd" strokeWidth={2} />
      <path d="M6 18 Q6 22 10 23" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Puff() {
  return (
    <svg viewBox="0 0 40 30" className="h-8 w-10" aria-hidden>
      <path d="M8 24 A7 7 0 0 1 9 11 A9 9 0 0 1 26 8 A8 8 0 0 1 33 24 Z" fill="#fff" stroke="#b9c3cf" strokeWidth={2} />
    </svg>
  );
}

export function Horn() {
  return (
    <svg viewBox="0 0 60 44" className="h-10 w-14 shrink-0" aria-hidden>
      <path d="M24 14 L50 5 Q56 20 50 37 L24 29 Z" fill="#ffd23f" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <circle cx={14} cy={21} r={11} fill="#ff5a4f" stroke={INK} strokeWidth={3.5} />
      <path d="M9 17 Q11 14 14 14" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </svg>
  );
}
