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
// or, for something with a soft glow, { glow: [centre x, centre y, radius as a share of the width] } of its solid middle
const PHOTOS = [
  ["apple", "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvcHgxMTM4NTA5LWltYWdlLWt3dndidjRrLmpwZw.jpg", "https://www.rawpixel.com/image/5913734/image-background-public-domain-fruit", "rawpixel", "CC0"],
  ["ball", "scripts/photos/ball.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["cat", "scripts/photos/cat.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["chick", "https://pixnio.com/free-images/2017/02/08/2017-05-08-07-27-36.jpg", "https://pixnio.com/fauna-animals/birds/chicken-pictures/curious-bird-yellow-chick", "Pixnio", "CC0"],
  ["cow", "scripts/photos/cow.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["dog", "https://live.staticflickr.com/3083/2429817768_96e6c439d3_b.jpg", "https://www.flickr.com/photos/37996646802@N01/2429817768", "cogdogblog", "CC0"],
  ["duck", "https://upload.wikimedia.org/wikipedia/commons/2/2a/Duck-293474_white_background.jpg", "https://commons.wikimedia.org/wiki/File:Duck-293474_white_background.jpg", "Kapa65", "CC0"],
  ["elephant", "scripts/photos/elephant.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["fish", "https://upload.wikimedia.org/wikipedia/commons/8/88/Domesticcometgoldfish.jpg", "https://commons.wikimedia.org/wiki/File:Domesticcometgoldfish.jpg", "", "Public domain"],
  ["frog", "scripts/photos/frog.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["grapes", "https://pixnio.com/free-images/2025/03/10/2025-03-10-08-15-37.jpg", "https://pixnio.com/media/grapes-dark-blue-fruit-ripe-fruit-delicious", "Pixnio", "CC0"],
  ["horse", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Beautiful_Brown_Horse_%28198516275%29.jpeg/1280px-Beautiful_Brown_Horse_%28198516275%29.jpeg", "https://commons.wikimedia.org/wiki/File:Beautiful_Brown_Horse_(198516275).jpeg", "Halyna Feshchak", "CC0"],
  ["house", "https://pixnio.com/free-images/2019/04/20/2019-04-20-10-34-27.jpg", "https://pixnio.com/objects/toys/cityscape-handmade-miniature-toys-toyshop-door-estate-house", "Pixnio", "CC0", [0.665, 0, 1, 1]],
  ["ice-cream", "https://upload.wikimedia.org/wikipedia/commons/d/da/Strawberry_ice_cream_cone_%285076899310%29.jpg", "https://commons.wikimedia.org/wiki/File:Strawberry_ice_cream_cone_(5076899310).jpg", "TheCulinaryGeek", "CC BY 2.0"],
  ["juice", "scripts/photos/juice.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["kite", "https://pixnio.com/free-images/2018/07/19/2018-07-19-17-29-13.jpg", "https://pixnio.com/objects/toys/yellow-kite-blue-sky-outdoor-dragon-wind-fun-rope-toy", "Pixnio", "CC0"],
  ["lion", "https://upload.wikimedia.org/wikipedia/commons/4/4c/Lion_waiting_in_Namibia_%28cropped%29.jpg", "https://commons.wikimedia.org/wiki/File:Lion_waiting_in_Namibia_(cropped).jpg", "Kevin Pluck", "CC BY 2.0"],
  ["moon", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Full_Moon_on_Buddha_purnima.jpg/960px-Full_Moon_on_Buddha_purnima.jpg", "https://commons.wikimedia.org/wiki/File:Full_Moon_on_Buddha_purnima.jpg", "Kasyap", "CC0"],
  ["nest", "https://pixnio.com/free-images/2017/05/23/2017-05-23-15-48-47.jpg", "https://pixnio.com/holidays/easter/nest-egg-chicken-bird-grass-wood", "congerdesign", "CC0"],
  ["orange", "scripts/photos/orange.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["pig", "scripts/photos/pig.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["pizza", "https://pixnio.com/free-images/2018/11/18/2018-11-18-20-06-24.jpg", "https://pixnio.com/food-and-drink/pizza/dinner-sauce-cheese-tomato-pizza-mozzarella-lunch-food-meal", "Pixnio", "CC0"],
  ["queen", "scripts/photos/queen.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["sheep", "https://pixnio.com/free-images/2026/05/06/2026-05-06-16-14-00.jpg", "https://pixnio.com/media/lamb-animals-animal-outdoor-grass", "Pixnio", "CC0", [0, 0, 0.5, 1]],
  ["sun", "scripts/photos/sun.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated", { glow: [0.5, 0.497, 0.2] }],
  ["tree", "https://pixnio.com/free-images/2017/12/21/2017-12-21-13-27-48.jpg", "https://pixnio.com/still-life/tree-bonsai-plant-nature-herb-still-life", "Pixnio", "CC0", [0, 0, 1, 0.85]],
  ["umbrella", "https://pixnio.com/free-images/2017/05/18/2017-05-18-09-18-38.jpg", "https://pixnio.com/objects/umbrella-sky-rain-colorful", "congerdesign", "CC0"],
  ["violin", "https://upload.wikimedia.org/wikipedia/commons/1/1b/Violin_VL100.png", "https://commons.wikimedia.org/wiki/File:Violin_VL100.png", "Just plain Bill", "CC0", [0, 0, 0.55, 1]],
  ["whale", "scripts/photos/whale.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["xylophone", "scripts/photos/xylophone.jpeg", "generated for this app", "Kids Learning Hub", "AI-generated"],
  ["yo-yo", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Yo-Yo-Plastic-Toy-Green.jpg/960px-Yo-Yo-Plastic-Toy-Green.jpg", "https://commons.wikimedia.org/wiki/File:Yo-Yo-Plastic-Toy-Green.jpg", "Evan-Amos", "Public domain"],
  ["zebra", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Common_zebra_1.jpg/1280px-Common_zebra_1.jpg", "https://commons.wikimedia.org/wiki/File:Common_zebra_1.jpg", "Gusjer, Madrid", "CC BY 2.0"],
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
const cutGlow = async (png, [cx, cy, radius], to) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const bg = [...data.subarray(0, 3)];
  const NOISE = 0.09;
  for (let i = 0; i < w * h; i++) {
    const px = data.subarray(i * 4, i * 4 + 4);
    if (Math.hypot((i % w) - cx * w, Math.floor(i / w) - cy * h) < radius * w) continue;
    const a = Math.max(...bg.map((b, c) => (px[c] < b ? (b - px[c]) / b : (px[c] - b) / Math.max(24, 255 - b))));
    if (a > NOISE) bg.forEach((b, c) => (px[c] = Math.max(0, Math.min(255, b + (px[c] - b) / a))));
    px[3] = Math.round(255 * Math.max(0, Math.min(1, (a - NOISE) / (1 - NOISE))));
  }
  // The glow has faded out by 1.6 times the middle's radius
  const half = Math.round(radius * w * 1.6);
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: Math.round(cx * w) - half, top: Math.round(cy * h) - half, width: half * 2, height: half * 2 }).png().toFile(to);
};

const one = async ([name, url, , , , part = [0, 0, 1, 1]]) => {
  const { data, info } = await sharp(await load(url)).rotate().flatten({ background: "#fff" }).png().toBuffer({ resolveWithObject: true });
  const [l, t, r, b] = part.glow ? [0, 0, 1, 1] : part;
  const box = { left: Math.round(l * info.width), top: Math.round(t * info.height), width: Math.round((r - l) * info.width), height: Math.round((b - t) * info.height) };
  const from = join(tmp, `${name}.png`);
  const to = join(tmp, `${name}-cut.png`);
  await sharp(data).extract(box).toFile(from);
  if (part.glow) await cutGlow(from, part.glow, to);
  else execFileSync(cutout, [from, to]);
  await sharp(to).resize(SIZE, SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 82 }).toFile(`${OUT}/${name}.webp`);
};

let failed = 0;
// One at a time, to be polite to the hosts
for (const p of todo) await one(p).catch((e) => { failed++; console.error(`${p[0]}: ${e.message}`); });
rmSync(tmp, { recursive: true });

const file = "public/art/ATTRIBUTION.md";
const head = readFileSync(file, "utf8").split(/\n## (?:ABC Book|Book) photos/)[0].trimEnd();
// A real rainbow is only light in the sky and can't be cut out, so photos/rainbow.svg is a drawing
const rows = [...PHOTOS, ["rainbow", "", "drawn, not a photo", "Kids Learning Hub", "own work"]].map(([name, , page, author, licence]) => `| ${name} | ${author || "see source"} | ${licence} | ${page} |`);
writeFileSync(file, `${head}\n\n## Book photos\n\nThe photos in \`photos/\` are cropped, cut out of their backgrounds, resized and converted to WebP by \`node scripts/fetch-photos.mjs\`.\nCC BY licences: https://creativecommons.org/licenses/by/<version>/\n\n| File | Author | Licence | Source |\n| --- | --- | --- | --- |\n${rows.join("\n")}\n`);
console.log(`${todo.length - failed} of ${todo.length} photos saved`);
if (failed) process.exitCode = 1;
