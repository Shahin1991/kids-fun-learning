// Downloads the book photos, cuts each object out of its background, and lists them in public/art/ATTRIBUTION.md:
//   node scripts/fetch-photos.mjs [name...]   (all of them without names)
// Needs macOS 14 or later with the Xcode command line tools: cutout.swift uses Apple's Vision framework, on this Mac.
// Look at every picture after changing a source: these are shown to toddlers. One thing per photo, nothing cut off.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

// name, image, source page, author, licence, then if needed the part to use: left, top, right, bottom (0 to 1)
const PHOTOS = [
  ["apple", "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvcHgxMTM4NTA5LWltYWdlLWt3dndidjRrLmpwZw.jpg", "https://www.rawpixel.com/image/5913734/image-background-public-domain-fruit", "rawpixel", "CC0"],
  ["ball", "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2lzMTMxMDUtaW1hZ2Uta3d2d3NodXUuanBn.jpg", "https://www.rawpixel.com/image/5916861/image-public-domain-green-free", "rawpixel", "CC0"],
  ["cat", "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdXB3azYyMTc2ODMxLXdpa2ltZWRpYS1pbWFnZS1rb3duY2p3bS5qcGc.jpg", "https://www.rawpixel.com/image/3296943/free-photo-image-kitten-abyssinian-animal", "rawpixel", "CC0"],
  ["chick", "https://pixnio.com/free-images/2017/02/08/2017-05-08-07-27-36.jpg", "https://pixnio.com/fauna-animals/birds/chicken-pictures/curious-bird-yellow-chick", "Pixnio", "CC0"],
  ["cow", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Cow_with_ear_tag_%2820130911-OC-RBN-3760_%289733482279%29%29.jpg/1280px-Cow_with_ear_tag_%2820130911-OC-RBN-3760_%289733482279%29%29.jpg", "https://commons.wikimedia.org/wiki/File:Cow_with_ear_tag_(20130911-OC-RBN-3760_(9733482279)).jpg", "U.S. Department of Agriculture", "Public domain", [0.14, 0, 1, 1]],
  ["dog", "https://live.staticflickr.com/3083/2429817768_96e6c439d3_b.jpg", "https://www.flickr.com/photos/37996646802@N01/2429817768", "cogdogblog", "CC0"],
  ["duck", "https://upload.wikimedia.org/wikipedia/commons/2/2a/Duck-293474_white_background.jpg", "https://commons.wikimedia.org/wiki/File:Duck-293474_white_background.jpg", "Kapa65", "CC0"],
  ["elephant", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/African_bush_elephant%2C_South_Luangwa_National_Park_%2851866798415%29.jpg/1280px-African_bush_elephant%2C_South_Luangwa_National_Park_%2851866798415%29.jpg", "https://commons.wikimedia.org/wiki/File:African_bush_elephant,_South_Luangwa_National_Park_(51866798415).jpg", "I've Got It On Film!", "CC BY 2.0"],
  ["fish", "https://upload.wikimedia.org/wikipedia/commons/8/88/Domesticcometgoldfish.jpg", "https://commons.wikimedia.org/wiki/File:Domesticcometgoldfish.jpg", "", "Public domain"],
  ["frog", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Red-eyed_Tree_Frog_%28Agalychnis_callidryas%29_lightbox_style.jpg/1280px-Red-eyed_Tree_Frog_%28Agalychnis_callidryas%29_lightbox_style.jpg", "https://commons.wikimedia.org/wiki/File:Red-eyed_Tree_Frog_(Agalychnis_callidryas)_lightbox_style.jpg", "Brian Gratwicke", "CC BY 2.0"],
  ["grapes", "https://pixnio.com/free-images/2025/03/10/2025-03-10-08-15-37.jpg", "https://pixnio.com/media/grapes-dark-blue-fruit-ripe-fruit-delicious", "Pixnio", "CC0"],
  ["horse", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Beautiful_Brown_Horse_%28198516275%29.jpeg/1280px-Beautiful_Brown_Horse_%28198516275%29.jpeg", "https://commons.wikimedia.org/wiki/File:Beautiful_Brown_Horse_(198516275).jpeg", "Halyna Feshchak", "CC0"],
  ["house", "https://pixnio.com/free-images/2019/04/20/2019-04-20-10-34-27.jpg", "https://pixnio.com/objects/toys/cityscape-handmade-miniature-toys-toyshop-door-estate-house", "Pixnio", "CC0", [0.665, 0, 1, 1]],
  ["ice-cream", "https://upload.wikimedia.org/wikipedia/commons/d/da/Strawberry_ice_cream_cone_%285076899310%29.jpg", "https://commons.wikimedia.org/wiki/File:Strawberry_ice_cream_cone_(5076899310).jpg", "TheCulinaryGeek", "CC BY 2.0"],
  ["juice", "https://cdn.stocksnap.io/img-thumbs/960w/HKVEPULXQZ.jpg", "https://stocksnap.io/photo/lemon-juice-HKVEPULXQZ", "WDnet Studio", "CC0"],
  ["kite", "https://pixnio.com/free-images/2018/07/19/2018-07-19-17-29-13.jpg", "https://pixnio.com/objects/toys/yellow-kite-blue-sky-outdoor-dragon-wind-fun-rope-toy", "Pixnio", "CC0"],
  ["lion", "https://upload.wikimedia.org/wikipedia/commons/4/4c/Lion_waiting_in_Namibia_%28cropped%29.jpg", "https://commons.wikimedia.org/wiki/File:Lion_waiting_in_Namibia_(cropped).jpg", "Kevin Pluck", "CC BY 2.0"],
  ["moon", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Full_Moon_on_Buddha_purnima.jpg/960px-Full_Moon_on_Buddha_purnima.jpg", "https://commons.wikimedia.org/wiki/File:Full_Moon_on_Buddha_purnima.jpg", "Kasyap", "CC0"],
  ["nest", "https://pixnio.com/free-images/2017/05/23/2017-05-23-15-48-47.jpg", "https://pixnio.com/holidays/easter/nest-egg-chicken-bird-grass-wood", "congerdesign", "CC0"],
  ["orange", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Mandarin_fruit_on_white_background.jpg/1280px-Mandarin_fruit_on_white_background.jpg", "https://commons.wikimedia.org/wiki/File:Mandarin_fruit_on_white_background.jpg", "Paolo Neo", "Public domain"],
  ["pig", "https://pixnio.com/free-images/fauna-animals/pigs/wild-boar-or-wild-pig-sus-scrofa.jpg", "https://pixnio.com/fauna-animals/pigs/wild-boar-or-wild-pig-sus-scrofa", "Pixnio", "CC0"],
  ["pizza", "https://pixnio.com/free-images/2018/11/18/2018-11-18-20-06-24.jpg", "https://pixnio.com/food-and-drink/pizza/dinner-sauce-cheese-tomato-pizza-mozzarella-lunch-food-meal", "Pixnio", "CC0"],
  ["queen", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Queen_Victoria_-_Winterhalter_1859.jpg/960px-Queen_Victoria_-_Winterhalter_1859.jpg", "https://commons.wikimedia.org/wiki/File:Queen_Victoria_-_Winterhalter_1859.jpg", "Franz Xaver Winterhalter", "Public domain"],
  ["sheep", "https://pixnio.com/free-images/2026/05/06/2026-05-06-16-14-00.jpg", "https://pixnio.com/media/lamb-animals-animal-outdoor-grass", "Pixnio", "CC0", [0, 0, 0.5, 1]],
  ["sun", "https://live.staticflickr.com/5162/5238562501_59182af73a_b.jpg", "https://www.flickr.com/photos/24662369@N07/5238562501", "NASA Goddard Photo and Video", "CC BY 2.0"],
  ["tree", "https://pixnio.com/free-images/2017/12/21/2017-12-21-13-27-48.jpg", "https://pixnio.com/still-life/tree-bonsai-plant-nature-herb-still-life", "Pixnio", "CC0", [0, 0, 1, 0.85]],
  ["umbrella", "https://pixnio.com/free-images/2017/05/18/2017-05-18-09-18-38.jpg", "https://pixnio.com/objects/umbrella-sky-rain-colorful", "congerdesign", "CC0"],
  ["violin", "https://upload.wikimedia.org/wikipedia/commons/1/1b/Violin_VL100.png", "https://commons.wikimedia.org/wiki/File:Violin_VL100.png", "Just plain Bill", "CC0", [0, 0, 0.55, 1]],
  ["whale", "https://upload.wikimedia.org/wikipedia/commons/6/61/Humpback_Whale_underwater_shot.jpg", "https://commons.wikimedia.org/wiki/File:Humpback_Whale_underwater_shot.jpg", "", "Public domain"],
  ["xylophone", "https://upload.wikimedia.org/wikipedia/commons/5/57/Pipe_xylophone_%28toy_instrument%29_-_Run_At_The_Dog_%40_Fur_Seal_Studios_%282009-01-16_23.45.05_by_Jake_Mohan%29.jpg", "https://commons.wikimedia.org/wiki/File:Pipe_xylophone_(toy_instrument)_-_Run_At_The_Dog_@_Fur_Seal_Studios_(2009-01-16_23.45.05_by_Jake_Mohan).jpg", "jakemohan", "CC BY 2.0"],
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

const one = async ([name, url, , , , part = [0, 0, 1, 1]]) => {
  const get = () => fetch(url, { headers: { "User-Agent": "fetch-photos/1.0" }, signal: AbortSignal.timeout(30_000) });
  let res = await get();
  for (let tries = 0; res.status === 429 && tries < 3; tries++) {
    // Wikimedia limits bursts and says how long to wait
    await new Promise((r) => setTimeout(r, 1000 * Math.min(30, Number(res.headers.get("retry-after")) || 10)));
    res = await get();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { data, info } = await sharp(Buffer.from(await res.arrayBuffer())).rotate().flatten({ background: "#fff" }).png().toBuffer({ resolveWithObject: true });
  const [l, t, r, b] = part;
  const box = { left: Math.round(l * info.width), top: Math.round(t * info.height), width: Math.round((r - l) * info.width), height: Math.round((b - t) * info.height) };
  const from = join(tmp, `${name}.png`);
  const to = join(tmp, `${name}-cut.png`);
  await sharp(data).extract(box).toFile(from);
  execFileSync(cutout, [from, to]);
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
