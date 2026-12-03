import type { ReactNode } from "react";
import { INK, Svg, o } from "./illustrations";

/** Drawn icons for the 7-8 years modules (100x100). */

const T = ({ x, y, size = 28, fill = INK, children }: { x: number; y: number; size?: number; fill?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fontFamily="ui-rounded, system-ui, sans-serif" textAnchor="middle" fill={fill} stroke="none">
    {children}
  </text>
);

const mathRacer = () => (
  <Svg>
    <path d="M8 66 q0 -12 12 -14 l14 -18 h30 l14 18 q14 2 14 14 v8 H8z" fill="#ff6b6b" {...o} />
    <path d="M38 38 h22 l9 14 H30z" fill="#cfefff" {...o} />
    <circle cx="28" cy="76" r="10" fill="#33303b" {...o} /><circle cx="72" cy="76" r="10" fill="#33303b" {...o} />
    <circle cx="28" cy="76" r="4" fill="#ccc" /><circle cx="72" cy="76" r="4" fill="#ccc" />
    <line x1="80" y1="8" x2="80" y2="34" stroke={INK} strokeWidth={3} />
    <g {...o} strokeWidth={1.5}>{[0, 1, 2, 3].map((i) => <rect key={i} x={80 + (i % 2) * 7} y={8 + Math.floor(i / 2) * 7} width="7" height="7" fill={(i + Math.floor(i / 2)) % 2 ? "#fff" : INK} />)}</g>
  </Svg>
);

const vehicles = () => (
  <Svg>
    <rect x="8" y="34" width="62" height="38" rx="6" fill="#ef4b3f" {...o} />
    <rect x="60" y="24" width="30" height="48" rx="6" fill="#ef4b3f" {...o} />
    <rect x="66" y="30" width="18" height="16" rx="3" fill="#cfefff" {...o} strokeWidth={2} />
    <rect x="12" y="22" width="46" height="9" rx="3" fill="#d9dde6" {...o} strokeWidth={2.5} />
    <rect x="70" y="14" width="14" height="9" rx="4" fill="#4dc3ff" {...o} strokeWidth={2.5} />
    <circle cx="26" cy="74" r="10" fill="#33303b" {...o} /><circle cx="74" cy="74" r="10" fill="#33303b" {...o} />
    <circle cx="26" cy="74" r="4" fill="#ccc" /><circle cx="74" cy="74" r="4" fill="#ccc" />
  </Svg>
);

const geography = () => (
  <Svg>
    <circle cx="46" cy="56" r="34" fill="#63b8ff" {...o} />
    <path d="M26 44 q10 -10 20 -2 q4 10 -6 14 q-10 4 -14 -12z" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <path d="M50 62 q12 -4 16 8 q-6 12 -14 4z" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <path d="M56 36 q8 -6 12 2 q-4 6 -12 -2z" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <path d="M78 10 c-10 0 -14 8 -14 14 c0 10 14 22 14 22 s14 -12 14 -22 c0 -6 -4 -14 -14 -14z" fill="#ff6b6b" {...o} />
    <circle cx="78" cy="24" r="5" fill="#fff" />
  </Svg>
);

const science = () => (
  <Svg>
    <ellipse cx="50" cy="52" rx="44" ry="13" fill="none" stroke="#ffb703" strokeWidth={7} transform="rotate(-18 50 52)" />
    <circle cx="50" cy="50" r="24" fill="#b583ff" {...o} />
    <ellipse cx="50" cy="52" rx="44" ry="13" fill="none" stroke="#ffd93d" strokeWidth={5} strokeDasharray="70 200" strokeDashoffset="-90" transform="rotate(-18 50 52)" />
    <ellipse cx="42" cy="42" rx="6" ry="3.5" fill="#fff" opacity={0.5} transform="rotate(-30 42 42)" />
    <g fill="#ffd23f"><circle cx="14" cy="18" r="3" /><circle cx="88" cy="78" r="3.5" /><circle cx="84" cy="16" r="2.5" /></g>
  </Svg>
);

const scienceLab = () => (
  <Svg>
    <path d="M38 8 H62 V34 L84 76 q6 14 -8 14 H24 q-14 0 -8 -14 L38 34z" fill="#fff6e6" fillOpacity={0.85} {...o} />
    <path d="M28 62 H72 L82 78 q4 10 -8 10 H26 q-12 0 -8 -10z" fill="#6bcb77" {...o} />
    <circle cx="44" cy="70" r="4" fill="#fff" opacity={0.85} /><circle cx="58" cy="76" r="3" fill="#fff" opacity={0.85} /><circle cx="52" cy="54" r="5" fill="#8bdc7f" {...o} strokeWidth={2} />
    <rect x="34" y="6" width="32" height="8" rx="3" fill="#8d909a" {...o} />
  </Svg>
);

const clock = () => (
  <Svg>
    <circle cx="50" cy="50" r="40" fill="#fff6e6" {...o} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      return <line key={i} x1={50 + Math.cos(a) * 32} y1={50 + Math.sin(a) * 32} x2={50 + Math.cos(a) * 37} y2={50 + Math.sin(a) * 37} stroke={INK} strokeWidth={i % 3 ? 2 : 3.5} strokeLinecap="round" />;
    })}
    <line x1="50" y1="50" x2="50" y2="22" stroke="#3b82f6" strokeWidth={5} strokeLinecap="round" />
    <line x1="50" y1="50" x2="68" y2="58" stroke="#ff6b6b" strokeWidth={6} strokeLinecap="round" />
    <circle cx="50" cy="50" r="5" fill={INK} />
  </Svg>
);

const robotPath = () => (
  <Svg>
    <line x1="50" y1="8" x2="50" y2="20" stroke={INK} strokeWidth={3.5} /><circle cx="50" cy="8" r="5" fill="#ff6b6b" {...o} strokeWidth={2.5} />
    <rect x="22" y="20" width="56" height="44" rx="12" fill="#b8c4d6" {...o} />
    <rect x="30" y="30" width="40" height="22" rx="8" fill="#33303b" />
    <circle cx="42" cy="41" r="5" fill="#63e6ff" /><circle cx="58" cy="41" r="5" fill="#63e6ff" />
    <rect x="12" y="34" width="10" height="16" rx="4" fill="#8d9ab0" {...o} strokeWidth={2.5} /><rect x="78" y="34" width="10" height="16" rx="4" fill="#8d9ab0" {...o} strokeWidth={2.5} />
    <g fill="#6bcb77" {...o} strokeWidth={2.5}><path d="M20 74 h14 v-6 l12 11 l-12 11 v-6 h-14z" /><path d="M54 74 h14 v-6 l12 11 l-12 11 v-6 h-14z" /></g>
  </Svg>
);

const connect4 = () => (
  <Svg>
    <rect x="8" y="14" width="84" height="72" rx="10" fill="#3b82f6" {...o} />
    {Array.from({ length: 12 }, (_, i) => {
      const x = 24 + (i % 4) * 17.5;
      const y = 30 + Math.floor(i / 4) * 21;
      const f = [8, 9, 10, 5, 6].includes(i) ? "#ff6b6b" : [11, 4, 7].includes(i) ? "#ffd93d" : "#e9f1ff";
      return <circle key={i} cx={x} cy={y} r={7.5} fill={f} stroke="#2554a8" strokeWidth={2.5} />;
    })}
  </Svg>
);

const uno = () => (
  <Svg>
    <g transform="rotate(-14 38 54)"><rect x="12" y="18" width="48" height="68" rx="8" fill="#3b82f6" {...o} /></g>
    <g transform="rotate(12 62 54)"><rect x="38" y="16" width="48" height="68" rx="8" fill="#ef4b3f" {...o} />
      <ellipse cx="62" cy="50" rx="17" ry="25" fill="#fff6e6" transform="rotate(30 62 50)" />
      <T x={62} y={62} size={34} fill="#ef4b3f">1</T></g>
  </Svg>
);

const ludo = () => (
  <Svg>
    <rect x="8" y="8" width="84" height="84" rx="8" fill="#fff6e6" {...o} />
    <rect x="12" y="12" width="32" height="32" rx="6" fill="#ef4b3f" {...o} strokeWidth={2.5} /><rect x="56" y="12" width="32" height="32" rx="6" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <rect x="12" y="56" width="32" height="32" rx="6" fill="#3b82f6" {...o} strokeWidth={2.5} /><rect x="56" y="56" width="32" height="32" rx="6" fill="#ffd93d" {...o} strokeWidth={2.5} />
    <rect x="34" y="34" width="32" height="32" rx="6" fill="#fff" {...o} strokeWidth={2.5} transform="rotate(12 50 50)" />
    <g fill={INK} transform="rotate(12 50 50)"><circle cx="43" cy="43" r="3" /><circle cx="57" cy="43" r="3" /><circle cx="50" cy="50" r="3" /><circle cx="43" cy="57" r="3" /><circle cx="57" cy="57" r="3" /></g>
  </Svg>
);

const worldGlobe = () => (
  <Svg>
    <path d="M26 88 h48" stroke="#a9703d" strokeWidth={8} strokeLinecap="round" />
    <path d="M50 78 v10" stroke="#a9703d" strokeWidth={6} />
    <path d="M18 56 a34 34 0 0 0 64 0" fill="none" stroke="#a9703d" strokeWidth={4} />
    <circle cx="50" cy="42" r="32" fill="#63b8ff" {...o} />
    <path d="M30 34 q12 -12 24 -2 q4 12 -8 16 q-12 4 -16 -14z" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <path d="M56 50 q14 -4 16 10 q-8 10 -16 2z" fill="#6bcb77" {...o} strokeWidth={2.5} />
    <path d="M10 22 a46 46 0 0 1 22 -14" fill="none" stroke="#ffd93d" strokeWidth={4} strokeLinecap="round" /><polygon points="30,3 38,9 28,14" fill="#ffd93d" />
  </Svg>
);

const timesTables = () => (
  <Svg>
    <rect x="8" y="14" width="84" height="72" rx="12" fill="#9b51e0" {...o} />
    <T x={50} y={64} size={56} fill="#fff">×</T>
    <T x={26} y={38} size={22} fill="#ffd93d">3</T><T x={74} y={38} size={22} fill="#ffd93d">4</T>
  </Svg>
);

const hindiArabic = () => (
  <Svg>
    <circle cx="32" cy="50" r="28" fill="#ff9f43" {...o} />
    <circle cx="68" cy="50" r="28" fill="#3b82f6" fillOpacity={0.9} {...o} />
    <T x={32} y={62} size={38} fill="#fff">अ</T>
    <T x={70} y={62} size={38} fill="#fff">ب</T>
  </Svg>
);

const tensOnes = () => (
  <Svg>
    <g>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={10 + i * 3.5} y="14" width="6" height="64" rx="3" fill={["#ffd93d", "#ff9f43"][i % 2]} {...o} strokeWidth={1.8} transform={`rotate(${(i - 4.5) * 1.5} 28 46)`} />)}</g>
    <rect x="8" y="42" width="44" height="12" rx="4" fill="#ff6b6b" {...o} />
    <g>{[0, 1, 2].map((i) => <rect key={i} x={62 + i * 11} y="26" width="7" height="52" rx="3" fill="#6bcb77" {...o} strokeWidth={2.2} />)}</g>
  </Svg>
);

const rangoli = () => (
  <Svg>
    {Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx="50" cy="26" rx="9" ry="20" fill={["#ff6b6b", "#ffd93d"][i % 2]} {...o} strokeWidth={2.5} transform={`rotate(${i * 45} 50 50)`} />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={50 + Math.cos((i * Math.PI) / 4 + 0.39) * 40} cy={50 + Math.sin((i * Math.PI) / 4 + 0.39) * 40} r={4} fill={["#3b82f6", "#9b51e0"][i % 2]} {...o} strokeWidth={2} />
    ))}
    <circle cx="50" cy="50" r="11" fill="#fff6e6" {...o} /><circle cx="50" cy="50" r="5" fill="#ff9f43" />
  </Svg>
);

const treasureMap = () => (
  <Svg>
    <path d="M10 18 q10 -8 20 0 t20 0 t20 0 t20 0 V82 q-10 8 -20 0 t-20 0 t-20 0 t-20 0z" fill="#f3d9a0" {...o} />
    <path d="M22 66 q10 -30 26 -18 q16 12 28 -16" fill="none" stroke="#c0392b" strokeWidth={3.5} strokeDasharray="2 7" strokeLinecap="round" />
    <g stroke="#ff4d4d" strokeWidth={7} strokeLinecap="round"><line x1="70" y1="26" x2="86" y2="42" /><line x1="86" y1="26" x2="70" y2="42" /></g>
    <circle cx="26" cy="68" r="5" fill="#3b82f6" {...o} strokeWidth={2} />
    <path d="M30 30 l-6 -12 l-6 12 l6 -3z" fill={INK} transform="translate(2 0)" />
  </Svg>
);

const measureIt = () => (
  <Svg>
    <rect x="6" y="30" width="88" height="26" rx="5" fill="#ffd93d" {...o} />
    {Array.from({ length: 13 }, (_, i) => <line key={i} x1={14 + i * 6.2} y1="30" x2={14 + i * 6.2} y2={i % 4 === 0 ? 46 : 40} stroke={INK} strokeWidth={2} />)}
    <rect x="14" y="64" width="24" height="24" rx="4" fill="#ff6b6b" {...o} /><rect x="38" y="64" width="24" height="24" rx="4" fill="#3b82f6" {...o} /><rect x="62" y="64" width="24" height="24" rx="4" fill="#6bcb77" {...o} />
  </Svg>
);

const tally = () => (
  <Svg>
    <g stroke={INK} strokeWidth={5} strokeLinecap="round"><line x1="12" y1="12" x2="12" y2="42" /><line x1="24" y1="12" x2="24" y2="42" /><line x1="36" y1="12" x2="36" y2="42" /><line x1="48" y1="12" x2="48" y2="42" /><line x1="6" y1="38" x2="54" y2="16" stroke="#ff6b6b" /></g>
    <rect x="12" y="62" width="16" height="26" rx="3" fill="#3b82f6" {...o} /><rect x="32" y="48" width="16" height="40" rx="3" fill="#ff9f43" {...o} /><rect x="52" y="68" width="16" height="20" rx="3" fill="#6bcb77" {...o} /><rect x="72" y="54" width="16" height="34" rx="3" fill="#9b51e0" {...o} />
  </Svg>
);

const coinShop = () => (
  <Svg>
    <ellipse cx="38" cy="78" rx="26" ry="9" fill="#e6b422" {...o} /><rect x="12" y="62" width="52" height="16" fill="#ffd23f" {...o} /><ellipse cx="38" cy="62" rx="26" ry="9" fill="#ffe27a" {...o} />
    <ellipse cx="38" cy="50" rx="26" ry="9" fill="#e6b422" {...o} /><rect x="12" y="38" width="52" height="12" fill="#ffd23f" {...o} /><ellipse cx="38" cy="38" rx="26" ry="9" fill="#ffe27a" {...o} />
    <circle cx="72" cy="40" r="20" fill="#ffd23f" {...o} /><circle cx="72" cy="40" r="14" fill="none" stroke="#e6b422" strokeWidth={3} />
    <T x={72} y={50} size={26} fill="#b8860b">₹</T>
  </Svg>
);

const carrom = () => (
  <Svg>
    <rect x="6" y="6" width="88" height="88" rx="8" fill="#e8b878" {...o} />
    <rect x="14" y="14" width="72" height="72" rx="4" fill="#f6dfae" {...o} strokeWidth={2} />
    {[[18, 18], [82, 18], [18, 82], [82, 82]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={INK} />)}
    <circle cx="50" cy="50" r="16" fill="none" stroke="#c0392b" strokeWidth={2.5} />
    {[[50, 42, "#fff6e6"], [58, 52, INK], [42, 52, "#fff6e6"], [50, 60, INK], [50, 50, "#ff6b6b"]].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x as number} cy={y as number} r={5.5} fill={c as string} {...o} strokeWidth={2} />)}
    <circle cx="70" cy="76" r="8" fill="#3b82f6" {...o} />
  </Svg>
);

const snooker = () => (
  <Svg>
    <rect x="6" y="14" width="88" height="72" rx="12" fill="#6b3f1f" {...o} />
    <rect x="14" y="22" width="72" height="56" rx="6" fill="#2f9e52" {...o} strokeWidth={2} />
    {[[56, 40], [64, 36], [64, 44], [72, 32], [72, 40], [72, 48]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={5.5} fill="#e5333a" {...o} strokeWidth={2} />)}
    <circle cx="36" cy="40" r="5.5" fill="#ffd93d" {...o} strokeWidth={2} /><circle cx="28" cy="58" r="5.5" fill="#fff" {...o} strokeWidth={2} /><circle cx="46" cy="62" r="5.5" fill={INK} {...o} strokeWidth={2} />
    <line x1="6" y1="94" x2="40" y2="66" stroke="#e8b878" strokeWidth={4} strokeLinecap="round" />
  </Svg>
);

const darts = () => (
  <Svg>
    <circle cx="46" cy="54" r="38" fill="#33303b" {...o} />
    <circle cx="46" cy="54" r="30" fill="#fff6e6" /><circle cx="46" cy="54" r="22" fill="#ef4b3f" /><circle cx="46" cy="54" r="14" fill="#fff6e6" /><circle cx="46" cy="54" r="7" fill="#ef4b3f" />
    <circle cx="46" cy="54" r="2.6" fill="#ffd93d" />
    <g transform="rotate(-38 70 30)"><rect x="66" y="6" width="8" height="36" rx="3" fill="#3b82f6" {...o} strokeWidth={2.5} /><polygon points="66,6 74,6 70,-4" fill="#d9dde6" /></g>
    <path d="M52 48 L84 14" stroke={INK} strokeWidth={5} strokeLinecap="round" /><polygon points="84,14 94,12 90,22" fill="#ff6b6b" {...o} strokeWidth={2} />
  </Svg>
);

const archery = () => (
  <Svg>
    <circle cx="38" cy="58" r="34" fill="#fff6e6" {...o} /><circle cx="38" cy="58" r="26" fill="#33303b" /><circle cx="38" cy="58" r="19" fill="#3b82f6" /><circle cx="38" cy="58" r="12" fill="#ef4b3f" /><circle cx="38" cy="58" r="6" fill="#ffd93d" />
    <path d="M44 52 L90 12" stroke="#a9703d" strokeWidth={4} strokeLinecap="round" />
    <polygon points="88,6 98,4 94,14" fill="#ff6b6b" {...o} strokeWidth={2} /><polygon points="40,56 52,48 48,60" fill="#d9dde6" {...o} strokeWidth={2} />
    <g stroke="#ff6b6b" strokeWidth={3}><line x1="78" y1="18" x2="84" y2="26" /><line x1="86" y1="12" x2="94" y2="20" /></g>
  </Svg>
);

const marbleRun = () => (
  <Svg>
    <path d="M6 24 L58 38" stroke="#a9703d" strokeWidth={9} strokeLinecap="round" />
    <path d="M94 54 L42 68" stroke="#e8b878" strokeWidth={9} strokeLinecap="round" />
    <circle cx="20" cy="14" r="8" fill="#ff6b6b" {...o} strokeWidth={2.5} /><ellipse cx="17" cy="11" rx="2.5" ry="1.6" fill="#fff" opacity={0.8} />
    <path d="M30 80 h40 l-6 14 h-28z" fill="#3b82f6" {...o} />
    <path d="M44 90 q-2 -4 0 -8 M56 90 q2 -4 0 -8" stroke="#fff" strokeWidth={2} fill="none" />
    <path d="M18 24 q4 14 -8 22" stroke="#ccc" strokeWidth={0} fill="none" />
  </Svg>
);

const roadRunner = () => (
  <Svg>
    <polygon points="40,8 60,8 96,92 4,92" fill="#555b66" {...o} />
    <g stroke="#fff" strokeWidth={3} strokeDasharray="8 8"><line x1="50" y1="8" x2="50" y2="92" /><line x1="44" y1="8" x2="26" y2="92" opacity={0} /></g>
    <line x1="43" y1="14" x2="22" y2="92" stroke="#fff" strokeWidth={3} strokeDasharray="7 9" /><line x1="57" y1="14" x2="78" y2="92" stroke="#fff" strokeWidth={3} strokeDasharray="7 9" />
    <rect x="36" y="62" width="28" height="26" rx="8" fill="#ffd93d" {...o} /><rect x="41" y="66" width="18" height="9" rx="3" fill="#cfefff" {...o} strokeWidth={2} />
    <circle cx="42" cy="88" r="5" fill="#33303b" /><circle cx="58" cy="88" r="5" fill="#33303b" />
    <rect x="46" y="26" width="9" height="12" rx="3" fill="#ef4b3f" {...o} strokeWidth={2} />
  </Svg>
);

export const ADVANCED_ART: Record<string, () => ReactNode> = {
  "math-racer": mathRacer, vehicles, geography, science, "science-lab": scienceLab, clock, "robot-path": robotPath, "connect-4": connect4, uno, ludo,
  "world-globe": worldGlobe, "times-tables": timesTables, "hindi-arabic": hindiArabic, "tens-ones": tensOnes, rangoli, "treasure-map": treasureMap,
  "measure-it": measureIt, tally, "coin-shop": coinShop, carrom, snooker, darts, archery, "marble-run": marbleRun, "road-runner": roadRunner,
};

