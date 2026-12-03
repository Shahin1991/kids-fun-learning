import type { ReactNode } from "react";
import { INK, Svg, o } from "./illustrations";

/** Drawn icons for the 4-6 years modules (100x100, same storybook style as module-art.tsx). */

const Letter = ({ x, y, size = 30, fill = INK, children }: { x: number; y: number; size?: number; fill?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fontFamily="ui-rounded, system-ui, sans-serif" textAnchor="middle" fill={fill} stroke="none">
    {children}
  </text>
);

const books = () => (
  <Svg>
    <rect x="12" y="62" width="76" height="22" rx="4" fill="#9b51e0" {...o} />
    <rect x="18" y="66" width="64" height="4" fill="#fff6e6" /><rect x="18" y="76" width="64" height="4" fill="#fff6e6" />
    <rect x="20" y="40" width="64" height="22" rx="4" fill="#ff6b6b" {...o} />
    <rect x="26" y="44" width="52" height="4" fill="#fff6e6" />
    <rect x="16" y="18" width="62" height="22" rx="4" fill="#3b82f6" {...o} />
    <rect x="22" y="22" width="50" height="4" fill="#fff6e6" />
    <circle cx="68" cy="30" r="4" fill="#ffd93d" />
  </Svg>
);

const alphabet = () => (
  <Svg>
    <g transform="rotate(-8 30 50)"><rect x="10" y="26" width="42" height="46" rx="8" fill="#ff6b6b" {...o} /><Letter x={31} y={60} size={34} fill="#fff">A</Letter></g>
    <g transform="rotate(8 70 54)"><rect x="48" y="32" width="42" height="46" rx="8" fill="#3b82f6" {...o} /><Letter x={69} y={66} size={34} fill="#fff">B</Letter></g>
  </Svg>
);

const numbers = () => (
  <Svg>
    <rect x="6" y="34" width="28" height="34" rx="7" fill="#6bcb77" {...o} transform="rotate(-6 20 50)" />
    <rect x="36" y="30" width="28" height="34" rx="7" fill="#ffd93d" {...o} />
    <rect x="66" y="34" width="28" height="34" rx="7" fill="#ff9f43" {...o} transform="rotate(6 80 50)" />
    <Letter x={20} y={61} size={26} fill="#fff">1</Letter><Letter x={50} y={57} size={26} fill={INK}>2</Letter><Letter x={80} y={61} size={26} fill="#fff">3</Letter>
  </Svg>
);

const memory = () => (
  <Svg>
    <g transform="rotate(-10 34 52)"><rect x="12" y="20" width="44" height="60" rx="7" fill="#9b51e0" {...o} /><circle cx="34" cy="50" r="10" fill="#c79bf2" /><Letter x={34} y={58} size={22} fill="#fff">?</Letter></g>
    <g transform="rotate(10 66 52)"><rect x="44" y="20" width="44" height="60" rx="7" fill="#fff6e6" {...o} /><polygon points="66,34 71,46 84,47 74,55 77,68 66,61 55,68 58,55 48,47 61,46" fill="#ffd23f" {...o} strokeWidth={2} /></g>
  </Svg>
);

const bubblePop = () => (
  <Svg>
    {([[34, 56, 24, "#63b8ff"], [68, 40, 18, "#ff9aa8"], [66, 74, 14, "#8bdc7f"]] as [number, number, number, string][]).map(([x, y, r, c]) => (
      <g key={x}><circle cx={x} cy={y} r={r} fill={c} fillOpacity={0.55} {...o} /><ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.9} transform={`rotate(-35 ${x - r * 0.35} ${y - r * 0.4})`} /></g>
    ))}
    <g stroke="#ffd93d" strokeWidth={3.5}><line x1="82" y1="14" x2="76" y2="22" /><line x1="92" y1="26" x2="84" y2="28" /><line x1="62" y1="14" x2="64" y2="22" /></g>
  </Svg>
);

const letterParade = () => (
  <Svg>
    <path d="M10 44 H44 L82 24 V74 L44 54 H10 Z" fill="#ffd93d" {...o} />
    <rect x="10" y="44" width="34" height="10" fill="#ffb703" {...o} />
    <ellipse cx="84" cy="49" rx="8" ry="26" fill="#ff9f43" {...o} />
    <path d="M20 54 v12 q0 6 7 6" fill="none" stroke={INK} strokeWidth={3} />
    <g fill="#ff6b6b"><circle cx="30" cy="22" r="4" /></g><g stroke="#3b82f6" strokeWidth={3}><path d="M44 18 q4 -8 8 0" fill="none" /></g>
  </Svg>
);

const blockTower = () => (
  <Svg>
    <rect x="22" y="72" width="56" height="18" rx="3" fill="#ff6b6b" {...o} />
    <rect x="26" y="54" width="48" height="18" rx="3" fill="#ffd93d" {...o} transform="rotate(-3 50 63)" />
    <rect x="32" y="36" width="40" height="18" rx="3" fill="#3b82f6" {...o} transform="rotate(4 52 45)" />
    <rect x="38" y="18" width="30" height="18" rx="3" fill="#6bcb77" {...o} transform="rotate(-6 53 27)" />
  </Svg>
);

const pegDrop = () => (
  <Svg>
    <rect x="8" y="8" width="84" height="84" rx="8" fill="#fff6e6" {...o} />
    {[[50, 28], [36, 42], [64, 42], [22, 56], [50, 56], [78, 56]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill="#a9703d" {...o} strokeWidth={2} />)}
    <circle cx="50" cy="14" r="6" fill="#ffd93d" {...o} />
    {[22, 50, 78].map((x, i) => <path key={x} d={`M${x - 11} 70 h22 v16 h-22z`} fill={["#ff6b6b", "#3b82f6", "#6bcb77"][i]} {...o} />)}
  </Svg>
);

const catapult = () => (
  <Svg>
    <path d="M14 80 L38 58 L62 80" fill="none" stroke="#a9703d" strokeWidth={7} strokeLinejoin="round" />
    <rect x="8" y="78" width="64" height="9" rx="3" fill="#a9703d" {...o} />
    <line x1="28" y1="68" x2="76" y2="30" stroke="#7a4a22" strokeWidth={7} strokeLinecap="round" />
    <circle cx="78" cy="28" r="9" fill="#8d909a" {...o} />
    <rect x="74" y="56" width="20" height="32" fill="#e8b878" {...o} /><rect x="74" y="48" width="6" height="8" fill="#e8b878" {...o} /><rect x="88" y="48" width="6" height="8" fill="#e8b878" {...o} />
  </Svg>
);

const cakeBakery = () => (
  <Svg>
    <rect x="16" y="56" width="68" height="30" rx="8" fill="#ffb8d0" {...o} />
    <rect x="26" y="34" width="48" height="24" rx="7" fill="#fff6e6" {...o} />
    <path d="M16 62 q8 10 17 0 q8 10 17 0 q8 10 17 0 q8 10 17 0" fill="#ff6b8b" {...o} />
    <rect x="47" y="20" width="6" height="14" fill="#63b8ff" {...o} strokeWidth={2} />
    <path d="M50 8 q-6 7 0 11 q6 -4 0 -11z" fill="#ffd23f" {...o} strokeWidth={2} />
    <circle cx="38" cy="46" r="3" fill="#ff6b6b" /><circle cx="62" cy="46" r="3" fill="#6bcb77" />
  </Svg>
);

const magnaTiles = () => (
  <Svg>
    <polygon points="50,12 88,44 12,44" fill="#ffd93d" fillOpacity={0.85} {...o} />
    <rect x="22" y="44" width="56" height="42" fill="#3b82f6" fillOpacity={0.8} {...o} />
    <rect x="40" y="58" width="20" height="28" fill="#ff6b6b" fillOpacity={0.85} {...o} />
    <rect x="28" y="52" width="10" height="10" fill="#fff6e6" {...o} strokeWidth={2} />
    <polygon points="88,52 96,70 80,70" fill="#6bcb77" fillOpacity={0.85} {...o} strokeWidth={2} />
  </Svg>
);

const patterns = () => (
  <Svg>
    {[["#ff6b6b", 18], ["#3b82f6", 40], ["#ff6b6b", 62]].map(([c, x]) => <circle key={x as number} cx={x as number} cy={40} r={11} fill={c as string} {...o} />)}
    <circle cx="84" cy="40" r="11" fill="#fff6e6" stroke={INK} strokeWidth={3} strokeDasharray="4 4" />
    <Letter x={84} y={50} size={24}>?</Letter>
    {[["#6bcb77", 18], ["#ffd93d", 40], ["#6bcb77", 62]].map(([c, x]) => <circle key={x as number} cx={x as number} cy={74} r={9} fill={c as string} {...o} />)}
  </Svg>
);

const colourMixer = () => (
  <Svg>
    <circle cx="38" cy="38" r="26" fill="#ff6b6b" fillOpacity={0.75} {...o} />
    <circle cx="62" cy="38" r="26" fill="#ffd93d" fillOpacity={0.75} {...o} />
    <circle cx="50" cy="62" r="26" fill="#3b82f6" fillOpacity={0.7} {...o} />
  </Svg>
);

const firstSound = () => (
  <Svg>
    <path d="M10 30 h50 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 H34 l-14 14 v-14 h-10 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10z" transform="translate(4 -6)" fill="#ff9f43" {...o} />
    <Letter x={36} y={60} size={34} fill="#fff">B</Letter>
    <g fill="none" stroke={INK} strokeWidth={3.5}><path d="M78 36 q8 10 0 20" /><path d="M86 28 q14 18 0 36" /></g>
  </Svg>
);

const numberPath = () => (
  <Svg>
    <rect x="42" y="12" width="46" height="46" rx="9" fill="#fff6e6" {...o} transform="rotate(10 65 35)" />
    <g fill={INK} transform="rotate(10 65 35)">{[[54, 24], [76, 24], [65, 35], [54, 46], [76, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4} />)}</g>
    {[[16, 80], [38, 72], [60, 80], [82, 74]].map(([x, y], i) => <ellipse key={x} cx={x} cy={y} rx={11} ry={7} fill={["#6bcb77", "#ffd93d", "#ff9f43", "#63b8ff"][i]} {...o} />)}
  </Svg>
);

const ticTacToe = () => (
  <Svg>
    <g stroke={INK} strokeWidth={5}><line x1="38" y1="12" x2="38" y2="88" /><line x1="62" y1="12" x2="62" y2="88" /><line x1="12" y1="38" x2="88" y2="38" /><line x1="12" y1="62" x2="88" y2="62" /></g>
    <g stroke="#ff6b6b" strokeWidth={6}><line x1="16" y1="16" x2="32" y2="32" /><line x1="32" y1="16" x2="16" y2="32" /><line x1="68" y1="68" x2="84" y2="84" /><line x1="84" y1="68" x2="68" y2="84" /></g>
    <circle cx="50" cy="50" r="8" fill="none" stroke="#3b82f6" strokeWidth={6} /><circle cx="76" cy="24" r="8" fill="none" stroke="#3b82f6" strokeWidth={6} />
  </Svg>
);

const snakesLadders = () => (
  <Svg>
    <g stroke="#a9703d" strokeWidth={5} fill="none"><line x1="12" y1="90" x2="28" y2="14" /><line x1="30" y1="92" x2="46" y2="16" />{[28, 44, 60, 76].map((y) => <line key={y} x1={14 + (90 - y) * 0.2} y1={y} x2={31 + (90 - y) * 0.2} y2={y + 2} />)}</g>
    <path d="M70 12 q-18 14 0 26 q18 12 0 26 q-10 8 0 22" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M70 12 q-18 14 0 26 q18 12 0 26 q-10 8 0 22" fill="none" stroke="#6bcb77" strokeWidth={9} strokeLinecap="round" />
    <circle cx="74" cy="14" r="9" fill="#6bcb77" {...o} /><circle cx="72" cy="12" r="1.8" fill={INK} /><circle cx="78" cy="12" r="1.8" fill={INK} /><path d="M80 18 l8 3 l-8 1" fill="#ff6b6b" />
  </Svg>
);

const balanceScale = () => (
  <Svg>
    <rect x="46" y="22" width="8" height="58" fill="#a9703d" {...o} />
    <rect x="30" y="80" width="40" height="9" rx="4" fill="#a9703d" {...o} />
    <line x1="14" y1="30" x2="86" y2="22" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M14 30 L4 56 h22z" fill="none" stroke={INK} strokeWidth={2.5} /><path d="M86 22 L76 48 h22z" fill="none" stroke={INK} strokeWidth={2.5} />
    <path d="M2 56 h26 a13 9 0 0 1 -26 0z" fill="#ffd93d" {...o} /><path d="M74 48 h26 a13 9 0 0 1 -26 0z" fill="#ffd93d" {...o} />
    <rect x="8" y="42" width="14" height="14" rx="2" fill="#ff6b6b" {...o} /><circle cx="87" cy="40" r="8" fill="#3b82f6" {...o} />
    <circle cx="50" cy="20" r="6" fill="#ff9f43" {...o} />
  </Svg>
);

const makeTen = () => (
  <Svg>
    <rect x="6" y="26" width="88" height="48" rx="8" fill="#fff6e6" {...o} />
    <line x1="50" y1="26" x2="50" y2="74" stroke={INK} strokeWidth={2} /><line x1="6" y1="50" x2="94" y2="50" stroke={INK} strokeWidth={2} />
    {Array.from({ length: 10 }, (_, i) => {
      const x = 16 + (i % 5) * 17;
      const y = i < 5 ? 38 : 62;
      return <circle key={i} cx={x} cy={y} r={6} fill={i < 7 ? "#ff6b6b" : "none"} stroke={i < 7 ? INK : "#bbb"} strokeWidth={i < 7 ? 2.5 : 2} strokeDasharray={i < 7 ? undefined : "3 3"} />;
    })}
  </Svg>
);

const rhymeTime = () => (
  <Svg>
    <rect x="38" y="10" width="26" height="40" rx="13" fill="#9b51e0" {...o} />
    <g stroke="#c79bf2" strokeWidth={2.5}>{[22, 30, 38].map((y) => <line key={y} x1="42" y1={y} x2="60" y2={y} />)}</g>
    <path d="M30 40 q0 24 21 24 q21 0 21 -24" fill="none" stroke={INK} strokeWidth={4} />
    <line x1="51" y1="64" x2="51" y2="82" stroke={INK} strokeWidth={4} /><rect x="36" y="82" width="30" height="7" rx="3" fill="#8d909a" {...o} />
    <g fill="#ff6b8b" {...o} strokeWidth={2}><circle cx="16" cy="30" r="5" /><circle cx="84" cy="52" r="5" /></g>
    <path d="M21 30 V14 l12 -3" fill="none" stroke={INK} strokeWidth={2.5} /><path d="M89 52 V36 l10 -3" fill="none" stroke={INK} strokeWidth={2.5} />
  </Svg>
);

const juiceStand = () => (
  <Svg>
    <line x1="58" y1="6" x2="48" y2="46" stroke="#ff6b6b" strokeWidth={5} strokeLinecap="round" />
    <path d="M22 28 H78 L70 88 H30z" fill="#fff6e6" fillOpacity={0.9} {...o} />
    <path d="M25 46 H75 L70 88 H30z" fill="#ff9f43" {...o} />
    <circle cx="78" cy="30" r="14" fill="#ffd93d" {...o} /><circle cx="78" cy="30" r="9" fill="#ff9f43" stroke="#fff6e6" strokeWidth={2} />
    <g stroke="#fff6e6" strokeWidth={2}><line x1="78" y1="21" x2="78" y2="39" /><line x1="69" y1="30" x2="87" y2="30" /></g>
  </Svg>
);

const beadBuilder = () => (
  <Svg>
    <path d="M10 20 Q50 100 90 20" fill="none" stroke={INK} strokeWidth={3} />
    {Array.from({ length: 9 }, (_, i) => {
      const t = (i + 0.5) / 9;
      const x = 10 + 80 * t;
      const y = 20 + 2 * 80 * 0.5 * 2 * t * (1 - t) * 0.99;
      return <circle key={i} cx={x} cy={y} r={7.5} fill={["#ff6b6b", "#ffd93d", "#3b82f6"][i % 3]} {...o} strokeWidth={2.5} />;
    })}
  </Svg>
);

const dinoDig = () => (
  <Svg>
    <path d="M6 88 Q26 40 50 46 Q76 40 94 88z" fill="#e8c27a" {...o} />
    <g transform="rotate(-20 46 52)"><path d="M26 52 a6 6 0 1 1 8 -7 L58 52 a6 6 0 1 1 6 8 a6 6 0 1 1 -8 5 L30 58 a6 6 0 1 1 -4 -6z" fill="#fff6e6" {...o} strokeWidth={2.5} /></g>
    <g transform="rotate(35 78 28)"><rect x="74" y="10" width="8" height="26" rx="3" fill="#a9703d" {...o} /><rect x="70" y="30" width="16" height="12" rx="2" fill="#ff9f43" {...o} /></g>
    <g fill="#c9a258"><circle cx="20" cy="82" r="3" /><circle cx="76" cy="80" r="3" /></g>
  </Svg>
);

const cleanUp = () => (
  <Svg>
    <path d="M24 30 H76 L70 90 H30z" fill="#6bcb77" {...o} />
    <rect x="18" y="22" width="64" height="10" rx="4" fill="#3f9a45" {...o} />
    <rect x="42" y="14" width="16" height="9" rx="3" fill="#3f9a45" {...o} />
    <g fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"><path d="M42 74 l8 -14 l8 14" /><path d="M58 74 H44" /><path d="M36 54 l5 -8 l-9 0" /><path d="M64 54 l-5 -8 l9 0" /></g>
  </Svg>
);

const trainTrack = () => (
  <Svg>
    <rect x="8" y="76" width="84" height="6" fill="#a9703d" {...o} strokeWidth={2} />
    {[16, 34, 52, 70, 86].map((x) => <rect key={x} x={x - 3} y="80" width="7" height="10" fill="#a9703d" />)}
    <rect x="16" y="34" width="46" height="36" rx="6" fill="#ff6b6b" {...o} />
    <rect x="54" y="22" width="28" height="48" rx="6" fill="#3b82f6" {...o} />
    <rect x="60" y="28" width="16" height="14" rx="3" fill="#cfe8ff" {...o} strokeWidth={2} />
    <rect x="14" y="20" width="12" height="16" rx="3" fill="#33303b" {...o} />
    <g fill="#33303b" {...o}><circle cx="30" cy="72" r="9" /><circle cx="58" cy="72" r="9" /><circle cx="78" cy="72" r="9" /></g>
    <g fill="#fff" opacity={0.85}><circle cx="16" cy="10" r="5" /><circle cx="26" cy="6" r="4" /></g>
  </Svg>
);

const roadSafety = () => (
  <Svg>
    <rect x="42" y="82" width="16" height="10" fill="#6b6f7a" {...o} />
    <rect x="46" y="60" width="8" height="24" fill="#6b6f7a" {...o} strokeWidth={2} />
    <rect x="28" y="8" width="44" height="58" rx="12" fill="#33303b" {...o} />
    <circle cx="50" cy="24" r="10" fill="#ff4d4d" /><circle cx="50" cy="40" r="10" fill="#4d4a2a" /><circle cx="50" cy="56" r="10" fill="#1f4a2a" />
    <ellipse cx="46" cy="21" rx="3" ry="2" fill="#fff" opacity={0.6} />
  </Svg>
);

const lunchbox = () => (
  <Svg>
    <rect x="8" y="22" width="84" height="64" rx="12" fill="#ffd93d" {...o} />
    <rect x="14" y="28" width="72" height="52" rx="8" fill="#fff6e6" {...o} strokeWidth={2.5} />
    <line x1="50" y1="28" x2="50" y2="80" stroke={INK} strokeWidth={2.5} />
    <circle cx="32" cy="46" r="11" fill="#ff6b6b" {...o} strokeWidth={2.5} /><path d="M32 35 q2 -7 8 -8" fill="none" stroke="#3f9a45" strokeWidth={3} />
    <polygon points="22,76 42,76 32,60" fill="#e8b878" {...o} strokeWidth={2.5} />
    <path d="M62 38 l22 0 l-6 24 l-10 0z" fill="#ff9f43" {...o} strokeWidth={2.5} /><path d="M70 38 l-2 -8 M76 38 l2 -8" stroke="#3f9a45" strokeWidth={3} />
    <circle cx="70" cy="72" r="7" fill="#6bcb77" {...o} strokeWidth={2.5} />
  </Svg>
);

const wordBuilder = () => (
  <Svg>
    {[["C", "#ff6b6b", -8], ["A", "#3b82f6", 0], ["T", "#6bcb77", 8]].map(([l, c, r], i) => (
      <g key={l as string} transform={`rotate(${r} ${22 + i * 28} 50)`}>
        <rect x={9 + i * 28} y="30" width="26" height="40" rx="6" fill={c as string} {...o} />
        <Letter x={22 + i * 28} y={59} size={28} fill="#fff">{l}</Letter>
      </g>
    ))}
  </Svg>
);

export const EARLY_ART: Record<string, () => ReactNode> = {
  books, alphabet, numbers, memory, "bubble-pop": bubblePop, "letter-parade": letterParade, "block-tower": blockTower, "peg-drop": pegDrop, catapult,
  "cake-bakery": cakeBakery, "magna-tiles": magnaTiles, patterns, "colour-mixer": colourMixer, "first-sound": firstSound, "number-path": numberPath,
  "tic-tac-toe": ticTacToe, "snakes-ladders": snakesLadders, "balance-scale": balanceScale, "make-ten": makeTen, "rhyme-time": rhymeTime,
  "juice-stand": juiceStand, "bead-builder": beadBuilder, "dino-dig": dinoDig, "clean-up": cleanUp, "train-track": trainTrack, "road-safety": roadSafety,
  lunchbox, "word-builder": wordBuilder,
};

