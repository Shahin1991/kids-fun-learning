# Notes

- Apex Highway and Road Runner use crash/lives states, which deviates from the "no fail states" principle. Keep them labelled as such.
- The parent PIN is salted+hashed but this is **not real security**; it only deters small children.
- All data stays on-device (IndexedDB / localStorage). No analytics, no network calls beyond fetching static assets. The app asks for persistent storage after the first star so Safari does not evict it.

## Offline and updates
- `scripts/stamp-sw.mjs` precaches every exported page (by clean URL), its RSC payloads, all of `_next/static`, the art and the icons, about 4.5 MB in total including Three.js. Offline play is the point of the app, so the size is worth it.
- `ServiceWorkerRegistration` activates a new worker as soon as it installs and reloads once, so installed apps pick up updates.

## Parental controls
- `ModuleGate` (in the root layout) sends any route of a switched-off module home, not just the home grid.
- The play timer merges state across tabs (most time used wins; a parent reset wins by `resetAt`). While "Time is up" shows, `setAppPaused` stops `useRaf` loops and Apex Highway, music and speech stop, the page is `inert` and keys are swallowed.
- The PIN screen locks out for 1s, 2s, 4s … 30s after wrong guesses; the dashboard re-locks when it is left.
- `npm audit` reports advisories only in the `eslint-config-next` dev toolchain (braces/micromatch); `next` itself is clean. The suggested `--force` fix downgrades to Next 14 tooling, so do not apply it.

## Lint rules to remember (React Compiler-era react-hooks)
- No synchronous `setState` in an effect body; wrap in `setTimeout(fn, 0)` or call from async callbacks.
- Don't mutate or read refs during render; no impure calls (`Date.now`, `Math.random`) in render. Use lazy `useState` initialisers and `ClientOnly` for random content.
- Declare helpers before the effects that use them.

## Block Tower physics
- Uses `cannon-es` (pure JS, no WASM) with Three.js rendering; Rapier would add a ~1.5 MB WASM binary.
- Settings were tuned in a headless simulation: friction 0.8, no bounce, low spin and a short drop keep towers stackable. Blocks are mostly locked to the screen plane (`linearFactor.z`, `angularFactor`).
- Sounds are played by the page through `audioManager` so they follow the sound toggle; pitch rises with tower height.
- Smooth motion:
  - Meshes draw `interpolatedPosition`/`interpolatedQuaternion`, because the fixed 1/60 s step runs zero or two steps on some frames.
  - The hovering block and the camera ease toward a smoothed height instead of snapping each time it is re-measured (about 8 times a second).
  - That height counts every landed block, wobbling or not. Blocks still falling from the hand never count: a just-dropped block is nearly still and used to make the view leap up by metres.
  - Milestones still need a steady tower.
  - The loop freezes while `isAppPaused()`.

## Letter & Number Parade / Balloon Pop
- Letters and numbers are chunky tubes built from stroke data in `src/lib/parade/glyphs.ts` (no font file; three's npm package ships none).
- Balloon shapes are registered by name in `src/lib/balloons/BalloonEngine.ts` (`SHAPES` + `ENABLED_SHAPES`); an animal balloon is one new builder function returning `{ group, body, string }`.
- Both games share `src/lib/fx/stage.ts` (renderer/teardown) and `src/lib/fx/confetti.ts`.

## 3D toddler games (toy3d kit)
- Animals, Colors, Shapes, Tap Party, Feelings and Big/Small are Three.js scenes built on `src/lib/toy3d/ToyScene.ts` (renderer, loop, picking, confetti, teardown) and shown through the generic `src/components/toy3d/ToyGame.tsx` shell, which also renders hidden keyboard buttons for each item.
- Animals are procedural rounded toys (`toy3d/animals.ts`: quad / bird / frog templates + per-species specs); faces are drawn on canvas (`toy3d/faces.ts`); shape outlines live in `toy3d/outlines.ts`.
- Shapes and Big/Small sort mode also accept a plain tap (sends the piece home), so dragging is optional.
- Tap Party deliberately awards no stars (spec).

## Dark mode
- Colours come from CSS tokens in `src/app/globals.css` (`--background`, `--foreground`, `--surface`, `--*-dark`); `:root[data-theme="dark"]` overrides them. Use `bg-surface` / `text-foreground` instead of `bg-white` / `text-slate-*`, and `text-ink` for text on fixed bright colours.
- `ThemeProvider` keeps the choice (`system | light | dark`) in localStorage; an inline script in `layout.tsx` sets `data-theme` before first paint to avoid a flash. Toggle: home header; full control in the parent dashboard.
- The 3D game worlds keep their own bright scenes; only the surrounding UI (header, pills, buttons) follows the theme.

## Alphabet & Numbers (3D)
- Alphabet = Letter Land (`lib/letter-land/LetterEngine.ts`): giant tube letter + picture + word, 26 tappable letters, and a Trace mode (beads from `trace.ts`, lit by dragging).
- Numbers = Counting Garden (`lib/counting-garden/CountingEngine.ts`): tap animals to count them one by one, then tap the giant number answer; questions and levels come from `lib/numbers/questions.ts`.
- Lesson: invisible tap boxes must hug the object. Oversized boxes on items near the camera swallow taps meant for things behind them.

## Math Racer (3D)
- `lib/math-racer/RacerEngine.ts` builds a scrolling road, trees and rival cars around a coupe from the Apex Highway vehicle builder. Right answer = `boost()` (speed lines, flame, hop); wrong = `wobble()` only, so the car never loses speed or progress. Answer 10 and `finish()` brings in a finish gantry, confetti and a win panel.
- The question pill deliberately has no exit animation, so the new question always shows even if frames are dropped.

## Apex Highway / arcade updates
- Chase camera removed (Follow and Cockpit remain; saved "chase" prefs fall back to Follow).
- Coasting: thrust only comes from the pedal; lifting off gives engine braking + speed-squared drag. Inputs are released on blur, tab hide and lost pointer capture.
- Van, bus, ambulance and fire engine upper bodies are rounded, raked extrusions with tumblehome and crowned roofs (`rakeFront`/`rakeRear` on `BoxSpec`).
- City Bloxx (`/others/city-bloxx`): pure logic in `lib/arcade/bloxx.ts`.
- Cake Bakery v2 (`/early-learning/cake-bakery`): 3D bakery (`lib/cake-bakery/BakeryEngine.ts`, a ToyScene) with customer orders. Six stations (pantry jars, whisk circles, hold-to-pour + oven, frost by painting a per-tier canvas, pipe/topping decorating, serve). Pure rules in `recipe.ts` (orders grow with `served`, scoring is never below 1 star) and `unlocks.ts` (gifts by total coins, no spending), saved in localStorage. Skipping a station auto-completes the earlier ones.
- Magna Tiles (`/early-learning/magna-tiles`): `lib/magna-tiles/geometry.ts` (hinge maths, tested) + `MagnaEngine` (ToyScene subclass with orbit camera). The camera rests on one of 12 fixed views (`VIEWS`: front, right, back, left, top, bottom, 4 corners, front/back high), chosen from the 🧭 menu or by swiping sideways; no free orbit. Tiles snap on edges with a chosen inside angle (Flat/Open/Wall/Tent/Pyramid) and a Flip side toggle; the selected leaf tile can be re-folded live.

## Picture Books (`/early-learning/books`)
- `data/books.ts` defines books as plain data (`BookDef` with `BookPage`s): ABC, Counting, Animal Friends, Colour and Shape books are generated from the existing alphabet/animals/colours/shapes data. A new book is one more entry; a page needs only `caption`, `say`, a `bg`/`fg` colour and one visual (`photo`, `emoji` (+`count`), `art`, `swatch` or `shapePath`).
- ABC and Animal Friends use `data/photos.ts`: one real thing per page, cut out (transparent) and shown on the page's plain tint with no frame. `scripts/fetch-photos.mjs` makes them (macOS only: `cutout.swift` uses Apple's Vision framework). When adding one, pick a photo of a single whole object and look at the result.
- The toddler Animals game (`lib/animals-meadow/`) uses the same animal cut-outs: `cutout.ts` trims each one and adds a white edge, `layout.ts` spreads them over the screen, and `MeadowEngine` stands them in the 3D meadow, facing the camera at one distance and drawn over the scenery. Other games still use the 3D toy animals in `lib/toy3d/animals.ts`.
- `components/books/BookShelf.tsx`: wooden bookcase; tapping a spine measures its on-screen rect and passes the offset/scale to the viewer, which flies in from that spot (and flies back on close).
- `components/books/BookViewer.tsx`: CSS-3D flip book. Each sheet is a `Leaf` with front and back faces turning about the left (spine) edge; rotation is a framer `motionValue` per leaf, driven by the finger while dragging and settled with a spring on release (flick or >30% drag turns the page). Shading on the turning sheet, the shadow it casts on the page below and the shifting of the open spread to the centre are all derived from those values. Z-order: the sheet being turned is lifted to z-index 1000 while it moves. Pages are read aloud when they open; tap a page to hear it again; arrows and keyboard also work.
- Pages are single-sided on purpose (works on phones); on wide screens the left half shows the back of the turned sheet.
- Page turns play `audioManager.playPaper(forward)`: a synthesised paper swish (`renderPageTurnSamples` in `lib/audio/tone-generator.ts`: band-passed noise sweeping upward, a crinkle gain, and a soft landing tap), three variants plus random speed, a little slower going backwards. No audio files. It plays when a turn commits (button, key, tap or finished swipe), not on a swipe that springs back.

## Apex Highway scenery (`lib/apex-highway/scenery.ts`, `world.ts`)
- Mountains are three vertex-coloured ridge strips (ridged fractal noise; forest > rock > snow, lit side lighter) at increasing distance, tinted toward the sky colour for haze. Slopes are sampled over a wide window, otherwise neighbouring columns alternate in brightness and stripe the ridge; octaves are capped so detail is never finer than the sample step (that made needle spikes).
- Trees: pine (5 cones), oak (5 lumpy blobs), poplar, bush, all jittered low-poly merged geometry with per-instance colour (a few autumn oaks), plus a dense far tree line. The nature layout repeats every 120 m, the city every 160 m (the road's lane markings still repeat every 40 m), so scenery does not visibly loop every 40 m. The road group shifts by `distance % period`.
- City: 7 building archetypes with window textures that tile at real-world size (UVs scaled per geometry), lit-window emissive map driven by night, shop signs, paving ground, and a two-layer skyline with night lights. Built lazily the first time it is needed.
- `World.setEnvironment(env, instant?)` swaps scenery behind a short fog fade. Garage chips: Country / City / Auto (Auto alternates every 4 km).

## Apex Highway rear lights, indicators and traffic levels
- Tail lamps follow the body type:
  - Cars (`shaped`): a wide, level lamp wrapped 0.22 rad round the corner. It has an LED outline, a light bar, a brake panel under a smoked red lens, and amber and white segments *in front of* the lens (behind it they looked pink).
  - Boxy vehicles: an upright cluster at the rear corners, red on top, then amber, then white.
- Indicators use one unlit amber material per side (`amberSide[0]` is the left, `-x`), shared by the front lamp, the rear lamp and the side repeater.
  - `setIndicator("left" | "right" | "hazard" | "off")` chooses the side; `tick()` does the blinking (0.7 s cycle) and the amber flares.
  - Traffic: a car indicates for 1.1 s, then changes lane if it is still clear, and stops indicating once it is in the new lane. The player's car indicates after 0.2 s of steering, holds for 0.8 s, and shows hazards when crashed.
- Traffic option (garage, saved): None, A little (up to 6 cars, a new one every 1.8–3.2 s) or Busy (the original: up to 14 cars, every 0.5–1.2 s). The default is Busy, so the game plays as it did before.

## Apex Highway look-alike cars (`vehicle-specs.ts`, `vehicle-builder.ts`)
- Family SUV, Big 4x4 and Executive Saloon are built in code in the style of a RAV4 (XA50), a Land Cruiser 300 and an A6 (C8). They use the real length, width, height (within 5%) and wheelbase. Names are generic, with no badges or logos, to avoid trademark use. No model files, so they add nothing to the offline cache.
- What makes them recognisable lives in two optional spec fields, so the original ten vehicles are unchanged:
  - `shape`: how much the body narrows toward the nose, tail and roof, and the corner radii (`shapeOf()` supplies the old numbers as defaults).
  - `style`:
    - square arches;
    - black cladding and arch surrounds;
    - a `hex`, `trapezoid` or `bars` grille, laid on the nose by raycasting the body;
    - a full-width tail light bar;
    - roof rails, side steps and chrome window trim.
- Two headlamp styles were added: `slim` (wide and thin, saloon) and `rect` (compact, so the 4x4's wide grille fits between the lamps). Square arches use a smaller arch radius (1.12 × wheel instead of 1.22) because their corners already add room.
- Family SUV and Executive Saloon are also in `TRAFFIC_KINDS`.

## Pass-and-play (two people, one device)
- `lib/board-games/seats.ts`: the first `humans` seats are people (names "You" for one person, "Player 1/2" for two), the rest are robots (Robo, Froggy, Unicorn). Settings sheet: "Who is playing?" (1 or 2 people) and "How many seats?" (2-4). Choice is saved per game.
- Snakes & Ladders and Ludo: engines take `humans` and use `isHuman(seat)`; only a person can press Roll or tap pawns, the message says "Player 2's turn! Pass the device, then roll". Ludo seats map to board colours via the player set, so two people plus a robot is red/green/yellow.
- Uno: secret hands. With two people, whenever it becomes a person's turn and they have not confirmed, a full-screen curtain says "Pass the device to Player 2!" and the cards stay face-down until they tap "I'm Player 2!". During robot turns the hand is hidden too. With one person nothing changes.
- Math Racer: `RacerEngine.setPlayers(1|2)`. Two cars side by side (no computer rivals), each player has their own question and answer buttons on their half of the screen, the leader pulls ahead by 3.2 m per answer lead, first to 10 wins. The camera looks lower and nearer in two-player mode so the cars stay above the answer panels.

## 3D sports: Carrom, Snooker, Darts, Archery (`/advanced/*`)
- Questions, options and decisions are logged in `docs/SPORTS_3D_DECISIONS.md`.
- Pure logic in `src/lib/sports3d/` (`physics2d.ts` disc solver, `carrom.ts`, `snooker.ts`, `darts.ts`, `archery.ts`, `cue-bot.ts`), tested in `sports3d.test.ts`.
- Engines: `SportScene` (base: loop, pause, HUD, timers) → `TableEngine` (slingshot aim, guide, robot, pot animation) → `CarromEngine` / `SnookerEngine`; `DartsEngine` and `ArcheryEngine` extend `SportScene` directly. One React shell, `components/sports3d/SportsGame.tsx`, for all four.
- Testing in an automated browser: a hidden tab pauses `requestAnimationFrame`, so shim it with `setTimeout` before driving the games.

## Physics toys: Peg Drop, Catapult, Marble Run (`lib/physics-play/`)
- Built on the sports shell: each engine extends `SportScene` and the page uses `SportsGame` with `opponents={["solo"]}` and a game-specific `levelLabel`. Finishing a game earns a star.
- cannon-es everywhere, through `physics.ts`:
  - `stepWorld` runs a fixed 1/60 s step.
  - `syncMesh` draws the interpolated pose (the Block Tower lesson).
  - `lockToPlane` keeps play in the screen plane.
  - `fitFrontCamera` frames the play area between the HUD at the top and the hint bar at the bottom.
- Pure rules and layouts are in `peg-drop.ts`, `catapult.ts` and `marble-run.ts`, tested in `physics-play.test.ts`.
- Marble Run builds its course in `buildRun()` with no Three.js, so the tests run the real physics. Every puzzle's solution must land the marble in the cup, and leaving the ramps parked must miss. Design new puzzles by placing the solution ramps first and the ledges at their ends. Then check that nudging each ramp one grid step mostly still works.
- Catapult towers start asleep, so they don't wobble before they're hit. The first time the ball hits a block it wakes the whole tower, so no block is left asleep in mid-air.

## Voice settings (`lib/audio/voice.ts`)
- Saved as `settings.voice` and applied by `AudioProvider` at start-up. The parent dashboard's Voice card changes it and plays a sample each time.
- Speeds are 0.6, 0.75 (the default) and 0.9. Styles are pitches: Natural 1.05, Bright 1.25, Deep 0.85 and Squeaky 1.6.
- `speak()` turns text over 40 characters into one utterance per sentence, because the engine pauses between utterances. Every utterance stays referenced until it ends, because Chrome can garbage-collect a playing one.
- A picked voice that the device no longer has falls back to the best available one.
