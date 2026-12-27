// Downloads the book photos, cuts each object out of its background, and lists them in public/art/ATTRIBUTION.md:
//   node scripts/fetch-photos.mjs [name...]   (all of them without names)
// Needs macOS 14 or later with the Xcode command line tools: cutout.swift uses Apple's Vision framework, on this Mac.
// Look at every picture after changing a source: these are shown to toddlers. One thing per photo, nothing cut off.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

// "AI-generated" pictures were made by the app's owner with a Google image tool; the originals are in scripts/photos/.
// name, image (a web address, or a file in scripts/photos/), source page, author, licence, then if needed the part to use: left, top, right, bottom (0 to 1)
// or, for something with a soft glow, { glow: [centre x, centre y, radius as a share of the width] } of its solid middle.
// `area` is the part of the picture the glow fills; without it, a square around the middle.
// `strength` above 1 makes a pale glow more solid
const PHOTOS = [
  ["apple", "scripts/photos/apple.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["ball", "scripts/photos/ball.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["cat", "scripts/photos/cat.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["chick", "https://pixnio.com/free-images/2017/02/08/2017-05-08-07-27-36.jpg", "https://pixnio.com/fauna-animals/birds/chicken-pictures/curious-bird-yellow-chick", "Pixnio", "CC0"],
  ["cow", "scripts/photos/cow.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["dog", "scripts/photos/dog.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["duck", "https://upload.wikimedia.org/wikipedia/commons/2/2a/Duck-293474_white_background.jpg", "https://commons.wikimedia.org/wiki/File:Duck-293474_white_background.jpg", "Kapa65", "CC0"],
  ["elephant", "scripts/photos/elephant.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["fish", "scripts/photos/fish.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["frog", "scripts/photos/frog.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["grapes", "scripts/photos/grapes.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["horse", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Beautiful_Brown_Horse_%28198516275%29.jpeg/1280px-Beautiful_Brown_Horse_%28198516275%29.jpeg", "https://commons.wikimedia.org/wiki/File:Beautiful_Brown_Horse_(198516275).jpeg", "Halyna Feshchak", "CC0"],
  ["house", "scripts/photos/house.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["ice-cream", "scripts/photos/ice-cream.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["juice", "scripts/photos/juice.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["kite", "scripts/photos/kite.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["lion", "scripts/photos/lion.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["moon", "scripts/photos/moon.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["nest", "scripts/photos/nest.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["orange", "scripts/photos/orange.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["pig", "scripts/photos/pig.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["pizza", "scripts/photos/pizza.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["queen", "scripts/photos/queen.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["rainbow", "scripts/photos/rainbow.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated", { glow: [0.5, 0.5, 0], area: [0.05, 0.2, 0.95, 0.8], strength: 2 }],
  ["sheep", "https://pixnio.com/free-images/2026/05/06/2026-05-06-16-14-00.jpg", "https://pixnio.com/media/lamb-animals-animal-outdoor-grass", "Pixnio", "CC0", [0, 0, 0.5, 1]],
  ["sun", "scripts/photos/sun.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated", { glow: [0.5, 0.497, 0.2] }],
  ["tree", "scripts/photos/tree.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["umbrella", "scripts/photos/umbrella.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["violin", "scripts/photos/violin.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["whale", "scripts/photos/whale.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["xylophone", "scripts/photos/xylophone.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["yo-yo", "scripts/photos/yo-yo.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["zebra", "scripts/photos/zebra.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
];
const OUT = "public/art/photos";
const SIZE = 560;
const only = process.argv.slice(2);
const todo = PHOTOS.filter(([name]) => !only.length || only.includes(name));
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "book-photos-"));
const cutout = join(tmp, "cutout");
execFileSync("swiftc", ["-O", "scripts/cutout.swift", "-o", cutout]);

const load = async (url) => {
  if (!url.startsWith("https:")) return readFileSync(url);
  const get = () => fetch(url, { headers: { "User-Agent": "fetch-photos/1.0" }, signal: AbortSignal.timeout(30_000) });
  let res = await get();
  for (let tries = 0; res.status === 429 && tries < 3; tries++) {
    // Wikimedia limits bursts and says how long to wait
    await new Promise((r) => setTimeout(r, 1000 * Math.min(30, Number(res.headers.get("retry-after")) || 10)));
    res = await get();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

/** Keeps a glow: outside the solid middle, each pixel is as see-through as its colour is close to the plain background. */
const cutGlow = async (png, { glow: [cx, cy, radius], area, strength = 1 }, to) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const bg = [...data.subarray(0, 3)];
  const NOISE = 0.09;
  for (let i = 0; i < w * h; i++) {
    const px = data.subarray(i * 4, i * 4 + 4);
    if (Math.hypot((i % w) - cx * w, Math.floor(i / w) - cy * h) < radius * w) continue;
    const a = Math.max(...bg.map((b, c) => (px[c] < b ? (b - px[c]) / b : (px[c] - b) / Math.max(24, 255 - b))));
    if (a > NOISE) bg.forEach((b, c) => (px[c] = Math.max(0, Math.min(255, b + (px[c] - b) / a))));
    px[3] = Math.round(255 * Math.max(0, Math.min(1, (strength * (a - NOISE)) / (1 - NOISE))));
  }
  // Without an area: the glow has faded out by 1.6 times the middle's radius
  const half = radius * w * 1.6;
  const [l, t, r, b] = area ? [area[0] * w, area[1] * h, area[2] * w, area[3] * h] : [cx * w - half, cy * h - half, cx * w + half, cy * h + half];
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: Math.round(l), top: Math.round(t), width: Math.round(r - l), height: Math.round(b - t) }).png().toFile(to);
};

const one = async ([name, url, , , , part = [0, 0, 1, 1]]) => {
  const { data, info } = await sharp(await load(url)).rotate().flatten({ background: "#fff" }).png().toBuffer({ resolveWithObject: true });
  const [l, t, r, b] = part.glow ? [0, 0, 1, 1] : part;
  const box = { left: Math.round(l * info.width), top: Math.round(t * info.height), width: Math.round((r - l) * info.width), height: Math.round((b - t) * info.height) };
  const from = join(tmp, `${name}.png`);
  const to = join(tmp, `${name}-cut.png`);
  await sharp(data).extract(box).toFile(from);
  if (part.glow) await cutGlow(from, part, to);
  else execFileSync(cutout, [from, to]);
  await sharp(to).resize(SIZE, SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 82 }).toFile(`${OUT}/${name}.webp`);
};

let failed = 0;
// One at a time, to be polite to the hosts
for (const p of todo) await one(p).catch((e) => { failed++; console.error(`${p[0]}: ${e.message}`); });
rmSync(tmp, { recursive: true });

const file = "public/art/ATTRIBUTION.md";
const head = readFileSync(file, "utf8").split(/\n## (?:ABC Book|Book) photos/)[0].trimEnd();
const rows = PHOTOS.map(([name, , page, author, licence]) => `| ${name} | ${author || "see source"} | ${licence} | ${page} |`);
writeFileSync(file, `${head}\n\n## Book photos\n\nThe photos in \`photos/\` are cropped, cut out of their backgrounds, resized and converted to WebP by \`node scripts/fetch-photos.mjs\`.\nCC BY licences: https://creativecommons.org/licenses/by/<version>/\n\n| File | Author | Licence | Source |\n| --- | --- | --- | --- |\n${rows.join("\n")}\n`);
console.log(`${todo.length - failed} of ${todo.length} photos saved`);
if (failed) process.exitCode = 1;
