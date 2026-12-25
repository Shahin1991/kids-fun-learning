// Makes the app's spoken lines as Amazon Polly clips. Run it when wording changes and commit the results,
// so builds and deploys need no AWS access:
//   npm run voice -- --dry-run   count sentences and characters, call nothing
//   npm run voice                make missing clips, delete unused ones, rewrite the manifest
// Needs the AWS CLI and a profile allowed to call polly:SynthesizeSpeech (AWS_PROFILE, default "polly").
// See docs/POLLY_SETUP.md.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import ts from "typescript";
import { runnerImport } from "vite";

const load = async (file) => {
  const js = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import(`data:text/javascript,${encodeURIComponent(js)}`);
};
const { CLIP_RATES, CLIP_VOICE, clipSentences } = await load("src/lib/audio/clips.ts");
const { ALPHABET } = await load("src/data/alphabet.ts");
const { CARS } = await load("src/lib/car-wash/wash.ts");
// The books are put together from several files, so they need a real loader
const { BOOKS } = (await runnerImport("./src/data/books.ts", { configFile: false, logLevel: "error", resolve: { alias: { "@": join(process.cwd(), "src") } } })).module;

// --- Collect the lines ------------------------------------------------------------------------------

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
/** Data fields whose values get spoken */
const SPOKEN_KEYS = /^(say|wrongSay|spoken|prompt|intro|title|name|label|word|fact|why|sound|phrase|q|text|becomes|praise|message|done)$/;
const SPEAK_CALL = /^(speak|speakIn|speakWhenQuiet|say)$/;
const lines = new Set();

/** Prose, not a class name, path, colour or other code string */
const speakable = (t) => /[A-Za-z0-9]/.test(t) && !/[<>{}=_\\|ऀ-ॿ؀-ۿ]|:\/\/|^[#./]|\(.*(deg|px|%)|\b(flex|text|bg|items)-[a-z0-9]/.test(t);
const add = (t) => speakable(t) && lines.add(t);
const literals = (node, out = []) => {
  if (ts.isStringLiteralLike(node)) out.push(node.text);
  else if (!ts.isCallExpression(node) && !ts.isTemplateExpression(node)) ts.forEachChild(node, (c) => void literals(c, out));
  return out;
};

for (const file of walk("src").filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))) {
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (n) => {
    if (ts.isCallExpression(n) && SPEAK_CALL.test(n.expression.getText(sf).split(".").pop())) n.arguments.forEach((a) => literals(a).forEach(add));
    if (ts.isPropertyAssignment(n) && SPOKEN_KEYS.test(n.name.getText(sf))) literals(n.initializer).forEach(add);
    if (ts.isJsxAttribute(n) && n.name.getText(sf) === "title" && n.initializer && ts.isStringLiteral(n.initializer)) add(n.initializer.text);
    // Whole sentences anywhere else: lines returned by helpers, lists of cheers and the like
    if (ts.isStringLiteralLike(n) && /^[A-Z].*\s.*[.!?]$/s.test(n.text)) add(n.text);
    ts.forEachChild(n, visit);
  };
  visit(sf);
}

// Lines built from small fixed sets, which the scan above can't see
for (const name of new Set(CARS.map((c) => c.name))) add(`Oh no, a muddy ${name}!`); // Car Wash opening line
for (let n = 0; n <= 144; n++) add(String(n));
for (let n = 1; n <= 20; n++) add(`Find the number ${n}`);
for (const { letter, word } of ALPHABET) [letter, `${letter}!`, `${letter} is for ${word}`, `Find the letter ${letter}`].forEach(add);

// Every book page exactly as it is read, however the line was put together
for (const { title, pages } of BOOKS) [title, ...pages.map((p) => p.say)].forEach((t) => lines.add(t));

const sentences = [...new Set([...lines].flatMap(clipSentences))].sort();
const idOf = (s) => createHash("sha1").update(`${CLIP_VOICE}|${s}`).digest("hex").slice(0, 16);
const chars = sentences.reduce((n, s) => n + s.length, 0) * CLIP_RATES.length;
console.log(`${sentences.length} sentences x ${CLIP_RATES.length} speeds, ${chars} characters (about $${((chars * 16) / 1e6).toFixed(2)} at $16 per million if everything is made)`);
if (process.argv.includes("--dry-run")) process.exit(0);

// --- Make the clips ---------------------------------------------------------------------------------

const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const spell = (c) => `<say-as interpret-as="characters">${c}</say-as>`;
/** Says single letters as letter names, so "A is for Apple" doesn't start with "uh". */
const ssml = (s, rate) => {
  const body = xml(s)
    .replace(/^([A-Z])(?=[.!?]?$| is for )/, (_, c) => spell(c))
    .replace(/\b(letter )([A-Z])\b/g, (_, before, c) => before + spell(c));
  return `<speak><prosody rate="${rate}%">${body}</prosody></speak>`;
};

const run = promisify(execFile);
const jobs = CLIP_RATES.flatMap((rate) => sentences.map((s) => ({ s, rate, file: `public/voice/${rate}/${idOf(s)}.mp3` })));
CLIP_RATES.forEach((rate) => mkdirSync(`public/voice/${rate}`, { recursive: true }));
const todo = jobs.filter((j) => !existsSync(j.file));
console.log(`${todo.length} clips to make`);

let next = 0;
let made = 0;
const worker = async () => {
  while (next < todo.length) {
    const { s, rate, file } = todo[next++];
    const part = `${file}.part`;
    await run("aws", [
      "polly", "synthesize-speech",
      "--profile", process.env.AWS_PROFILE ?? "polly",
      "--region", "us-east-1",
      "--engine", "neural",
      "--voice-id", CLIP_VOICE,
      "--output-format", "mp3",
      "--text-type", "ssml",
      `--text=${ssml(s, rate)}`,
      part,
    ]);
    renameSync(part, file);
    if (++made % 100 === 0) console.log(`  ${made}/${todo.length}`);
  }
};
// Few at once: Polly limits requests per second, and the CLI retries when it is throttled
await Promise.all(Array.from({ length: 5 }, worker)).catch((e) => {
  console.error(`Stopped after ${made} clips (run again to continue): ${e.stderr || e.message}`);
  process.exit(1);
});

const wanted = new Set(jobs.map((j) => j.file));
let bytes = 0;
for (const file of walk("public/voice")) {
  if (wanted.has(file)) bytes += statSync(file).size;
  else rmSync(file);
}
writeFileSync("src/lib/audio/clip-manifest.json", JSON.stringify({ voice: CLIP_VOICE, clips: Object.fromEntries(sentences.map((s) => [s, idOf(s)])) }, null, 1) + "\n");
console.log(`done: ${made} made, ${jobs.length} clips in public/voice (${(bytes / 1048576).toFixed(1)} MB)`);
