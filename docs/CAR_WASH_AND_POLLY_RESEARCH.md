# Car Wash: more interactive and animated, and "change all sounds to Polly" (December 2026)

Research only; no source was changed and no AWS call was made. Claims cite a file:line or URL. "Unverified" marks anything I could not confirm from a primary page.

## Short answer

- **Car Wash** is already lively (springs, face, foam, sparkles). The biggest gains are physical feedback for the rub itself (foam that grows, a water-spray arc, car squeak and wobble), better sound feedback, and more vehicles. All fit the existing reduced-motion and calm switches.
- **"All sounds to Polly" cannot be done literally.** Polly is text-to-speech: it reads words. It cannot make animal calls, water, foam, engines or music. What can move to Polly are spoken words, including onomatopoeia such as "Splash!" and "Vroom vroom!". Most of those are already Polly clips.
- Car Wash has one real Polly gap: "Oh no, a muddy car!" is not in the clip manifest, so that whole opening line falls back to the robotic device voice.

## Part A. Car Wash

### A1. What it does today

Files: `src/components/car-wash/CarWash.tsx` (612 lines), `src/lib/car-wash/wash.ts` (pure rules), page at `src/app/toddler/car-wash/page.tsx`.

- **Flow.** Phases `arrive, scrub, rinse, shine, leave` (CarWash.tsx:18). Six cars cycle (3 shapes: hatch, truck, bus; `wash.ts` CARS). A star is awarded every 2nd car (`STAR_EVERY`, :11, :372).
- **Scrub.** Pointer drag over the car. Mud is a canvas layer clipped to the car outline (Path2D); dragging wipes it with `destination-out` (`wipe()`, :158) and draws random bubbles on a second foam canvas (`drawBubbles`, :143, :312-325). Strokes are interpolated between points so fast swipes do not leave gaps (:318).
- **Rinse.** Dragging wipes the foam layer and spawns falling drops (:331-337).
- **Progress.** The layer is downsampled to 80x48 and alpha-counted (`measure`, :230; `cleared` in wash.ts); a step ends at 86% (`STEP_DONE`). Checked every 8 moves (:342).
- **Animation approach.** Framer Motion for the car (drive in with ease-out, squash/stretch hop when clean, wind-up zoom off, body bobbing, giggle shake while rubbed, breathing idle; :384-415), SVG for the car, wheels and cartoon face (eyes follow the pointer; blink loop; shine glint), canvas for mud and foam, emoji bursts and bay bubbles. The sponge/shower icon follows the finger and wobbles while held (:539-548). Step badges have progress rings (:593).
- **Reduced motion.** `useAppReducedMotion()` (:200) gates almost every loop and effect. `CalmToggle` sets the same flag app-wide and turns music off (`src/components/CalmToggle.tsx:10-27`).
- **Sound.** All through `audioManager` (Howler plus generated WAV data URIs). Rubbing plays `playPop` every 9th move (:328), `playSfx("whoosh", 0.35)` every 14th rinse move (:336), and `playNote(0-9)` as progress climbs (:347, :360). Step done plays `success`; the round ends with `reward` (every second car) and `whoosh` as the car leaves (:355, :370, :376).
- **Speech.** `speak("Oh no, a muddy ${car.name}! Scrub scrub! Rub the mud off with the sponge.")` (:287), "Now rinse the bubbles away with the water!" (:356), "Sparkly clean! Beep beep! Thank you!" (:371).
- **Gaps I noticed.**
  - Drag is wiped by one `onPointerMove` on the car box; no `setPointerCapture`, and `onPointerLeave` clears the sponge (:455-472), so a fast drag off the car stops the effect.
  - There is no vehicle noise (no engine, squeak, brush motor) and no "wet" or "foam" texture in the sound; scrub sound is a repeating pop.
  - No water spray: drops only fall from the finger.
  - Foam bubbles are random-sized and static once drawn (a canvas), so they do not grow, wobble or burst.
  - No drying step interaction: "shine" is automatic (:361-377).

### A2. Principles from primary sources and the repo

| Source | Takeaway for Car Wash |
|---|---|
| MDN Pointer Events: one model for mouse, pen, touch; `setPointerCapture` keeps later events on an element when the pointer leaves; `touch-action` stops browser panning ([page](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)) | Capture the pointer on `pointerdown` so scrubbing continues when the finger slides past the car's edge; set `touch-action: none` on the box (`CarWash.tsx` has no `touch-action` today per grep, so check the page or global CSS). `getCoalescedEvents` was not on that page: unverified. |
| MDN Optimizing canvas: layered canvases by update rate, `requestAnimationFrame`, batching, offscreen pre-render ([page](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)) | Add a third, cheap particle canvas (foam grow, spray) drawn in one rAF loop, rather than more React state per drop (today `fx` is React state, capped at 24, :219). |
| MDN Web Audio best practices: resume the context from a gesture; short sounds as decoded buffers; use AudioParam scheduling for timed changes ([page](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)) | A rub-speed-driven "squeak" or foam hiss is best done as a short looped buffer whose gain follows pointer speed, with `setValueAtTime`/ramps. The app already unlocks audio on tap (`AudioManager.unlock`, :78). |
| WCAG 2.2 SC 2.5.8 Target Size (Minimum): 24x24 CSS px at AA; 2.5.5 Enhanced is 44x44 ([page](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) | Any new button (vehicle chooser, "drive!" button) should be >= 56px as the app already does (`docs/CHILD_UX_REVIEW.md:23`). |
| WCAG 2.3.3 Animation from Interactions (AAA): non-essential motion triggered by interaction should be switchable off ([page](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)) | Every new effect must read `reduced`; the app's Calm switch already covers this. |
| MDN `prefers-reduced-motion`, cited in `docs/POLISH_RESEARCH.md:19` | Replace, do not just delete: keep a static "clean" colour change and the sound so the feedback still lands. |
| Apple HIG accessibility ([page](https://developer.apple.com/design/human-interface-guidelines/accessibility)) | The fetch returned only the title, so the 44pt target and Reduce Motion guidance came from the fetch tool's general knowledge: unverified here; `docs/POLISH_RESEARCH.md:77` also marks it unverified. |
| Material 3 motion ([page](https://m3.material.io/styles/motion/overview/how-it-works)) | Fetch returned only a one-line summary (easing, duration, springs, purposeful motion). Treat details as unverified; the repo already uses springs. |
| Repo design memory (`memory/kids-game-design-ideas.md`) | Squash/stretch, elastic easing, idle motion, particles on success, forgiving hit areas, short cheerful sound, no fail states, one-touch/drag. |
| `docs/GAME_RESEARCH.md:21` | Repeat the instruction after ~9 s of no input and make the target glow (not yet in Car Wash: no idle prompt). |

### A3. Ranked ideas for Car Wash

Effort S/M/L; risk is regression or performance risk. "RM" = what happens with reduced motion/calm.

| # | Idea | Approach | Effort | Risk | RM and calm |
|---|---|---|---|---|---|
| 1 | **Pointer capture and idle prompt** | `setPointerCapture` on `pointerdown`, drop the `onPointerLeave` clear; after ~9 s of no rubbing the sponge hops and a spoken "Rub rub rub!" repeats (reuse an existing clip). | S | Low | Hop is replaced by a static glow; speech stays. |
| 2 | **Foam that grows and pops** | Keep the canvas wipe; also give each bubble a radius that ramps over ~300 ms (scale ease-out-back), then a few randomly pop when rinsed (small ring + `playPop`). Draw in one rAF loop on a particle canvas. | M | Medium (canvas perf on old tablets; cap at ~150) | Static bubbles (today's behaviour), no pop animation; pop sound stays. |
| 3 | **Water-spray arc and rainbow** | During rinse, draw a spray fan from the shower head to the finger as 15-25 particles on a parabola (gravity), plus a short rainbow when a step finishes. | M | Low | Replace with a single short blue streak; no rainbow sparkle. |
| 4 | **Sound that tracks the finger** | Scrub: a looped soft "squeak/foam" buffer, gain follows pointer speed, silent when still (MDN AudioParam scheduling). Rinse: a gentle hiss on the same idea. Replaces the every-9th-move pop. Generated by the existing `tone-generator.ts` or a licensed CC0 recording. | M | Medium (iOS audio, loop clicks) | Sound is unaffected by reduced motion; respects the 🔊 toggle (`soundEnabled`). |
| 5 | **Car reacts: wobble, squeak, giggle, blush** | Add a small squash at each `progress()` tier and a "ticklish" shake near the wheels; car shows hearts at 50% clean. Builds on `bodyMove` (:402-415). | S | Low | Wobble replaced by a colour pulse. |
| 6 | **Interactive drying/shine step** | Replace the automatic shine (:361-377) with a cloth you drag: a sparkle sweeps along the stroke, with 6-8 sparkles to tap that go "ting" (`playBell` pitch up). Always completes (no fail state). | M | Medium (a new phase) | Sparkles become static stars; ting stays. |
| 7 | **Brush rollers and drive-through tunnel** | A tap on a big button lowers spinning brushes (SVG, rotate) that clean a strip; the child still scrubs the rest. Good for variety. | L | Medium | Brushes static, no spin. |
| 8 | **More vehicles** | Add fire truck, school bus, police car, tractor and a pick-the-vehicle row (big buttons). Vehicle names reuse "Oh no, a muddy X!" lines (see Part B). Only `wash.ts` BODY/WHEELS/FACE tables and SVG details are needed. | M | Low | None needed. |
| 9 | **Drive-out ritual** | Tap a horn button for "Beep beep!" (existing clip) and the car drives off; today it leaves on a timer (:373). | S | Low | Instant leave; horn still plays. |
| 10 | **Mud variety** | Different mud shapes and colours, a bug or leaf hiding under the mud that is found when wiped (reward moment). | M | Low | Static. |

Suggested order: 1, 5, 4, 2, 3, then 6 and 8.

## Part B. Polly for sounds

### B1. How Polly is used today

- **Process** (`docs/POLLY_SETUP.md`): clips are made once on a dev machine with the AWS CLI profile `polly` and committed. The app never calls Amazon at play time (`POLLY_SETUP.md:5`). Voice **Justin**, engine **neural**, rates 80% and 90% (`src/lib/audio/clips.ts:8-10`; the `aws polly synthesize-speech` call is in `scripts/voice-clips.mjs`, roughly lines 85-100).
- **Output.** One MP3 per sentence per rate at `public/voice/<80|90>/<sha1(voice|sentence) 16 hex>.mp3` (script `idOf`), listed in `src/lib/audio/clip-manifest.json` (1,840 lines; `voice` + `clips` map). `public/voice` is 43 MB (measured with `du`; POLLY_SETUP says 35 MB).
- **Lookup.** `clipSentences` splits a line into sentences (`clips.ts:21-29`), `clipRate` picks 80/90 from prefs and route, null for a device voice or a non-natural style (`:36-41`), and `clipUrls` returns URLs only if every sentence has a clip (`:50-54`).
- **Playback.** `AudioManager.speak` uses clips when available else the device `speechSynthesis` (`AudioManager.ts:173-184`). A failed clip falls back to the device voice (`:222-270`). Clips are cached by the service worker after first play (`POLLY_SETUP.md` section 6).
- **What the script collects.** Strings in `speak*` calls, spoken data fields, whole sentences, plus numbers 0-144 and alphabet lines (`voice-clips.mjs:23-61`). Template strings with `${...}` are **skipped** (`literals()`, line ~35), which is why dynamic lines have no clip (`POLLY_SETUP.md:87`).

### B2. Inventory of every sound in the app

| Category | Where | Technology | Already Polly? |
|---|---|---|---|
| Spoken prompts, praise, facts, questions, numbers, letters (about 251 `audioManager.speak(` calls plus data fields) | `AudioManager.speak` | Polly Justin clips else device TTS | **Yes** for fixed lines (1,800+ sentences in the manifest); **No** for template lines (names, scores, sums, "muddy ${car.name}") |
| Hindi and Arabic lines | `AudioManager.speakIn` (2 files) | Device voice for that language (Polly has Hindi/Arabic voices too, see B3, but the app uses the browser) | No |
| Animal calls (9 recordings: cat, chick, cow, duck, frog, horse, lion, pig, sheep) | `public/sounds/animals/*.m4a`; `src/data/animals.ts`; `AudioManager.playAnimal` (:366) | Recorded files from Wikimedia Commons, mixed licences incl. CC BY-SA for cow and duck (`public/sounds/ATTRIBUTION.md`). The phrase after the call ("Meow meow!") is a Polly clip. Dog has no recording and says only "Woof woof!" | Phrase only |
| Effects: success, gentle, reward, tap notes, bells, pops (35 files), page turns (5), sfx clack/knock/thud/whoosh/plunk (12 files), music loop | `tone-generator.ts` (generates WAV data URIs); `AudioManager.play/playNote/playBell/playPop/playPaper/playSfx/setMusic` | Synthesised in code, played with Howler | No (cannot be) |
| Apex Highway engine/siren | `src/lib/apex-highway/audio.ts` | Web Audio oscillators | No (cannot be) |
| Balance Scale | `src/lib/balance-scale/BalanceGameModule.ts:93,627` | Own `AudioContext` | No (cannot be) |
| Parent voice test | `src/app/parent/page.tsx` | `speechSynthesis` voices list | n/a |

Counts of files using each call come from `grep -rl` on `src` excluding tests: playPop 35, playNote 52, `audioManager.play(` 47, playSfx 12, playPaper 5, playBell 3, playAnimal 2, speakIn 2.

### B3. What Polly can and cannot do (Amazon docs)

- **Text to speech only.** "Amazon Polly is a cloud service that converts text into lifelike speech" ([What is Amazon Polly](https://docs.aws.amazon.com/polly/latest/dg/what-is.html)). It has no sound-effect or animal-noise feature. A word like "splash" is read as a spoken word; SSML has no tag for noises (see tag list below). This is an inference from the documented tag list and service description; I found no statement that explicitly says "not a sound-effect generator".
- **Engines and voices** ([voice list](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html)): en-US includes Ivy (female child, neural and standard), Justin and Kevin (male child, **neural only**, not generative), Joanna, Salli, Matthew, Ruth, Stephen, Danielle, Gregory, Kendra, Kimberly, Joey. Generative en-US voices include Danielle, Gregory, Joanna, Salli, Matthew, Ruth, Stephen, Tiffany, Nate, Kenneth (table read: unclear columns for a few voices; check in the console before choosing). The page lists no child voice with a generative engine.
- **SSML** ([supported tags](https://docs.aws.amazon.com/polly/latest/dg/supportedtags.html)): `<break>`, `<s>`, `<p>`, `<lang>`, `<sub>`, `<w>`, `<phoneme>` (full on neural), `<say-as>` (partial on neural), `<prosody>` partial; `<emphasis>`, whispered, soft phonation, breath sounds not available. Unsupported tags give an error on standard/neural/long-form. `<audio>` (play a recording inside speech) is **not supported** ([quotas page](https://docs.aws.amazon.com/polly/latest/dg/limits.html)). `<break>` is capped at 10 s and `<prosody>` rate cannot go below -80%.
- **Limits** ([quotas](https://docs.aws.amazon.com/polly/latest/dg/limits.html)): 3,000 billed characters (6,000 total) per `SynthesizeSpeech` request; neural 8 requests per second (burst 10); 10-minute output cap. The script uses 5 parallel workers and relies on CLI retries (`voice-clips.mjs:112-114`).
- **Pricing** ([pricing](https://aws.amazon.com/polly/pricing/), read December 2026): Standard $4, Neural $16, Generative $30 per 1M characters; free tier 5M standard characters monthly, 1M neural for the first 12 months. The page says generated speech can be cached and replayed at no extra cost.
- **Terms.** The same pricing page and the What-is page state caching and replay is allowed, which is what this repo does. `docs/VOICE_RESEARCH.md:219` records AWS Service Terms section 50.2 (output is "Your Content") and the AI-content-use clause; I could not re-read section 50 because the terms page is very long and the fetch truncated it: **unverified in this pass**, still not legal advice. The service terms do mention an AI-services opt-out policy via AWS Organizations (section 1.32.4 text seen), consistent with `POLLY_SETUP.md:77`.

### B4. Recommendation

**Can sensibly be Polly:** spoken prompts, praise, instructions, names, numbers, letters, and spoken onomatopoeia (the app already has "Splash!", "Whoosh!", "Beep beep!", "Vroom vroom!", "Scrub scrub!", "Meow meow!"). The gap is dynamic lines.

**Should stay recorded or synthesised:** animal calls (Polly would only say "moo"), water, foam, squeaks, engines, bells, music, page turns, pops. Replacing these with a voice saying "pop" would be worse for a toddler and add a speech delay. If better-sounding effects are wanted, source licensed recordings (CC0) or improve `tone-generator.ts`, not Polly.

A small, optional Polly use for effect-ish moments: a spoken "Splash!" or "Vroom!" *in addition to* a synthesised sound when a step completes, which is cheap and already in the manifest.

### B5. Migration plan

**Car Wash first (smallest, ~3 sentences)**
1. Add the missing sentences to the "small fixed sets" block of `scripts/voice-clips.mjs` (near line 55-57), derived from `CARS`, so there is no duplication:
   ```js
   for (const name of ["car", "truck", "bus" /* plus any new vehicle names */]) add(`Oh no, a muddy ${name}!`);
   ```
   Because `walk("src")` is a source scan, it is cleaner to export the vehicle names from `wash.ts` and import them like `ALPHABET` is loaded (`load()` helper, line 14-15).
2. Run `npm run voice -- --dry-run` (no AWS call) to confirm only the 3-6 new sentences are listed. Real cost: a few hundred characters, a fraction of a cent at $16 per 1M.
3. **Needs the owner's AWS credentials.** On the developer machine run `npm run voice` with the `polly` profile; commit the new `public/voice/*/*.mp3` and the updated `clip-manifest.json` together.
4. If new Car Wash lines are added from the ideas above ("Rub rub rub!", "Wipe it dry!", "Ting!", "Honk honk!"), put them as literal strings in `speak(...)` calls so the scanner finds them; then the same `npm run voice` flow applies.
5. Add or extend a test in `src/lib/audio/clips.test.ts` that every `Oh no, a muddy <name>!` has a manifest entry, so a new vehicle cannot silently fall back to the device voice.

**Then the rest of the app**
1. Find template lines: run the app in dev and watch the `[voice] no clip for:` console debug (`AudioManager.ts:179`). Add their fixed sets to the script (names, places, small numbers).
2. Consider Polly for Hindi and Arabic only after a listening test (Polly has Hindi Kajal, Aditi, Arjun, Kiara and Arabic Zeina, Hala, Zayd per the voice list; neural availability varies). Not currently in the app.
3. Leave animal recordings, tones and music as they are. Optional: record a dog bark under a CC0 licence to match the other animals.
4. If the voice is ever changed (Ivy, Kevin), the hash includes the voice (`idOf`), so every clip regenerates (~$1, `POLLY_SETUP.md:15`); re-run the listening test first (`POLLY_SETUP.md` section 2).

**Cost and credentials flags**
- Any real `npm run voice` run calls AWS, needs the restricted `polly` profile, and costs money (small). Do not run it without the owner.
- Optional item 4 in `POLLY_SETUP.md` (AI-content opt-out) is still open.
- Browser bundle size: each new clip is ~15-30 KB at two rates; clips are cached lazily, so no start-up cost.

## Unverified or not checked
- Apple HIG and Material 3 pages returned almost no text; I did not rely on them for specifics.
- AWS Service Terms section 50 wording was not re-read here; relies on `docs/VOICE_RESEARCH.md:219`.
- `getCoalescedEvents`, Web Animations API and CSS animation docs were not fetched. The existing Framer Motion approach covers the same ground; consider Web Animations only for non-React particle layers.
- I did not run or play the game; observations come from reading the source.
