import type { ReactNode } from "react";
import { ADVANCED_ART } from "./module-art-advanced";
import { EARLY_ART } from "./module-art-early";
import { OTHERS_ART } from "./module-art-others";
import { Face, INK, Svg, o } from "./illustrations";

/** One drawn picture per module (100x100), keyed by module id. Modules without one fall back to their emoji. */

const animals = () => (
  <Svg>
    <ellipse cx="22" cy="46" rx="11" ry="20" fill="#a9703d" transform="rotate(14 22 46)" {...o} />
    <ellipse cx="78" cy="46" rx="11" ry="20" fill="#a9703d" transform="rotate(-14 78 46)" {...o} />
    <circle cx="50" cy="54" r="31" fill="#e8b878" {...o} />
    <ellipse cx="50" cy="66" rx="14" ry="11" fill="#fff6e6" {...o} />
    <ellipse cx="50" cy="60" rx="6" ry="4.5" fill={INK} />
    <Face x={50} y={46} gap={13} />
  </Svg>
);

const colors = () => (
  <Svg>
    <path d="M50 12 C20 12 8 36 14 58 C20 80 40 88 52 84 C62 80 54 70 62 64 C72 58 90 62 92 46 C94 26 74 12 50 12z" fill="#fff6e6" {...o} />
    <circle cx="32" cy="34" r="8" fill="#ff6b6b" {...o} />
    <circle cx="52" cy="26" r="8" fill="#ffd93d" {...o} />
    <circle cx="72" cy="36" r="8" fill="#3b82f6" {...o} />
    <circle cx="28" cy="58" r="8" fill="#6bcb77" {...o} />
    <circle cx="48" cy="66" r="6" fill="#9b51e0" {...o} />
  </Svg>
);

const shapes = () => (
  <Svg>
    <polygon points="30,14 52,52 8,52" fill="#ff6b6b" {...o} />
    <rect x="54" y="14" width="34" height="34" rx="5" fill="#3b82f6" {...o} />
    <circle cx="30" cy="76" r="18" fill="#ffd93d" {...o} />
    <polygon points="72,58 84,70 80,88 64,88 60,70" fill="#6bcb77" {...o} />
    <Face x={30} y={74} gap={6} />
  </Svg>
);

const tapFun = () => (
  <Svg>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const c = ["#ff6b6b", "#ffd93d", "#3b82f6", "#6bcb77"][i % 4];
      return <line key={i} x1={50 + Math.cos(a) * 14} y1={50 + Math.sin(a) * 14} x2={50 + Math.cos(a) * 40} y2={50 + Math.sin(a) * 40} stroke={c} strokeWidth={7} />;
    })}
    <circle cx="50" cy="50" r="13" fill="#fff" {...o} />
    <circle cx="50" cy="50" r="5" fill="#ffd93d" />
  </Svg>
);

const sizes = () => (
  <Svg>
    <ellipse cx="38" cy="52" rx="30" ry="26" fill="#b8c4d6" {...o} />
    <ellipse cx="12" cy="56" rx="9" ry="16" fill="#9fb0c8" {...o} />
    <rect x="50" y="62" width="10" height="24" rx="4" fill="#b8c4d6" {...o} />
    <rect x="18" y="68" width="10" height="20" rx="4" fill="#b8c4d6" {...o} />
    <path d="M62 50 q10 14 2 28" stroke={INK} strokeWidth={SWW} fill="none" />
    <Face x={40} y={46} gap={9} />
    <g {...o} fill="#d9d2c7">
      <circle cx="74" cy="72" r="5" /><circle cx="86" cy="72" r="5" />
      <ellipse cx="80" cy="82" rx="12" ry="8" />
    </g>
    <circle cx="77" cy="81" r="1.6" fill={INK} /><circle cx="84" cy="81" r="1.6" fill={INK} />
    <circle cx="80" cy="85" r="2" fill="#ff9aa8" />
  </Svg>
);
const SWW = 4;

const emotions = () => (
  <Svg>
    <circle cx="50" cy="50" r="40" fill="#ffd93d" {...o} />
    <Face x={50} y={44} gap={14} />
  </Svg>
);

const balloonPop = () => (
  <Svg>
    <path d="M30 80 q-6 -8 2 -12" stroke={INK} strokeWidth={2.4} fill="none" />
    <path d="M36 8 C10 8 8 50 36 64 C64 50 62 8 36 8z" fill="#ff6b6b" {...o} />
    <ellipse cx="26" cy="26" rx="4" ry="8" fill="#fff" opacity={0.55} transform="rotate(20 26 26)" />
    <path d="M72 30 C52 30 52 62 72 72 C92 62 92 30 72 30z" fill="#3b82f6" {...o} />
    <path d="M72 72 q-4 8 2 12" stroke={INK} strokeWidth={2.4} fill="none" />
    <g stroke="#ffd93d" strokeWidth={4}><line x1="54" y1="14" x2="60" y2="20" /><line x1="80" y1="12" x2="76" y2="20" /><line x1="92" y1="22" x2="86" y2="26" /></g>
  </Svg>
);

const musicMaker = () => (
  <Svg>
    <rect x="8" y="26" width="84" height="50" rx="8" fill="#fff6e6" {...o} />
    {[22, 36, 50, 64, 78].map((x) => <line key={x} x1={x} y1="26" x2={x} y2="76" stroke={INK} strokeWidth={2} />)}
    {[["#ff6b6b", 15], ["#ffd93d", 29], ["#6bcb77", 43], ["#3b82f6", 57], ["#9b51e0", 71]].map(([c, x]) => (
      <rect key={x as number} x={(x as number) - 5} y="26" width="10" height={`${30 + ((x as number) % 3) * 8}`} rx="3" fill={c as string} {...o} />
    ))}
    <circle cx="80" cy="16" r="6" fill="#ff9aa8" {...o} />
    <path d="M86 16 V4" stroke={INK} strokeWidth={3} fill="none" />
  </Svg>
);

const peekaboo = () => (
  <Svg>
    <polygon points="10,48 50,14 90,48 90,90 10,90" fill="#e5533d" {...o} />
    <polygon points="30,90 30,58 70,58 70,90" fill="#7a2e22" {...o} />
    <circle cx="50" cy="66" r="12" fill="#fff6e6" {...o} />
    <circle cx="46" cy="64" r="2.2" fill={INK} /><circle cx="54" cy="64" r="2.2" fill={INK} />
    <ellipse cx="50" cy="69" rx="3" ry="2" fill="#ff9aa8" />
    <path d="M30 58 L50 44 L70 58" fill="#ffd93d" {...o} />
    <g fill="#5fbf5a" {...o}><circle cx="14" cy="84" r="9" /><circle cx="88" cy="84" r="9" /></g>
  </Svg>
);

const carWash = () => (
  <Svg>
    <path d="M8 66 q0 -14 14 -16 l10 -16 h34 l12 16 q14 2 14 16 v10 H8z" fill="#3b82f6" {...o} />
    <path d="M36 38 h26 l8 12 H28z" fill="#cfe8ff" {...o} />
    <circle cx="28" cy="78" r="10" fill="#444" {...o} /><circle cx="72" cy="78" r="10" fill="#444" {...o} />
    <circle cx="28" cy="78" r="4" fill="#ccc" /><circle cx="72" cy="78" r="4" fill="#ccc" />
    <g fill="#fff" {...o}><circle cx="20" cy="28" r="9" /><circle cx="78" cy="22" r="7" /><circle cx="56" cy="14" r="6" /><circle cx="90" cy="44" r="5" /></g>
  </Svg>
);

const dressUp = () => (
  <Svg>
    <path d="M10 50 C10 20 90 20 90 50 q-10 -8 -20 0 q-10 -8 -20 0 q-10 -8 -20 0 q-10 -8 -20 0z" fill="#ff6b6b" {...o} />
    <path d="M50 24 V76 q0 12 -12 12 q-8 0 -10 -8" stroke={INK} strokeWidth={4} fill="none" />
    <g fill="#63b8ff" {...o}><path d="M72 62 q-6 8 0 12 q6 -4 0 -12z" /><path d="M86 70 q-6 8 0 12 q6 -4 0 -12z" /></g>
  </Svg>
);

const colouring = () => (
  <Svg>
    <g transform="rotate(35 50 50)">
      <rect x="40" y="6" width="20" height="62" rx="3" fill="#ff9f43" {...o} />
      <polygon points="40,68 60,68 50,90" fill="#f3d3a4" {...o} />
      <polygon points="45,80 55,80 50,90" fill="#ff6b6b" />
      <rect x="40" y="12" width="20" height="8" fill="#ffd93d" {...o} />
    </g>
    <path d="M10 88 q14 -10 28 0 t28 0" stroke="#9b51e0" strokeWidth={5} fill="none" />
  </Svg>
);

export const MODULE_ART: Record<string, () => ReactNode> = {
  ...EARLY_ART,
  ...ADVANCED_ART,
  ...OTHERS_ART,
  animals, colors, shapes, "tap-fun": tapFun, sizes, emotions, "balloon-pop": balloonPop, "music-maker": musicMaker,
  "peekaboo-farm": peekaboo, "car-wash": carWash, "dress-up": dressUp, colouring,
};
