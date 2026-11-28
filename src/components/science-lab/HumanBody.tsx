"use client";

import { motion } from "framer-motion";
import { audioManager } from "@/lib/audio/AudioManager";
import { SPRING, VIEW, pin, useLoop, type SceneProps } from "./types";

const SKIN = "#ffd9b8";
const LINE = "#c98f65";
const BRAIN = "#f9a8c9";
const BRAIN_EDGE = "#d9709b";
const LUNG = "#ffb0a6";
const LUNG_EDGE = "#e0766a";
const AIRWAY = "#f5c6b4";
const AIRWAY_EDGE = "#d9947c";
const DIAPHRAGM = "#e07b6f";
const HEART = "#e8475f";
const HEART_EDGE = "#b02139";
const ARTERY = "#d7263d";
const VEIN = "#4f7fe0";
const VEIN_EDGE = "#2f5bb8";
const TUMMY = "#ffa94d";
const TUMMY_EDGE = "#e8790c";
const GUT = "#ffc98f";
const GUT_EDGE = "#e89a4c";
const NERVE = "#ffc933";
const NERVE_EDGE = "#f08c00";

/** A child's resting heart: about 75 beats a minute. */
const BEAT = 0.8;
/** A calm child's breath: about 20 a minute, breathing out taking longer than breathing in. */
const BREATH = 3;
const INHALE = 0.4;

// Ventricles squeeze fast ("lub" as they start, "dub" as they finish), relax, fill, then the atria top them up.
const BEAT_TIMES = [0, 0.1, 0.38, 0.52, 0.8, 0.92, 1];
const BEAT_SCALE = { scaleX: [1, 0.93, 0.94, 1, 1, 1.02, 1], scaleY: [1, 0.87, 0.9, 1, 1, 1.03, 1] };

/** Where each organ sits in the small body, for the magnifier's cone. */
const ANCHOR: Record<number, readonly [number, number]> = { 1: [110, 30], 2: [116, 124], 3: [104, 112], 4: [122, 160] };
const LENS = { x: 288, y: 150, r: 104 };

type Pt = readonly [number, number];
const FADE = 0.03;

/**
 * Keyframes that carry a dot along `pts` at an even speed between `from` and `to` (fractions of its loop),
 * hidden the rest of the time. Keep `from` >= 0.04 and `to` <= 0.96.
 */
function route(pts: readonly Pt[], from: number, to: number) {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let run = 0;
  const along = lens.map((l) => from + ((run += l) / total) * (to - from));
  const [first, last] = [pts[0], pts[pts.length - 1]];
  return {
    x: [first[0], first[0], ...pts.map((p) => p[0]), last[0], last[0]],
    y: [first[1], first[1], ...pts.map((p) => p[1]), last[1], last[1]],
    opacity: [0, 0, 1, ...along.map(() => 1), 0, 0],
    times: [0, from - FADE, from, ...along, to + FADE, 1],
  };
}

function Dot({ pts, from, to, dur, delay = 0, r = 4, fill, stroke }: { pts: readonly Pt[]; from: number; to: number; dur: number; delay?: number; r?: number; fill: string; stroke: string }) {
  const loop = useLoop();
  const k = route(pts, from, to);
  return (
    <motion.circle r={r} fill={fill} stroke={stroke} strokeWidth="1.5" initial={{ x: pts[0][0], y: pts[0][1], opacity: 0 }} animate={{ x: k.x, y: k.y, opacity: k.opacity }} transition={loop({ duration: dur, times: k.times, ease: "linear", delay })} />
  );
}

/** A tube with an outline: a darker stroke under a lighter one. */
function Tube({ d, w, fill, edge }: { d: string; w: number; fill: string; edge: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={edge} strokeWidth={w + 3} />
      <path d={d} stroke={fill} strokeWidth={w} />
    </g>
  );
}

/**
 * A simple real heart seen from the front: its point (apex) tips down and to the body's left, the red aorta
 * arches out of the top and the blue vena cava brings blood back in on the body's right.
 */
function HeartArt() {
  return (
    <g>
      <Tube d="M-4,-38 C-6,-70 0,-84 18,-84 C36,-84 44,-70 44,-50" w={15} fill={ARTERY} edge={HEART_EDGE} />
      <Tube d="M2,-80 L-2,-100 M16,-84 L16,-104 M30,-80 L36,-98" w={7} fill={ARTERY} edge={HEART_EDGE} />
      <Tube d="M-32,-30 L-32,-96" w={15} fill={VEIN} edge={VEIN_EDGE} />
      <ellipse cx="-44" cy="-20" rx="15" ry="13" fill={HEART} stroke={HEART_EDGE} strokeWidth="3" />
      <ellipse cx="40" cy="-34" rx="12" ry="9" fill={HEART} stroke={HEART_EDGE} strokeWidth="3" />
      <path d="M-36,-34 C-58,-22 -62,14 -40,38 C-22,58 2,72 26,74 C34,74 40,68 44,58 C56,30 58,-6 46,-26 C36,-42 12,-46 -6,-42 C-18,-40 -28,-38 -36,-34 Z" fill={HEART} stroke={HEART_EDGE} strokeWidth="4" />
      <path d="M8,-40 C2,-6 10,36 32,70" stroke={HEART_EDGE} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="-30" cy="-4" rx="7" ry="16" fill="#ffffff" opacity="0.35" transform="rotate(20 -30 -4)" />
    </g>
  );
}

/** The heart squeezing on its own rhythm, around the middle of its body. */
function BeatingHeart() {
  const loop = useLoop();
  return (
    <motion.g animate={BEAT_SCALE} transition={loop({ duration: BEAT, times: BEAT_TIMES, ease: "easeOut" })} style={pin(4, 16)}>
      <HeartArt />
    </motion.g>
  );
}

const STOMACH = "M-22,-46 C-20,-20 -18,0 -30,10 C-38,16 -48,16 -56,14 L-66,14 L-66,28 C-40,52 10,60 36,40 C56,24 60,-10 54,-34 C48,-58 30,-72 10,-70 C-4,-69 -10,-58 -8,-48 Z";

/** A J-shaped stomach: the food pipe enters at the top, the round top bulges to the body's left, the exit is on the right. */
function StomachArt() {
  return <path d={STOMACH} fill={TUMMY} stroke={TUMMY_EDGE} strokeWidth="4" strokeLinejoin="round" />;
}

const DUODENUM = "M-64,21 C-82,22 -84,44 -70,50";
/** The small intestine folds back and forth under the stomach. */
const INTESTINE = `${DUODENUM} C-50,58 -30,44 -12,52 C6,60 24,46 42,54 C58,62 54,78 38,78 C20,78 6,68 -12,76 C-28,84 -46,72 -56,82`;

/** Which way each arm hangs from the shoulder: shoulder, elbow, wrist. */
const ARMS = [
  { d: -1, pts: [[80, 92], [66, 142], [62, 186]] as const },
  { d: 1, pts: [[140, 92], [154, 142], [158, 186]] as const },
];

/** The small body with tappable organs on the left, and the chosen organ blown up with its job on the right. */
export function HumanBody({ step, go }: SceneProps) {
  const loop = useLoop();
  const dim = (n: number) => (step === 0 || step === n ? 1 : 0.28);
  const pick = (n: number) => {
    audioManager.playPop(n);
    go(n);
  };
  const tap = { className: "cursor-pointer", fill: "transparent", role: "button" };
  const breath = loop({ duration: BREATH, times: [0, INHALE, 1] });
  // the chest lifts the head and shoulders a little on every breath in
  const rise = { y: [0, -1.5, 0] };
  // the brain's message runs down the spinal cord and along the arm, then the arm waves
  const wave = loop({ duration: 3.6, times: [0, 0.34, 0.46, 0.56, 0.66, 0.76, 0.86, 1] });

  return (
    <svg viewBox={VIEW} className="h-full w-full" role="img" aria-label="A human body and the organ you are learning about">
      <rect width="400" height="300" fill="#fdf6e3" />
      <defs>
        <clipPath id="hb-lens"><circle cx={LENS.x} cy={LENS.y} r={LENS.r - 6} /></clipPath>
      </defs>

      {/* the magnifier's cone, from the organ to the bubble */}
      <motion.path d={cone(ANCHOR[step] ?? ANCHOR[2])} fill="#ffffff" stroke="#e5d9bd" strokeWidth="3" strokeLinejoin="round" initial={false} animate={{ d: cone(ANCHOR[step] ?? ANCHOR[2]), opacity: step === 0 ? 0 : 0.85 }} transition={SPRING} />

      {/* legs and feet */}
      <g>
        <Tube d="M96,196 L94,270 M124,196 L126,270" w={22} fill={SKIN} edge={LINE} />
        <ellipse cx="88" cy="276" rx="15" ry="7" fill={SKIN} stroke={LINE} strokeWidth="2" />
        <ellipse cx="132" cy="276" rx="15" ry="7" fill={SKIN} stroke={LINE} strokeWidth="2" />
      </g>
      {/* arms hang beside the body; the right one (on our left) waves hello when the brain says so */}
      {ARMS.map(({ d, pts }) => {
        const [s, e, w] = pts;
        const waver = d < 0 && step === 1;
        const nerve = { stroke: NERVE, strokeWidth: 2.5, fill: "none", animate: { opacity: step === 1 ? 1 : 0 } };
        return (
          <motion.g key={d} animate={rise} transition={breath}>
            {/* the upper arm swings out from the shoulder, the forearm comes up at the elbow and waves */}
            <motion.g animate={{ rotate: waver ? [0, 0, 60, 60, 60, 60, 60, 0] : 0 }} transition={waver ? wave : SPRING} style={pin(s[0], s[1])}>
              <motion.g animate={{ rotate: waver ? [0, 0, 110, 90, 122, 90, 110, 0] : 0 }} transition={waver ? wave : SPRING} style={pin(e[0], e[1])}>
                <Tube d={`M${e[0]},${e[1]} L${w[0]},${w[1]}`} w={15} fill={SKIN} edge={LINE} />
                <circle cx={w[0] - d} cy={w[1] + 7} r="9.5" fill={SKIN} stroke={LINE} strokeWidth="2" />
                <motion.path d={`M${e[0]},${e[1]} L${w[0]},${w[1] + 6}`} {...nerve} />
              </motion.g>
              <Tube d={`M${s[0]},${s[1]} L${e[0]},${e[1]}`} w={16} fill={SKIN} edge={LINE} />
              <motion.path d={`M${s[0]},${s[1]} L${e[0]},${e[1]}`} {...nerve} />
              {waver && <Dot pts={[s, e, [w[0], w[1] + 6]]} from={0.17} to={0.32} dur={3.6} r={4} fill={NERVE} stroke={NERVE_EDGE} />}
            </motion.g>
          </motion.g>
        );
      })}
      <rect x="102" y="60" width="16" height="22" fill={SKIN} stroke={LINE} strokeWidth="2" />
      <path d="M84,80 L136,80 C146,80 150,88 149,98 L144,180 C143,194 136,202 124,202 L96,202 C84,202 77,194 76,180 L71,98 C70,88 74,80 84,80 Z" fill={SKIN} stroke={LINE} strokeWidth="2" />

      {/* nerves: the spinal cord and the ones to the legs, while the brain is the topic */}
      <motion.g animate={{ opacity: step === 1 ? 1 : 0 }} stroke={NERVE} strokeWidth="2.5" fill="none" strokeLinejoin="round">
        <path d="M110,56 L110,190 M110,190 L96,200 L94,272 M110,190 L124,200 L126,272 M80,92 L110,88 L140,92" />
      </motion.g>
      {step === 1 && (
        <>
          <Dot pts={[[110, 40], [110, 88], [80, 92]]} from={0.04} to={0.16} dur={3.6} r={4} fill={NERVE} stroke={NERVE_EDGE} />
          <Dot pts={[[110, 40], [110, 190], [124, 200], [126, 272]]} from={0.04} to={0.42} dur={3.6} delay={0.9} r={4} fill={NERVE} stroke={NERVE_EDGE} />
          <Dot pts={[[110, 40], [110, 190], [96, 200], [94, 272]]} from={0.04} to={0.42} dur={3.6} delay={2.1} r={4} fill={NERVE} stroke={NERVE_EDGE} />
        </>
      )}

      {/* food pipe, from the mouth past the heart to the stomach */}
      <motion.path d="M110,62 L110,120 Q111,140 118,150" stroke={AIRWAY_EDGE} strokeWidth="3.5" fill="none" strokeLinecap="round" animate={{ opacity: step === 4 ? 1 : 0 }} />
      {step === 4 && <Dot pts={[[110, 58], [110, 120], [118, 150], [122, 158]]} from={0.04} to={0.6} dur={2.4} r={3.5} fill="#ff6b6b" stroke="#c92a2a" />}

      {/* windpipe, lungs and the dome-shaped breathing muscle under them */}
      <motion.g animate={{ opacity: dim(3) }}>
        <Tube d="M110,62 L110,96 M110,96 L101,104 M110,96 L119,104" w={4} fill={AIRWAY} edge={AIRWAY_EDGE} />
        <motion.path d="M78,143 Q110,128 142,143" stroke={DIAPHRAGM} strokeWidth="3" fill="none" strokeLinecap="round" animate={{ y: [0, 3, 0] }} transition={breath} />
        <motion.g animate={{ scaleX: [1, 1.04, 1], scaleY: [1, 1.06, 1] }} transition={breath} style={pin(110, 88)}>
          <path d="M100,90 C92,86 80,92 79,108 L78,136 C78,141 82,143 88,141 L104,137 C106,136 107,134 107,131 L106,98 C106,93 104,90 100,90 Z" fill={LUNG} stroke={LUNG_EDGE} strokeWidth="2" />
          <path d="M120,90 C116,90 114,93 114,98 L114,114 C114,120 124,122 124,130 L123,137 C123,140 126,142 130,141 L138,141 C142,141 142,138 142,134 L141,108 C140,92 128,86 120,90 Z" fill={LUNG} stroke={LUNG_EDGE} strokeWidth="2" />
        </motion.g>
      </motion.g>

      {/* the heart beats all the time, a little left of the middle */}
      <motion.g animate={{ opacity: dim(2) }}>
        <g transform="translate(116 122) scale(0.2)">
          <BeatingHeart />
        </g>
      </motion.g>

      {/* stomach and the curly intestine below it */}
      <motion.g animate={{ opacity: dim(4) }}>
        <g transform="translate(122 160) scale(0.22)">
          <Tube d={DUODENUM} w={14} fill={GUT} edge={GUT_EDGE} />
        </g>
        <path d="M106,171 C96,170 86,178 95,184 C102,189 108,180 116,184 C125,188 128,194 119,197 C111,200 100,198 95,194" stroke={GUT_EDGE} strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <path d="M106,171 C96,170 86,178 95,184 C102,189 108,180 116,184 C125,188 128,194 119,197 C111,200 100,198 95,194" stroke={GUT} strokeWidth="4" fill="none" strokeLinecap="round" />
        <g transform="translate(122 160) scale(0.22)">
          <motion.g animate={{ scaleX: step === 4 ? [1, 1.05, 0.97, 1] : 1, scaleY: step === 4 ? [1, 0.96, 1.04, 1] : 1 }} transition={step === 4 ? loop({ duration: 2.4 }) : SPRING} style={pin(0, -10)}>
            <StomachArt />
          </motion.g>
        </g>
      </motion.g>

      {/* head, rising with each breath */}
      <motion.g animate={rise} transition={breath}>
        <circle cx="110" cy="40" r="28" fill={SKIN} stroke={LINE} strokeWidth="2" />
        <motion.g animate={{ opacity: dim(1) }}>
          <path d="M110,21 C104,15 92,16 90,26 C87,34 94,41 102,40 C106,41 109,39 110,37 C111,39 114,41 118,40 C126,41 133,34 130,26 C128,16 116,15 110,21 Z" fill={BRAIN} stroke={BRAIN_EDGE} strokeWidth="1.5" />
          <path d="M110,21 L110,37 M96,24 Q100,28 96,32 M124,24 Q120,28 124,32" stroke={BRAIN_EDGE} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </motion.g>
        {/* eyes blink now and then */}
        <motion.g animate={{ scaleY: [1, 1, 0.1, 1, 1] }} transition={loop({ duration: 4.2, times: [0, 0.9, 0.93, 0.96, 1], ease: "linear" })} style={pin(110, 47)}>
          <circle cx="100" cy="47" r="2.6" fill="#3b2f4a" />
          <circle cx="120" cy="47" r="2.6" fill="#3b2f4a" />
        </motion.g>
        <path d="M102,55 Q110,61 118,55" stroke="#3b2f4a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </motion.g>

      {/* big, forgiving tap areas: the head for the brain, the chest for the lungs, the belly for the tummy */}
      <rect x="72" y="82" width="76" height="62" {...tap} onClick={() => pick(3)} aria-label="Lungs" />
      <rect x="72" y="144" width="76" height="60" {...tap} onClick={() => pick(4)} aria-label="Tummy" />
      <circle cx="116" cy="124" r="17" {...tap} onClick={() => pick(2)} aria-label="Heart" />
      <circle cx="110" cy="38" r="32" {...tap} onClick={() => pick(1)} aria-label="Brain" />

      {/* magnifier bubble */}
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#ffffff" stroke="#e5d9bd" strokeWidth="6" />
      <g clipPath="url(#hb-lens)">
        <g transform={`translate(${LENS.x} ${LENS.y})`}>
          {step === 0 && (
            <motion.text textAnchor="middle" y="22" fontSize="64" animate={{ x: [0, -12, 0] }} transition={loop({ duration: 1.2 })}>👈</motion.text>
          )}
          {step === 1 && <BigBrain />}
          {step === 2 && <BigHeart />}
          {step === 3 && <BigLungs />}
          {step === 4 && <BigTummy />}
        </g>
      </g>
      <g transform={`translate(${LENS.x} ${LENS.y})`}>
        {step === 2 && <HeartLabel />}
        {step === 3 && <BreathLabel />}
      </g>
    </svg>
  );
}

/** A wedge from the organ in the small body out to the two edges of the bubble it touches. */
function cone([px, py]: readonly [number, number]) {
  const dx = px - LENS.x;
  const dy = py - LENS.y;
  const theta = Math.atan2(dy, dx);
  const alpha = Math.acos(LENS.r / Math.hypot(dx, dy));
  const at = (a: number) => `${(LENS.x + LENS.r * Math.cos(a)).toFixed(1)},${(LENS.y + LENS.r * Math.sin(a)).toFixed(1)}`;
  return `M${at(theta - alpha)} L${px},${py} L${at(theta + alpha)} Z`;
}

const CORTEX: readonly Pt[] = [[-30, -40], [30, -46], [-50, -6]];

/** The brain from the side (face on our left), with messages zipping down the brain stem into the spinal cord. */
function BigBrain() {
  const loop = useLoop();
  return (
    <g>
      <Tube d="M10,14 C16,34 14,50 10,64 L8,120" w={14} fill="#f7b6cb" edge={BRAIN_EDGE} />
      <ellipse cx="40" cy="30" rx="26" ry="15" fill="#f493b5" stroke={BRAIN_EDGE} strokeWidth="3" />
      <path d="M18,28 Q40,20 62,28 M20,36 Q40,30 60,36" stroke={BRAIN_EDGE} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-70,8 C-80,-24 -60,-60 -18,-66 C22,-72 62,-52 70,-20 C76,2 66,18 50,20 C40,22 30,16 20,18 C4,22 -10,30 -30,28 C-48,28 -64,24 -70,8 Z" fill={BRAIN} stroke={BRAIN_EDGE} strokeWidth="3" />
      <path
        d="M-44,6 C-24,-4 -4,-8 18,-2 M6,-68 C0,-50 10,-36 2,-20 M-52,-30 C-40,-40 -30,-26 -20,-36 M-36,-54 C-24,-44 -14,-56 -4,-48 M24,-50 C32,-40 44,-48 52,-36 M30,-20 C40,-28 50,-14 60,-22 M-60,-6 C-52,-16 -42,-8 -34,-16 M-30,16 C-18,10 -4,18 8,10"
        stroke={BRAIN_EDGE}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {CORTEX.map((p, i) => (
        <g key={i}>
          <motion.circle cx={p[0]} cy={p[1]} r="10" fill={NERVE} initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.4, 0], opacity: [0, 0.8, 0] }} transition={loop({ duration: 2.4, delay: i * 0.8, times: [0, 0.08, 0.2], ease: "easeOut" })} style={pin(p[0], p[1])} />
          <Dot pts={[p, [4, -4], [12, 30], [10, 64], [8, 112]]} from={0.06} to={0.6} dur={2.4} delay={i * 0.8} r={5} fill={NERVE} stroke={NERVE_EDGE} />
        </g>
      ))}
    </g>
  );
}

const AORTA: readonly Pt[] = [[-4, -38], [-6, -66], [2, -82], [18, -84], [34, -80], [44, -60]];

/** The heart squeezing: red blood spurts out of the aorta, then blue blood flows back in while it relaxes. */
function BigHeart() {
  return (
    <g transform="translate(-4 4) scale(0.82)">
      <BeatingHeart />
      <Dot pts={AORTA} from={0.05} to={0.4} dur={BEAT} r={5} fill="#ff8095" stroke={HEART_EDGE} />
      <Dot pts={[[-4, -38], [-6, -66], [2, -82], [-2, -112]]} from={0.08} to={0.4} dur={BEAT} r={4} fill="#ff8095" stroke={HEART_EDGE} />
      <Dot pts={[[-32, -112], [-32, -36]]} from={0.45} to={0.92} dur={BEAT} r={5} fill="#a9c3ff" stroke={VEIN_EDGE} />
    </g>
  );
}

/** "lub" pops as the squeeze starts, "dub" as it ends. */
function HeartLabel() {
  const loop = useLoop();
  const t = loop({ duration: BEAT, ease: "easeOut", times: [0, 0.1, 0.38, 0.48, 1] });
  return (
    <g fontSize="24" fontWeight="800" fill={HEART_EDGE} textAnchor="middle">
      <motion.text x="-28" y="-118" animate={{ opacity: [1, 0.6, 0.35, 0.35, 1], scale: [1.25, 1, 1, 1, 1.25] }} transition={t} style={pin(-28, -126)}>lub</motion.text>
      <motion.text x="28" y="-118" animate={{ opacity: [0.35, 0.35, 1, 0.6, 0.35], scale: [1, 1, 1.25, 1, 1] }} transition={t} style={pin(28, -126)}>dub</motion.text>
    </g>
  );
}

/** Lungs with their lobes (three on the body's right, two on the left with a dip for the heart). */
function BigLungs() {
  const loop = useLoop();
  const t = loop({ duration: BREATH, times: [0, INHALE, 1] });
  const grow = { scaleX: [0.94, 1.06, 0.94], scaleY: [0.93, 1.07, 0.93] };
  const airIn: Pt[][] = [
    [[0, -104], [0, -40], [-26, -18], [-44, 6]],
    [[0, -104], [0, -40], [26, -18], [44, 6]],
  ];
  return (
    <g>
      {/* the diaphragm pulls down and flattens to breathe in, and domes back up to breathe out */}
      <motion.path
        fill={DIAPHRAGM}
        stroke="#b0544a"
        strokeWidth="3"
        initial={false}
        animate={{
          d: [
            "M-96,62 C-60,40 -30,38 0,44 C30,38 60,40 96,62 L96,76 C60,54 30,52 0,58 C-30,52 -60,54 -96,76 Z",
            "M-96,72 C-60,60 -30,58 0,62 C30,58 60,60 96,72 L96,86 C60,74 30,72 0,76 C-30,72 -60,74 -96,86 Z",
            "M-96,62 C-60,40 -30,38 0,44 C30,38 60,40 96,62 L96,76 C60,54 30,52 0,58 C-30,52 -60,54 -96,76 Z",
          ],
        }}
        transition={t}
      />
      <Tube d="M0,-110 L0,-40 M0,-40 L-26,-18 M0,-40 L26,-18" w={12} fill={AIRWAY} edge={AIRWAY_EDGE} />
      <path d="M-6,-96 h12 M-6,-84 h12 M-6,-72 h12 M-6,-60 h12" stroke={AIRWAY_EDGE} strokeWidth="2" />
      <motion.g animate={grow} transition={t} style={pin(-30, -62)}>
        <path d="M-30,-66 C-48,-66 -70,-40 -76,-6 C-82,28 -80,52 -72,58 C-60,62 -40,52 -20,50 C-12,50 -8,46 -8,38 L-8,-46 C-8,-58 -18,-66 -30,-66 Z" fill={LUNG} stroke={LUNG_EDGE} strokeWidth="4" />
        <path d="M-74,36 C-56,20 -36,-14 -22,-34 M-77,-4 C-62,-6 -50,-4 -42,2" stroke={LUNG_EDGE} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M-26,-18 L-40,4 L-46,28 M-40,4 L-58,12 M-30,-8 L-22,20" stroke={AIRWAY_EDGE} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      </motion.g>
      <motion.g animate={grow} transition={t} style={pin(30, -62)}>
        <path d="M30,-66 C18,-66 8,-58 8,-46 L8,4 C8,16 26,18 28,32 L26,46 C26,52 34,56 42,56 C56,58 70,58 74,52 C80,40 80,20 76,-6 C70,-40 48,-66 30,-66 Z" fill={LUNG} stroke={LUNG_EDGE} strokeWidth="4" />
        <path d="M74,-20 C56,-8 42,14 32,36" stroke={LUNG_EDGE} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M26,-18 L42,4 L50,28 M42,4 L60,8 M32,-8 L26,8" stroke={AIRWAY_EDGE} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      </motion.g>
      {/* the heart tucked into the dip in the left lung */}
      <g transform="translate(12 30) scale(0.3)">
        <BeatingHeart />
      </g>
      {/* fresh air in, used air out */}
      {airIn.map((pts, i) => (
        <g key={i}>
          {[0, 1].map((j) => (
            <Dot key={j} pts={pts} from={0.04 + j * 0.08} to={INHALE - 0.02 + j * 0.04} dur={BREATH} r={5} fill="#d6f0ff" stroke="#4fa8d8" />
          ))}
          {[0, 1].map((j) => (
            <Dot key={`o${j}`} pts={[...pts].reverse()} from={INHALE + 0.06 + j * 0.1} to={0.86 + j * 0.06} dur={BREATH} r={4.5} fill="#e9e4ef" stroke="#9a8fae" />
          ))}
        </g>
      ))}
    </g>
  );
}

function BreathLabel() {
  const loop = useLoop();
  const t = loop({ duration: BREATH, times: [0, 0.03, INHALE - 0.03, INHALE + 0.03, 0.97, 1], ease: "linear" });
  return (
    <g fontSize="22" fontWeight="800" textAnchor="middle">
      <motion.text y="-118" fill="#2f8fc4" animate={{ opacity: [1, 1, 1, 0, 0, 1] }} transition={t}>breathe in</motion.text>
      <motion.text y="-118" fill="#7d7192" animate={{ opacity: [0, 0, 0, 1, 1, 0] }} transition={t}>breathe out</motion.text>
    </g>
  );
}

const FOOD = [
  { e: "🍎", c: "#ff6b6b" },
  { e: "🥕", c: "#ff922b" },
  { e: "🍞", c: "#e0a96d" },
];
const SWIRL: readonly Pt[] = [[4, -20], [30, -34], [40, 0], [14, 26], [-20, 24], [-44, 18], [-64, 21], [-80, 36], [-70, 50], [-50, 56], [-30, 47], [-12, 52], [6, 58], [24, 49]];

/** Food slides down the food pipe, gets churned in the stomach and leaves in tiny bits for the intestine. */
function BigTummy() {
  const loop = useLoop();
  const dur = 4.8;
  return (
    <g transform="translate(4 -14) scale(0.86)">
      <Tube d={INTESTINE} w={13} fill={GUT} edge={GUT_EDGE} />
      <Tube d="M-15,-120 L-15,-46" w={14} fill={AIRWAY} edge={AIRWAY_EDGE} />
      <motion.g animate={{ scaleX: [1, 1.05, 0.97, 1], scaleY: [1, 0.96, 1.04, 1] }} transition={loop({ duration: 2.4 })} style={pin(0, -10)}>
        <StomachArt />
        <path d="M-2,-56 C20,-60 40,-40 42,-14 M-6,30 C14,36 30,28 40,14" stroke={TUMMY_EDGE} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5" />
      </motion.g>
      {FOOD.map((f, i) => {
        const k = route([[-15, -116], [-15, -50], [4, -20]], 0.04, 0.3);
        return (
          <g key={f.e}>
            <motion.text textAnchor="middle" dominantBaseline="central" fontSize="24" initial={{ x: -15, y: -116, opacity: 0 }} animate={{ x: k.x, y: k.y, opacity: k.opacity, scale: [1, 1, 1, 1, 0.5, 0.5, 0.5] }} transition={loop({ duration: dur, delay: i * (dur / 3), times: k.times, ease: "linear" })}>
              {f.e}
            </motion.text>
            {[0, 1, 2].map((j) => (
              <Dot key={j} pts={SWIRL.map(([x, y]) => [x + (j - 1) * 6, y + ((j * 7) % 5) - 2] as const)} from={0.34 + j * 0.03} to={0.9 + j * 0.02} dur={dur} delay={i * (dur / 3)} r={3.5} fill={f.c} stroke="#ffffff" />
            ))}
          </g>
        );
      })}
    </g>
  );
}
