import type { LearningModule } from "@/data/modules";
import { MODULE_ART } from "./art/module-art";

/** Different wobbly blob shapes, picked per module so neighbouring cards don't look identical. */
const BLOBS = ["46% 54% 58% 42% / 52% 44% 56% 48%", "58% 42% 46% 54% / 44% 56% 44% 56%", "50% 50% 38% 62% / 58% 42% 58% 42%", "40% 60% 52% 48% / 50% 54% 46% 50%"];

function hash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** A sticker-style badge: the emoji on a bright blob with a white edge, a shine and sparkles. */
export function ModuleIcon({ module: m, size = 88 }: { module: Pick<LearningModule, "id" | "icon" | "colorToken">; size?: number }) {
  const h = hash(m.id);
  const art = MODULE_ART[m.id];
  const c = `var(--color-${m.colorToken})`;
  return (
    <span
      aria-hidden
      className="module-icon relative inline-flex items-center justify-center"
      style={{ width: size, height: size, animationDelay: `${(h % 20) / 10}s` }}
    >
      <span
        className="absolute inset-0"
        style={{
          borderRadius: BLOBS[h % BLOBS.length],
          background: `radial-gradient(circle at 30% 25%, #fff8 0, transparent 45%), ${c}`,
          border: "4px solid #fff",
          boxShadow: `0 4px 0 color-mix(in srgb, ${c} 70%, #000), 0 6px 10px #0002`,
          transform: `rotate(${(h % 9) - 4}deg)`,
        }}
      />
      {art ? (
        <span className="relative drop-shadow" style={{ width: size * 0.8, height: size * 0.8 }}>{art()}</span>
      ) : (
        <span className="relative leading-none drop-shadow" style={{ fontSize: size * 0.58 }}>{m.icon}</span>
      )}
      <span className="absolute -right-1 -top-1 text-lg" style={{ fontSize: size * 0.22 }}>✨</span>
    </span>
  );
}
