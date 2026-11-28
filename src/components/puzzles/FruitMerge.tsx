"use client";

import { useEffect, useRef, useState } from "react";
import { useRaf } from "@/components/arcade/useRaf";
import { useAppReducedMotion } from "@/components/ReducedMotionProvider";
import { finishActivity } from "@/lib/activity";
import { readBest, saveBest } from "@/lib/arcade/storage";
import { audioManager } from "@/lib/audio/AudioManager";
import { clampDropX, drop, DROP_Y, FRUITS, H, LINE_Y, makeRoom, MAX, newWorld, nextKind, stepWorld, W, type MergeEvent, type MergeWorld } from "@/lib/puzzles/merge";
import { BigButton, LAYOUT, Pill, PuzzleBar, PuzzleCard, ToolButton } from "./PuzzleKit";

const MODULE_ID = "fruit-merge";
const INTRO = "Drop the fruit into the box. Two of the same fruit squash into a bigger one. Can you make a watermelon?";
const COOLDOWN = 0.55;
/** Fruit sitting over the line this long fills the box */
const FULL_AFTER = 2.5;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

function drawFruit(ctx: CanvasRenderingContext2D, x: number, y: number, lvl: number, scale: number, squash: number, alpha = 1) {
  const f = FRUITS[lvl];
  const r = f.r * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(1 + squash, 1 - squash);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = f.color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.28, r * 0.17, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fill();
  ctx.font = `${Math.round(r * 1.25)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(f.emoji, 0, r * 0.08);
  ctx.restore();
}

interface View {
  aim: number;
  next: number;
  cool: number;
  clock: number;
  full: boolean;
  reduced: boolean;
  sparks: Spark[];
}

function draw(ctx: CanvasRenderingContext2D, w: MergeWorld, v: View) {
  const c = ctx.canvas;
  const dpr = c.width / W;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // Box
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#fff4d6");
  bg.addColorStop(1, "#ffd9a0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // The "full" line, red and pulsing while fruit sits over it
  const warn = w.danger > 0.2;
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = warn ? 4 : 2;
  ctx.strokeStyle = warn ? `rgba(255,60,60,${0.5 + 0.5 * Math.sin(v.clock * 12)})` : "rgba(180,120,60,0.45)";
  ctx.beginPath();
  ctx.moveTo(0, LINE_Y);
  ctx.lineTo(W, LINE_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Dropper and guide line
  if (!v.full) {
    const lvl = v.next;
    const x = clampDropX(v.aim, lvl);
    ctx.strokeStyle = "rgba(120,80,40,0.25)";
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.moveTo(x, DROP_Y);
    ctx.lineTo(x, H);
    ctx.stroke();
    ctx.setLineDash([]);
    if (v.cool < COOLDOWN * 0.6) {
      const bob = v.reduced ? 0 : Math.sin(v.clock * 4) * 3;
      drawFruit(ctx, x, DROP_Y + bob, lvl, easeOutBack(Math.min(1, 1 - v.cool / (COOLDOWN * 0.6) + 0.001)), 0);
    }
  }

  for (const f of w.fruits) {
    const pop = f.age < 0.25 && !v.reduced ? 0.55 + 0.45 * easeOutBack(f.age / 0.25) : 1;
    const breathe = v.reduced ? 0 : Math.sin(v.clock * 2.2 + f.id) * 0.012;
    drawFruit(ctx, f.x, f.y, f.lvl, pop, f.squash + breathe);
  }
  for (const s of v.sparks) {
    ctx.globalAlpha = Math.min(1, s.life / 0.4);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export default function FruitMerge() {
  const reduced = useAppReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const world = useRef<MergeWorld>(newWorld());
  const sparks = useRef<Spark[]>([]);
  const aim = useRef(W / 2);
  const cool = useRef(0);
  const clock = useRef(0);
  const madeBest = useRef(0);
  /** One star a game (a watermelon or the first full box), so filling the box over and over earns nothing extra */
  const starred = useRef(false);
  const [queue, setQueue] = useState<[number, number]>(() => [nextKind(Math.random), nextKind(Math.random)]);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readBest(MODULE_ID));
  const [full, setFull] = useState(false);
  const [biggest, setBiggest] = useState(0);
  const queueRef = useRef(queue);
  const fullRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => audioManager.speak(INTRO), 500);
    return () => clearTimeout(t);
  }, []);

  const toWorldX = (clientX: number) => {
    const r = canvasRef.current?.getBoundingClientRect();
    return r ? ((clientX - r.left) / r.width) * W : W / 2;
  };

  const release = () => {
    if (fullRef.current || cool.current > 0) return;
    const [now, after] = queueRef.current;
    drop(world.current, aim.current, now);
    cool.current = COOLDOWN;
    const q: [number, number] = [after, nextKind(Math.random)];
    queueRef.current = q;
    setQueue(q);
    audioManager.playPop(1);
  };

  const sparkle = (e: MergeEvent) => {
    if (reduced) return;
    const color = FRUITS[e.lvl].color;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const s = 120 + Math.random() * 160;
      sparks.current.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.7, color: i % 3 ? color : "#fff6a8" });
    }
  };

  useRaf((dt) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    clock.current += dt;
    const w = world.current;
    if (!fullRef.current) {
      cool.current = Math.max(0, cool.current - dt);
      const events = stepWorld(w, dt);
      for (const e of events) {
        sparkle(e);
        audioManager.playNote(Math.min(9, e.lvl));
        if (e.lvl > madeBest.current) {
          madeBest.current = e.lvl;
          setBiggest(e.lvl);
          if (e.lvl >= 6) audioManager.speak(`You made a ${FRUITS[e.lvl].name}!`);
          if (e.lvl === MAX && !starred.current) {
            starred.current = true;
            void finishActivity(MODULE_ID, { score: w.score, variant: "watermelon" });
          }
        }
      }
      if (events.length) setScore(w.score);
      if (w.danger > FULL_AFTER) {
        fullRef.current = true;
        setFull(true);
        if (saveBest(MODULE_ID, w.score)) setBest(w.score);
        audioManager.speak(`The box is full! You scored ${w.score}.`);
        if (!starred.current) {
          starred.current = true;
          // The star celebration plays its own jingle
          void finishActivity(MODULE_ID, { score: w.score });
        } else audioManager.play("success");
      }
    }
    sparks.current = sparks.current.filter((s) => (s.life -= dt) > 0);
    for (const s of sparks.current) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 600 * dt;
    }
    draw(ctx, w, { aim: aim.current, next: queueRef.current[0], cool: cool.current, clock: clock.current, full: fullRef.current, reduced, sparks: sparks.current });
  });

  // Crisp on high-density screens
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    c.width = W * dpr;
    c.height = H * dpr;
  }, []);

  const keepGoing = () => {
    for (const e of makeRoom(world.current)) sparkle(e);
    fullRef.current = false;
    setFull(false);
    audioManager.play("success");
  };

  const newGame = () => {
    if (saveBest(MODULE_ID, world.current.score)) setBest(world.current.score);
    world.current = newWorld();
    sparks.current = [];
    madeBest.current = 0;
    starred.current = false;
    fullRef.current = false;
    cool.current = 0;
    setBiggest(0);
    setScore(0);
    setFull(false);
    audioManager.playPop(2);
  };

  return (
    <div className={LAYOUT.page}>
      <PuzzleBar
        info={
          <>
            <Pill>Score {score}</Pill>
            <Pill>Best {Math.max(best, score)}</Pill>
            <Pill>
              Next <span aria-label={FRUITS[queue[1]].name}>{FRUITS[queue[1]].emoji}</span>
            </Pill>
          </>
        }
      >
        <ToolButton icon="🔄" label="New game" onClick={newGame} />
      </PuzzleBar>

      {/* Box width from the screen height (W:H is 9:14), never below a playable size; sideways it fills the height */}
      <div
        className={`relative w-full max-w-[min(26rem,max(15rem,calc((100dvh_-_16rem)*9/14)))] rounded-[2rem] border-8 border-amber-700 bg-amber-700 shadow-xl short:w-[max(11rem,calc((100dvh_-_8rem)*9/14))] short:max-w-none ${LAYOUT.board}`}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="block h-auto w-full touch-none select-none rounded-3xl"
          aria-label="Fruit box: move to aim, let go to drop the fruit"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            aim.current = toWorldX(e.clientX);
          }}
          onPointerMove={(e) => {
            aim.current = toWorldX(e.clientX);
          }}
          onPointerUp={(e) => {
            aim.current = toWorldX(e.clientX);
            release();
          }}
        />
        <PuzzleCard show={full} emoji={FRUITS[biggest].emoji} title="The box is full!">
          <p className="text-xl font-bold text-muted">
            Score {score} · biggest: {FRUITS[biggest].name}
          </p>
          <BigButton onClick={keepGoing}>Make room ✨</BigButton>
          <button type="button" onClick={newGame} className="text-lg font-bold text-muted underline">
            New game
          </button>
        </PuzzleCard>
      </div>

      {/* The fruit ladder: what squashes into what */}
      <div className={`flex flex-wrap items-center justify-center gap-0.5 text-2xl ${LAYOUT.side}`} aria-label="Fruit order, small to big">
        {FRUITS.map((f, i) => (
          <span key={f.name} className={`transition-transform ${i <= Math.max(biggest, 4) ? "" : "opacity-40 grayscale"} ${i === biggest && score ? "scale-125" : ""}`} title={f.name}>
            {f.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}
