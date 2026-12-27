import * as THREE from "three";

const EDGE = 9; // white edge, in picture pixels

export interface Cutout {
  tex: THREE.CanvasTexture;
  /** Width divided by height, without the empty space around the animal */
  aspect: number;
}

function toCutout(source: CanvasImageSource, w: number, h: number): Cutout {
  const full = document.createElement("canvas");
  full.width = w;
  full.height = h;
  const g = full.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(source, 0, 0, w, h);
  const { data } = g.getImageData(0, 0, w, h);
  let [x0, y0, x1, y1] = [w, h, 0, 0];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 40) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  // Everything the animal covers, in white: drawn all round it for a sticker edge that stands out from the grass
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1 + EDGE * 2;
  out.height = y1 - y0 + 1 + EDGE * 2;
  const o = out.getContext("2d")!;
  const [dx, dy] = [EDGE - x0, EDGE - y0];
  for (let i = 0; i < 24; i++) o.drawImage(full, dx + Math.cos((i / 12) * Math.PI) * (EDGE - 2), dy + Math.sin((i / 12) * Math.PI) * (EDGE - 2));
  o.drawImage(source, dx, dy, w, h);
  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.premultiplyAlpha = true;
  return { tex, aspect: out.width / out.height };
}

/** Loads an animal's cut-out photo and gives it a white edge. If the photo can't load, its emoji is used. */
export async function loadCutout(src: string, emoji: string): Promise<Cutout> {
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
    return toCutout(img, img.naturalWidth, img.naturalHeight);
  } catch {
    const c = document.createElement("canvas");
    c.width = c.height = 400;
    const g = c.getContext("2d")!;
    g.font = "300px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(emoji, 200, 215);
    return toCutout(c, 400, 400);
  }
}

/** A soft round shadow, stretched under each animal's feet. */
export function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  r.addColorStop(0, "rgba(20,60,20,0.5)");
  r.addColorStop(1, "rgba(20,60,20,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
