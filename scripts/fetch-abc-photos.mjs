// Downloads the ABC Book photos, crops each to a square around its object, and lists them in public/art/ATTRIBUTION.md:
//   node scripts/fetch-abc-photos.mjs [name...]   (all of them without names)
// Look at every photo after changing a source: these are shown to toddlers.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

// name, image, source page, author, licence, then the crop: centre x, centre y, side (as a fraction of the short edge)
const PHOTOS = [
  ["apple", "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvcHgxMTM4NTA5LWltYWdlLWt3dndidjRrLmpwZw.jpg", "https://www.rawpixel.com/image/5913734/image-background-public-domain-fruit", "rawpixel", "CC0", 0.5, 0.5, 1],
  ["ball", "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2lzMTMxMDUtaW1hZ2Uta3d2d3NodXUuanBn.jpg", "https://www.rawpixel.com/image/5916861/image-public-domain-green-free", "rawpixel", "CC0", 0.685, 0.66, 0.52],
  ["cat", "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdXB3azYyMTc2ODMxLXdpa2ltZWRpYS1pbWFnZS1rb3duY2p3bS5qcGc.jpg", "https://www.rawpixel.com/image/3296943/free-photo-image-kitten-abyssinian-animal", "rawpixel", "CC0", 0.62, 0.5, 1],
  ["dog", "https://live.staticflickr.com/3083/2429817768_96e6c439d3_b.jpg", "https://www.flickr.com/photos/37996646802@N01/2429817768", "cogdogblog", "CC0", 0.55, 0.5, 1],
  ["elephant", "https://live.staticflickr.com/7195/6987533809_4baa442a91_b.jpg", "https://www.flickr.com/photos/50838842@N06/6987533809", "USFWS Headquarters", "Public domain", 0.4, 0.5, 1],
  ["fish", "https://upload.wikimedia.org/wikipedia/commons/8/88/Domesticcometgoldfish.jpg", "https://commons.wikimedia.org/wiki/File:Domesticcometgoldfish.jpg", "", "Public domain", 0.6, 0.5, 1],
  ["grapes", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Grapes%2C_Rostov-on-Don%2C_Russia.jpg/960px-Grapes%2C_Rostov-on-Don%2C_Russia.jpg", "https://commons.wikimedia.org/wiki/File:Grapes,_Rostov-on-Don,_Russia.jpg", "Vyacheslav Argenberg", "CC BY 4.0", 0.5, 0.5, 1],
  ["house", "https://live.staticflickr.com/65535/51566876861_9dfa64e467_b.jpg", "https://www.flickr.com/photos/7156765@N05/51566876861", "Onasill (Bill Badzo)", "Public domain", 0.5, 0.5, 1],
  ["ice-cream", "https://upload.wikimedia.org/wikipedia/commons/d/da/Strawberry_ice_cream_cone_%285076899310%29.jpg", "https://commons.wikimedia.org/wiki/File:Strawberry_ice_cream_cone_(5076899310).jpg", "TheCulinaryGeek", "CC BY 2.0", 0.5, 0.4, 1],
  ["juice", "https://cdn.stocksnap.io/img-thumbs/960w/HKVEPULXQZ.jpg", "https://stocksnap.io/photo/lemon-juice-HKVEPULXQZ", "WDnet Studio", "CC0", 0.45, 0.5, 1],
  ["kite", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Single_Line_Kite_in_Sky_-_DPLA_-_7a29acc44821c56b3a12cf7b43acc2cd.jpg/960px-Single_Line_Kite_in_Sky_-_DPLA_-_7a29acc44821c56b3a12cf7b43acc2cd.jpg", "https://commons.wikimedia.org/wiki/File:Single_Line_Kite_in_Sky_-_DPLA_-_7a29acc44821c56b3a12cf7b43acc2cd.jpg", "", "Public domain", 0.52, 0.4, 0.75],
  ["lion", "https://pixnio.com/free-images/fauna-animals/lion/male-lion-african-lion.jpg", "https://pixnio.com/fauna-animals/lion/male-lion-african-lion", "USFWS", "CC0", 0.45, 0.5, 0.95],
  ["moon", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Full_Moon_on_Buddha_purnima.jpg/960px-Full_Moon_on_Buddha_purnima.jpg", "https://commons.wikimedia.org/wiki/File:Full_Moon_on_Buddha_purnima.jpg", "Kasyap", "CC0", 0.5, 0.5, 0.98],
  ["nest", "https://pixnio.com/free-images/2017/05/23/2017-05-23-15-48-47.jpg", "https://pixnio.com/holidays/easter/nest-egg-chicken-bird-grass-wood", "congerdesign", "CC0", 0.41, 0.52, 1],
  ["orange", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Starr_070730-7915_Citrus_sinensis.jpg/960px-Starr_070730-7915_Citrus_sinensis.jpg", "https://commons.wikimedia.org/wiki/File:Starr_070730-7915_Citrus_sinensis.jpg", "Forest & Kim Starr", "CC BY 3.0", 0.55, 0.5, 1],
  ["pizza", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Neapolitan_pizza.jpg/960px-Neapolitan_pizza.jpg", "https://commons.wikimedia.org/wiki/File:Neapolitan_pizza.jpg", "Stevemconst61", "Public domain", 0.5, 0.55, 1],
  ["queen", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Queen_Victoria_-_Winterhalter_1859.jpg/960px-Queen_Victoria_-_Winterhalter_1859.jpg", "https://commons.wikimedia.org/wiki/File:Queen_Victoria_-_Winterhalter_1859.jpg", "Franz Xaver Winterhalter", "Public domain", 0.5, 0.33, 0.75],
  ["rainbow", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Regenbogen_%C3%BCber_dem_Lipno-Stausee.JPG/960px-Regenbogen_%C3%BCber_dem_Lipno-Stausee.JPG", "https://commons.wikimedia.org/wiki/File:Regenbogen_%C3%BCber_dem_Lipno-Stausee.JPG", "Alexis Dworsky", "CC BY 2.0 de", 0.5, 0.5, 1],
  ["sun", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Spring_Lake%2C_New_Jersey_Beach_at_Sunrise.jpg/960px-Spring_Lake%2C_New_Jersey_Beach_at_Sunrise.jpg", "https://commons.wikimedia.org/wiki/File:Spring_Lake,_New_Jersey_Beach_at_Sunrise.jpg", "Nick Harris", "CC BY 2.5", 0.35, 0.34, 0.55],
  ["tree", "https://pixnio.com/free-images/2017/12/19/2017-12-19-20-47-41.jpg", "https://pixnio.com/nature-landscapes/hill/blue-sky-tree-countryside-summer-hill-grass-landscape-nature", "TimHill", "CC0", 0.31, 0.55, 0.9],
  ["umbrella", "https://pixnio.com/free-images/2017/05/18/2017-05-18-09-18-38.jpg", "https://pixnio.com/objects/umbrella-sky-rain-colorful", "congerdesign", "CC0", 0.57, 0.45, 0.85],
  ["violin", "https://upload.wikimedia.org/wikipedia/commons/1/1b/Violin_VL100.png", "https://commons.wikimedia.org/wiki/File:Violin_VL100.png", "Just plain Bill", "CC0", 0.31, 0.5, 1.38],
  ["whale", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Humpback_whale_breaching_off_Cabo_San_Lucas.jpg/960px-Humpback_whale_breaching_off_Cabo_San_Lucas.jpg", "https://commons.wikimedia.org/wiki/File:Humpback_whale_breaching_off_Cabo_San_Lucas.jpg", "Juan Cruzado Cortés", "CC BY 4.0", 0.55, 0.5, 1],
  ["xylophone", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Toy_xylophone.jpg/960px-Toy_xylophone.jpg", "https://commons.wikimedia.org/wiki/File:Toy_xylophone.jpg", "Frédérique Voisin-Demery", "CC BY 2.0", 0.55, 0.5, 1],
  ["yo-yo", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Yo-Yo-Plastic-Toy-Green.jpg/960px-Yo-Yo-Plastic-Toy-Green.jpg", "https://commons.wikimedia.org/wiki/File:Yo-Yo-Plastic-Toy-Green.jpg", "Evan-Amos", "Public domain", 0.6, 0.5, 1],
  ["zebra", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Zebra_Botswana_edit02.jpg/960px-Zebra_Botswana_edit02.jpg", "https://commons.wikimedia.org/wiki/File:Zebra_Botswana_edit02.jpg", "Paul Maritz (Paulmaz), modified by Pharaoh Hound, Fir0002", "CC BY 2.5", 0.5, 0.5, 1],
];
const OUT = "public/art/abc";
const only = process.argv.slice(2);
const todo = PHOTOS.filter(([name]) => !only.length || only.includes(name));
mkdirSync(OUT, { recursive: true });

const one = async ([name, url, , , , cx, cy, side]) => {
  const get = () => fetch(url, { headers: { "User-Agent": "fetch-abc-photos/1.0" }, signal: AbortSignal.timeout(30_000) });
  let res = await get();
  for (let tries = 0; res.status === 429 && tries < 2; tries++) {
    // Wikimedia limits bursts and says how long to wait
    await new Promise((r) => setTimeout(r, 1000 * Math.min(20, Number(res.headers.get("retry-after")) || 5)));
    res = await get();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const img = await sharp(Buffer.from(await res.arrayBuffer())).rotate().flatten({ background: "#fff" }).toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = img.info;
  // A side over 1 needs more than the photo has, so white is added around it first
  const size = Math.round(Math.min(w, h) * side);
  const padX = Math.max(0, Math.ceil((size - w) / 2)) + (size > w ? size : 0);
  const padY = Math.max(0, Math.ceil((size - h) / 2));
  const padded = await sharp(img.data).extend({ top: padY, bottom: padY, left: padX, right: padX, background: "#fff" }).toBuffer();
  const at = (c, len, pad) => Math.round(Math.min(Math.max(0, len + 2 * pad - size), Math.max(0, c * len + pad - size / 2)));
  await sharp(padded).extract({ left: at(cx, w, padX), top: at(cy, h, padY), width: size, height: size }).resize(560, 560).webp({ quality: 80 }).toFile(`${OUT}/${name}.webp`);
};

// Two at a time, to be polite to the hosts
const queue = [...todo];
let failed = 0;
await Promise.all([0, 1].map(async () => {
  for (let p; (p = queue.shift()); ) await one(p).catch((e) => { failed++; console.error(`${p[0]}: ${e.message}`); });
}));

const file = "public/art/ATTRIBUTION.md";
const head = readFileSync(file, "utf8").split("\n## ABC Book photos")[0].trimEnd();
const rows = PHOTOS.map(([name, , page, author, licence]) => `| ${name} | ${author || "see source"} | ${licence} | ${page} |`);
writeFileSync(file, `${head}\n\n## ABC Book photos\n\nThe photos in \`abc/\` are cropped, resized and converted to WebP by \`node scripts/fetch-abc-photos.mjs\`.\nCC BY licences: https://creativecommons.org/licenses/by/<version>/\n\n| File | Author | Licence | Source |\n| --- | --- | --- | --- |\n${rows.join("\n")}\n`);
console.log(`${todo.length - failed} of ${todo.length} photos saved`);
if (failed) process.exitCode = 1;
