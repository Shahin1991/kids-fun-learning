import type { ReactNode } from "react";
import { INK, Svg, o } from "./illustrations";

/** Drawn icons for the "Other Games" modules (100x100). */

const alternateUses = () => (
  <Svg>
    <path d="M50 8 C28 8 20 26 26 42 C30 52 38 56 38 66 H62 C62 56 70 52 74 42 C80 26 72 8 50 8z" fill="#ffe27a" {...o} />
    <rect x="38" y="66" width="24" height="9" rx="3" fill="#8d909a" {...o} /><rect x="41" y="75" width="18" height="9" rx="4" fill="#8d909a" {...o} />
    <g fill={INK}><circle cx="42" cy="36" r="3.2" /><circle cx="58" cy="36" r="3.2" /></g><path d="M43 46 q7 7 14 0" fill="none" stroke={INK} strokeWidth={2.6} />
    <g stroke="#ffb703" strokeWidth={4} strokeLinecap="round"><line x1="14" y1="16" x2="22" y2="22" /><line x1="86" y1="16" x2="78" y2="22" /><line x1="8" y1="40" x2="18" y2="40" /><line x1="92" y1="40" x2="82" y2="40" /></g>
  </Svg>
);

const snake = () => (
  <Svg>
    <path d="M14 78 H66 a14 14 0 0 0 0 -28 H34 a12 12 0 0 1 0 -24 H70" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d="M14 78 H66 a14 14 0 0 0 0 -28 H34 a12 12 0 0 1 0 -24 H70" fill="none" stroke="#6bcb77" strokeWidth={11} strokeLinecap="round" />
    <circle cx="76" cy="26" r="11" fill="#6bcb77" {...o} /><circle cx="73" cy="22" r="2.4" fill={INK} /><circle cx="81" cy="22" r="2.4" fill={INK} />
    <path d="M86 28 l10 3 l-10 3" fill="#ff6b6b" />
    <circle cx="20" cy="30" r="9" fill="#ef4b3f" {...o} /><path d="M20 21 q2 -7 8 -8" fill="none" stroke="#3f9a45" strokeWidth={3} />
  </Svg>
);

const bounce = () => (
  <Svg>
    <path d="M8 30 q14 -34 28 0 t28 0" fill="none" stroke="#ccc" strokeWidth={3} strokeDasharray="3 6" />
    <ellipse cx="50" cy="90" rx="26" ry="5" fill="#000" opacity={0.15} />
    <circle cx="50" cy="62" r="24" fill="#ef4b3f" {...o} /><ellipse cx="41" cy="52" rx="7" ry="4" fill="#fff" opacity={0.6} transform="rotate(-35 41 52)" />
    <circle cx="82" cy="30" r="12" fill="none" stroke="#ffd93d" strokeWidth={6} /><circle cx="18" cy="30" r="9" fill="none" stroke="#3b82f6" strokeWidth={5} />
  </Svg>
);

const spaceImpact = () => (
  <Svg>
    <path d="M10 50 L40 36 H70 Q94 40 94 50 Q94 60 70 64 H40z" fill="#3b82f6" {...o} />
    <path d="M40 36 L30 22 H46 L58 36z" fill="#ef4b3f" {...o} /><path d="M40 64 L30 78 H46 L58 64z" fill="#ef4b3f" {...o} />
    <circle cx="70" cy="50" r="8" fill="#cfefff" {...o} />
    <path d="M10 50 L-2 42 V58z" fill="#ff9f43" transform="translate(4 0)" {...o} strokeWidth={2.5} />
    <g stroke="#ffd93d" strokeWidth={4} strokeLinecap="round"><line x1="80" y1="16" x2="90" y2="16" /><line x1="68" y1="86" x2="78" y2="86" /></g>
    <g fill="#fff"><circle cx="20" cy="14" r="2" /><circle cx="60" cy="10" r="1.6" /><circle cx="90" cy="76" r="2" /><circle cx="14" cy="86" r="1.6" /></g>
  </Svg>
);

const cityBloxx = () => (
  <Svg>
    <rect x="4" y="86" width="92" height="8" fill="#6b6f7a" {...o} strokeWidth={2.5} />
    <rect x="8" y="46" width="28" height="40" fill="#ff9f43" {...o} /><rect x="38" y="24" width="26" height="62" fill="#3b82f6" {...o} /><rect x="66" y="56" width="26" height="30" fill="#ef4b3f" {...o} />
    {[[14, 54], [24, 54], [14, 66], [24, 66], [44, 32], [54, 32], [44, 46], [54, 46], [44, 60], [54, 60], [72, 62], [82, 62]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="6" height="7" fill="#fff6b0" />)}
    <polygon points="38,24 51,10 64,24" fill="#6bcb77" {...o} />
  </Svg>
);

const apexHighway = () => (
  <Svg>
    <polygon points="38,10 62,10 98,92 2,92" fill="#555b66" {...o} />
    <line x1="50" y1="12" x2="50" y2="92" stroke="#ffd93d" strokeWidth={3.5} strokeDasharray="8 8" />
    <path d="M34 66 q0 -8 8 -10 l4 -8 h8 l4 8 q8 2 8 10 v10 H34z" fill="#ef4b3f" {...o} />
    <rect x="42" y="50" width="16" height="7" rx="2" fill="#cfefff" {...o} strokeWidth={2} />
    <circle cx="40" cy="78" r="6" fill="#33303b" /><circle cx="60" cy="78" r="6" fill="#33303b" />
    <circle cx="82" cy="20" r="9" fill="#ffd23f" {...o} strokeWidth={2.5} />
  </Svg>
);

const fruitMerge = () => (
  <Svg>
    <circle cx="40" cy="58" r="30" fill="#6bcb77" {...o} />
    <path d="M14 56 q26 -20 52 0" fill="none" stroke="#3f9a45" strokeWidth={4} />
    <circle cx="40" cy="58" r="22" fill="#ff6b8b" /><g fill={INK}><circle cx="32" cy="58" r="2.2" /><circle cx="44" cy="52" r="2.2" /><circle cx="48" cy="66" r="2.2" /></g>
    <circle cx="76" cy="26" r="13" fill="#ef4b3f" {...o} /><path d="M76 14 q4 -8 10 -8" fill="none" stroke="#3f9a45" strokeWidth={3} />
    <g stroke="#ffd93d" strokeWidth={3.5} strokeLinecap="round"><line x1="60" y1="10" x2="64" y2="16" /><line x1="92" y1="40" x2="86" y2="38" /></g>
  </Svg>
);

const nutsBolts = () => (
  <Svg>
    <rect x="42" y="30" width="16" height="58" fill="#b8c4d6" {...o} />
    <g stroke={INK} strokeWidth={2}>{[40, 48, 56, 64, 72, 80].map((y) => <line key={y} x1="42" y1={y} x2="58" y2={y + 4} />)}</g>
    <polygon points="30,14 70,14 78,28 70,42 30,42 22,28" fill="#ffd93d" {...o} /><polygon points="50,18 62,28 50,38 38,28" fill="#d9dde6" {...o} strokeWidth={2} />
    <polygon points="66,66 84,66 90,76 84,86 66,86 60,76" fill="#ef4b3f" {...o} strokeWidth={2.5} /><circle cx="75" cy="76" r="4" fill="#fff6e6" />
  </Svg>
);

const colorBlocks = () => (
  <Svg>
    {[[12, 12, "#ef4b3f"], [36, 12, "#ef4b3f"], [60, 12, "#ef4b3f"], [12, 36, "#ef4b3f"], [60, 36, "#3b82f6"], [60, 60, "#3b82f6"], [36, 60, "#3b82f6"], [84, 60, "#ffd93d"], [12, 60, "#6bcb77"], [12, 84, "#6bcb77"], [36, 84, "#9b51e0"]].map(([x, y, c], i) => (
      <rect key={i} x={(x as number) - 8 + 4} y={(y as number) - 8 + 4} width="21" height="21" rx="4" fill={c as string} {...o} strokeWidth={2.5} />
    ))}
  </Svg>
);

const waterSort = () => (
  <Svg>
    {[[8, ["#ef4b3f", "#3b82f6", "#ffd93d"]], [38, ["#6bcb77", "#6bcb77", "#9b51e0"]], [68, ["#3b82f6", "#ffd93d"]]].map(([x, cols]) => (
      <g key={x as number}>
        {(cols as string[]).map((c, i) => <rect key={i} x={(x as number) + 3} y={84 - (i + 1) * 20} width="18" height="20" fill={c} />)}
        <path d={`M${x} 14 h24 v60 a12 12 0 0 1 -24 0z`} fill="#fff" fillOpacity={0.25} {...o} />
        <rect x={(x as number) - 3} y="10" width="30" height="7" rx="3" fill="#d9dde6" {...o} strokeWidth={2.5} />
      </g>
    ))}
  </Svg>
);

const colorConnect = () => (
  <Svg>
    <path d="M20 22 q40 -10 60 20" fill="none" stroke="#ef4b3f" strokeWidth={8} strokeLinecap="round" />
    <path d="M20 78 q30 -30 60 0" fill="none" stroke="#3b82f6" strokeWidth={8} strokeLinecap="round" />
    <path d="M20 50 q20 14 24 -6" fill="none" stroke="#6bcb77" strokeWidth={8} strokeLinecap="round" />
    {[[20, 22, "#ef4b3f"], [80, 42, "#ef4b3f"], [20, 78, "#3b82f6"], [80, 78, "#3b82f6"], [20, 50, "#6bcb77"], [44, 44, "#6bcb77"]].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x as number} cy={y as number} r={9} fill={c as string} {...o} />)}
  </Svg>
);

export const OTHERS_ART: Record<string, () => ReactNode> = {
  "alternate-uses": alternateUses, snake, bounce, "space-impact": spaceImpact, "city-bloxx": cityBloxx, "apex-highway": apexHighway,
  "fruit-merge": fruitMerge, "nuts-bolts": nutsBolts, "color-blocks": colorBlocks, "water-sort": waterSort, "color-connect": colorConnect,
};
