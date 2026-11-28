# App review: crashes, devices, offline, safety and the new puzzles (November 2026)

This review looks for the problems real children and parents can run into: crashes, broken layouts, lost work, offline and update failures, audio that misbehaves, gaps in parental control, and the two-device relay. It reviews the five new puzzle games (Fruit Merge, Nuts & Bolts, Colour Blocks, Water Sort, Colour Connect) in detail. It builds on `docs/UX_AUDIT.md` and `docs/CHILD_UX_REVIEW.md`. Findings from those reviews that are still unfixed are listed once, under "Still open from earlier reviews", with current file and line references.

**Method.**
- **Checks run:** `npx tsc --noEmit`, `npx eslint`, `npx vitest run` and `npm run build`.
- **Every route in the dev server:** I opened each of the 76 game routes plus `/`, `/parent`, `/parent/unlock` and `/offline` in Chrome (`next dev -p 3456`) and read the console for errors and warnings after each load.
- **Layout:** screenshots worked at the start of the run and then timed out, because the Chrome window stopped painting. I measured layout instead with a same-origin iframe of a fixed size (390×844 portrait phone, 844×390 landscape phone, 360×640 small phone and 1024×768 tablet), reading element sizes and hit-testing taps from the DOM.
- **Level sizes:** for higher puzzle levels I set the saved level in `localStorage` for one load, then restored it.
- **Puzzle solver:** I benchmarked the Water Sort / Nuts & Bolts level generator and hint solver in Node.
- **Code review:** everything else is from reading the service worker, the audio manager, storage, the play timer, the parent area, the relay worker and its client, and all five puzzle games.

**Not covered.**
- **Devices:** no real iPhone, iPad or Android device, so the iOS-only behaviour (audio interruption, WebGL context loss, storage eviction, swipe-back) comes from code and known platform behaviour, not from a reproduction.
- **Offline:** I didn't serve `out/` and toggle the network, so the offline and update findings come from reading `public/sw.js`.
- **Relay:** I didn't connect to the deployed relay or try to enumerate room codes against it.
- **Parent dashboard:** I didn't enter a PIN, because no test PIN exists in the project's fixture files, so it was reviewed in code only.
- **Children:** no real children. Treat the severities as a starting point.

Severity: **High** can lose a child's work, leave them stuck, or undermine a parent's control. **Medium** confuses, weakens a safeguard, or hits a subset of devices or children. **Low** is polish. Each finding is marked **Verified** (reproduced, or the code clearly shows it) or **Suspected** (likely, needs a device to confirm). Effort is rough: S = under an hour, M = a few hours, L = a day or more.

## Summary: the 10 problems to fix first

1. **The new puzzles can't be played on a phone held sideways.** In landscape on a phone (844×390), the Colour Blocks board is 14 px wide, the Fruit Merge box is 70×109 px and the Colour Connect board is 118 px. The size formulas subtract a fixed amount from the screen height. (High, child, Verified)
2. **From level 5, the Nuts & Bolts and Water Sort pieces overlap on phones.** Each bolt's tap area shrinks to about 37 px while its nuts are drawn 66 px wide, so the nuts of neighbouring bolts overlap and taps land on the wrong bolt. (High, child, Verified)
3. **An app update reloads the page in the middle of play.** A new service worker takes over and reloads the page the moment it installs. That loses the current colouring, rangoli, train track, Magna Tiles build, block tower or puzzle round, without warning. (High, both, Verified in code)
4. **Parental controls can quietly fall back to the defaults.** If the browser clears the site's storage, the PIN goes back to 1234, the play timer turns off and every module is switched on again, with nothing to tell the parent. Persistent storage is only requested after the first star. (High, parent, Verified in code; eviction itself Suspected)
5. **Fruit Merge hands out unlimited stars and plays the reward jingle twice.** Every "box is full" awards a star, and "Make room" lets the child fill the box again straight away. (Medium, both, Verified)
6. **The voice keeps talking after the child leaves a game.** Only 4 of the 71 files that speak stop the voice when their page closes, so a long instruction carries on over the home screen. (Medium, child, Verified in code)
7. **A stranger can find and join a child's two-device game.** Picture codes have 20,736 combinations, the relay's Origin check doesn't stop scripts, nothing limits join attempts across rooms, and moves from the other device are trusted as sent. (Medium, child safety, Verified in code)
8. **"Send a link" opens the phone's share sheet from a child's tap.** Once two-device play is on, a child can send an invite to any contact or app without a grown-up step. (Medium, both, Verified in code)
9. **Water Sort, Nuts & Bolts and Colour Connect use colour as the only cue.** Up to 10 colours include red, pink, orange and brown, and green and lime, with no pattern or symbol. (Medium, child, Verified)
10. **The app has no error screen of its own.** With no `error.tsx`, `global-error.tsx` or `not-found.tsx`, a crash shows Next's plain "Application error" page and a bad link shows "404: This page could not be found." Neither has a way home, and a pre-reader can't read either one. (Medium, child, Verified)

## Build, tests and console

- **TypeScript and tests:** `tsc` passes. All 302 tests in 67 files pass.
- **Static export:** `npm run build` succeeds. It exports 89 static pages and stamps `sw.js` with 80 pages, 324 RSC payloads, 157 static files and 75 art files. Every route in `src/data/modules.ts`, plus `/`, `/parent`, `/parent/unlock` and `/offline`, is precached.
- **Console:** no errors or warnings on any of the 80 routes at load. This doesn't cover play, since games weren't driven past their start screen.
- **`npm run lint` fails with 75 errors and about 9,000 warnings, all in the untracked `.open-next/` folder** (OpenNext build output). `src/` lints clean. *Low, developer, Verified.* Fix: add `.open-next/**` to `globalIgnores` in `eslint.config.mjs` and to `.gitignore`, or delete the folder (S).
- **`docs/NOTES.md` gives the offline download as about 4.5 MB.** The build now reports 7.4 MB. The largest pieces are the world map data (756 KB, 236 KB gzipped) and three.js (604 KB, 150 KB gzipped); both load lazily. *Low, Verified.* Fix: update the note and see finding P3 (S).

## Findings: the five new puzzle games

**P1. Landscape phones shrink the puzzle boards to almost nothing.** *High, child, Verified.*
- **What happens:** the boards are sized from the screen height minus a fixed amount:
  - Colour Blocks: `min(34rem, calc(100dvh - 22rem))` (`src/components/puzzles/ColorBlocks.tsx:178`).
  - Fruit Merge: `calc((100dvh - 16rem) * W/H)` (`FruitMerge.tsx:249`).
  - Colour Connect: `calc(100dvh - 17rem)` (`ColorConnect.tsx:165`).
- **Measured at 844×390:**
  - Colour Blocks board: 14 px wide.
  - Fruit Merge box: 70×109 px.
  - Colour Connect board: 118 px (23 px squares).
- **Measured at 360×640 portrait:** Colour Blocks gets a 272 px board (34 px squares), which is playable but small.
- **Why it matters:** children often hold phones sideways for games, and nothing tells them to turn the phone back.
- **Fix:** give these games a side-by-side layout in landscape (tools and tray beside the board, not above and below it), and use `max(…, 260px)` as a floor. Or show a friendly "turn me round 🔄" card under about 480 px of height (M).

**P2. Nuts & Bolts and Water Sort squeeze the holders on phones, so the pieces overlap and taps miss.** *High, child, Verified.*
- **What happens:**
  - The holders sit in a grid of `minmax(0, auto)` columns (`SortGame.tsx:221`), one row for up to 7 holders.
  - From level 5 there are 7 holders. On a 390 px phone each bolt's button shrinks to 37 px, but the nuts inside are drawn 66 px wide (`SortGame.tsx:279`) and the tubes 50 px wide (`:244`).
  - I measured bolt 2 at x 80–117 with its nuts at x 65–131, overlapping the nuts of both neighbours.
  - At level 11 (10 bolts) and level 15 (12 tubes) the grid wraps to two rows, but the buttons are still 37–56 px.
- **Why it matters:** the tap target is smaller than the piece drawn and smaller than the app's own 56 px rule. Children tap the nut they can see and pick up the neighbouring bolt.
- **Fix:**
  - Choose the number of rows from the available width, for example `perRow = floor(width / 72)`.
  - Scale the piece size (`P` and the 66 px nut width) to the column width.
  - Make the whole column the hit area (M).

**P3. Fruit Merge gives a star every time the box fills.** *Medium, both, Verified.*
- **What happens:**
  - When the box is full, the game plays `audioManager.play("reward")` and calls `finishActivity` (`FruitMerge.tsx:190-192`).
  - "Make room ✨" (`:213-218`) clears half the fruit and resets the "full" state, so the next fill earns another star. Dropping fruit quickly in one spot fills the box in well under a minute.
  - The direct `play("reward")` is the duplicate jingle that `CHILD_UX_REVIEW` #6 removed elsewhere: `RewardCelebration` plays the jingle again for the star.
- **Why it matters:** a child learns to fill the box on purpose for stars, which makes stars meaningless across the app, and the parent dashboard shows inflated stars and play counts.
- **Fix:**
  - Award one star per game: making a watermelon, or the first fill only.
  - Track it in a ref, as Colour Blocks does with `awarded` (`ColorBlocks.tsx:59`, `:123`).
  - Remove the direct `play("reward")` (S).

**P4. Colour is the only cue in Water Sort, Nuts & Bolts and Colour Connect.** *Medium, child, Verified.*
- **What happens:**
  - `SORT_COLORS` has 10 hues, including red/pink/orange/brown and green/lime/teal (`SortGame.tsx:13`). Level 15 uses all 10.
  - Colour Connect has 8 colours (`ColorConnect.tsx:15`).
  - Nothing else tells the pieces or dot pairs apart. The screen-reader labels name the colours, but sighted children only get the colour itself.
- **Why it matters:** about 1 in 12 boys has red-green colour blindness. Bead Builder already shows the house rule (colour and shape).
- **Fix:**
  - Draw a small symbol on each piece and dot (●▲■★♥…), or a pattern stripe on the water layers.
  - Cap the colours for younger levels at a well-separated 6 (M).

**P5. The sort puzzles get harder with no way back.** *Low, child, Verified.*
- **What happens:**
  - Levels add a colour every 2 levels up to 10 (`sort.ts:120-123`). Colour Connect grows to a 9×9 board with 8 pairs (`connect.ts:58-64`).
  - There is no level picker, so a 5 year old who has played a lot is stuck on the hardest boards for good.
  - The level is saved only when "Next level" is tapped (`SortGame.tsx:197-202`, `ColorConnect.tsx:135-138`). Leaving from the "Level done!" card replays the level.
- **Fix:** add a level strip (or Easy / Medium / Hard chips) and save the level as soon as it is solved (S–M).

**P6. Undoing "Add tube/bolt" doesn't give it back.** *Low, child, Verified.*
- **What happens:** `addHolder` pushes the board to history, but `undo` never resets `extraUsed` (`SortGame.tsx:149-167`). After an undo the extra holder is gone and the button stays disabled. Only Restart brings it back.
- **Fix:** save `extraUsed` with each history entry (S).

**P7. Hints can finish a whole Colour Connect level, and still earn the star.** *Low, child, Verified.*
- **What happens:** each 💡 draws a full solution line and cuts anything in its way (`ColorConnect.tsx:113-127`). Tapping it 4–8 times wins the level and calls `finishActivity`.
- **Fix:** limit hints per level, or give the star only when fewer than half the lines came from hints (S).

**P8. Puzzle "done" cards ignore reduced motion.** *Low, child, Verified.*
- **What happens:** `PuzzleCard` wobbles the emoji forever, with `repeat: Infinity` and no reduced-motion check (`PuzzleKit.tsx`). The CSS reduced-motion rule (`globals.css:99-112`) only reaches CSS animations, not framer-motion. Colour Blocks pieces also spring in and spin out regardless of the setting.
- **Fix:** read `useAppReducedMotion()` in `PuzzleKit` and `ColorBlocks` (S).

**P9. Two fingers confuse the drag games.** *Low, child, Suspected.*
- **What happens:**
  - Colour Connect keeps one `drawing` colour and one `last` cell, but every pointer's moves extend it (`ColorConnect.tsx:73-106`). A resting palm or second finger makes the line jump across the board.
  - In Fruit Merge, every finger lifting drops a fruit (`FruitMerge.tsx:263-266`).
- **Fix:** follow only the first `pointerId` and ignore the others (S).

**Checked and fine:**
- The Water Sort / Nuts & Bolts generator and hint solver are fast: under 3 ms to deal a level and under 3 ms for a hint, even at 10 colours.
- Every dealt level is solvable.
- "Make room" really does keep play going in Fruit Merge and Colour Blocks.
- Colour Blocks deals at least one block that fits whenever any shape fits.

## Findings: offline, PWA and updates

**O1. An update reloads the page mid-play and loses the child's work.** *High, both, Verified in code.*
- **What happens:**
  - `ServiceWorkerRegistration` sends `SKIP_WAITING` as soon as a new worker installs (`src/components/ServiceWorkerRegistration.tsx:27`).
  - On `controllerchange` it calls `window.location.reload()` (`:16`).
  - The install runs in the background seconds after any visit while online, so the reload hits whatever the child is doing.
  - Nothing is saved for Colouring, Rangoli, Train Track, Magna Tiles, Block Tower, the board games or a puzzle in progress. Only puzzle levels, best scores and Cake Bakery gifts go to `localStorage`.
- **Why it matters:** the child sees the game "break" and their picture vanish.
- **Fix:** don't reload on game routes. Keep the new worker waiting until the child is on the home screen (or the next navigation), then activate it and reload there. A "new version ready" note in the parent area is enough for parents (M).

**O2. A failed or partial download can replace a working offline copy.** *Medium, both, Verified in code.*
- **What happens:**
  - The install caches each URL with `.catch(() => {})` (`public/sw.js:8`), so it "succeeds" even when files failed: a flaky connection, a full disk, or the child closing the app mid-download.
  - `activate` then deletes every older `kids-hub-*` cache (`:15`).
  - Result: an update that only half downloaded deletes a complete offline copy, and games that worked offline yesterday show the "You are offline" page.
- **Fix:**
  - Count the failures in `install` and throw if any essential file failed (pages and `_next/static`), so the old worker stays.
  - Or keep the previous cache until the new one is complete (M).

**O3. On a weak connection, pages wait on the network with no time limit.** *Medium, both, Suspected.*
- **What happens:** pages are fetched network-first (`sw.js:38`), with no timeout before falling back to the cache. On weak café or car Wi-Fi, a tap on a game card can hang for tens of seconds.
- **Fix:** race the fetch against a 2–3 s timer and serve the cached page if the timer wins (S).

**O4. The first visit downloads 7.4 MB straight away, without asking.** *Low, parent, Verified.*
- **What happens:** the precache covers everything, including the world map data and three.js, on the very first visit, even on mobile data.
- **Fix:** precache the shell and the toddler games first and the heavy 3D and map chunks after the first idle period. Mention the size in the parent area (M).

**O5. Every invite link is cached forever.** *Low, Verified.*
- **What happens:** `put(req, res)` stores each page URL with its query (`sw.js:39`), so every `?join=…` invite link gets its own cache entry until the next build.
- **Fix:** cache pages without their query string (S).

**O6. The offline and 404 pages are text-only.** *Low, child, Verified.*
- **What happens:**
  - "You are offline… This page has not been saved yet" is never spoken (`src/app/offline/page.tsx`).
  - The exported `404.html` is Next's default text with no home button. Wrangler serves it for stale bookmarks and mistyped links.
- **Fix:** add `src/app/not-found.tsx` with the 🏠 button and a spoken line, and speak the offline message (S).

## Findings: storage, progress and parental control

**S1. Parental controls fall back to the defaults when storage is cleared.** *High, parent. Verified in code; eviction Suspected.*
- **What happens:**
  - If the `app-settings` row is missing, `getSettings()` silently creates defaults: `pinIsDefault: true` with PIN 1234, `disabledModules: []` and `timerMinutes: null` (`src/lib/storage/settings.ts:8-30`, `pin.ts:3`).
  - Safari deletes script-written storage for sites in a browser tab after 7 days without a visit.
  - Any browser can evict storage under disk pressure. `navigator.storage.persist()` is only requested inside `awardStar` (`RewardManager.ts:23`), after the child's first star, so a parent who sets things up first isn't protected.
  - After eviction: the timer is off, "Other Games" is back on, the PIN is 1234 again, and all stars are gone.
- **Fix:**
  - Request persistence when the parent saves any setting.
  - Write a small "controls configured" marker to both `localStorage` and IndexedDB. If one exists and the other doesn't, show a "settings were reset, please set them up again" card in the parent area.
  - Encourage "Add to Home Screen" in the parent area, since installed apps are exempt from the 7-day rule (M).

**S2. A mistyped new PIN locks the parent out for good.** *Medium, parent, Verified.*
- **What happens:**
  - The "Change PIN" field is plain visible text with no confirm field (`src/app/parent/page.tsx:230-240`).
  - There is no recovery path. The only way back in is clearing site data, which wipes all progress too.
- **Fix:**
  - Ask for the new PIN twice.
  - Offer a recovery question, or a long "hold for 10 s and solve 3 sums" grown-up check that only lets the parent set a new PIN (M).

**S3. The PIN lockout resets when the app is closed.** *Low, parent, Verified.*
- **What happens:**
  - Failed attempts are counted in `sessionStorage` (`src/app/parent/unlock/page.tsx:20-28`). Closing and reopening the app or tab, which an installed PWA makes easy, starts the count again at a 1 s wait.
  - The "Ask a parent" keypad on the time-up screen has no lockout at all (`src/components/PlayTimerGuard.tsx:154-167`). A correct PIN there resets the day to a full fresh allowance (`:163`).
- **Fix:** keep the failure count in `localStorage`, share it with the timer keypad, and have a parent unlock add a chosen amount of time, not a full new day (S).

**S4. Changing the time limit wipes the time already played today.** *Low, parent, Verified.*
- **What happens:** `loadState` only reuses today's state when `limitMin` is unchanged (`src/lib/play-timer/state.ts:38`). Changing 30 to 45 minutes after 29 minutes gives a fresh 45.
- **Fix:** keep `usedMs` and recompute the allowance on a limit change (S).

**S5. Failed settings writes are invisible.** *Low, parent, Verified.*
- **What happens:** the dashboard's `toggleModule`, `setTimer` and `setOnlinePlay` `await updateSettings` without a `catch` (`parent/page.tsx:71-105`). With storage full or blocked, the switch doesn't move and the console shows an unhandled rejection.
- **Fix:** catch the failure and show "Couldn't save, storage is full" (S).

**S6. The progress table grows without limit.** *Low, parent, Suspected.*
- **What happens:** every finished round adds a row (`progress.ts:9`), and the dashboard loads all of them at once (`getAllProgress`). After months of daily play, opening the dashboard on a low-end tablet slows down.
- **Fix:** keep per-module summaries (best, count), or prune rows older than 90 days (S).

## Findings: two-device play and the relay

**R1. A stranger can find a waiting room and join a child's game.** *Medium, child safety, Verified in code.*
- **What happens:**
  - Picture codes are 4 of 12 pictures, 20,736 rooms per game (`src/lib/multiplayer/room-code.ts:47`).
  - The relay's only gate is the `Origin` header (`relay/src/index.ts:117`), which any non-browser client can set. It also accepts any `localhost` origin (`relay/src/rules.ts:37`).
  - The rate limit is per socket inside one room (`rules.ts:46`), so trying every code across rooms isn't limited. A script can scan all codes in minutes and join any host showing four pictures.
  - The other device's moves are trusted as sent:
    - `receive` accepts the sender's `by` seat (`src/lib/multiplayer/protocol.ts:85-89`).
    - Snakes & Ladders and Ludo use the dice value the other device sends, unchecked (`SnakesLaddersEngine.ts:236-238`, `LudoEngine.ts:189-191`). A value outside 1–6 may break the board (Suspected).
- **What leaves the device:** only game moves, the game id, the room code and a random session id. No names or chat, so the content risk is low, but a child believes they are playing their friend.
- **Fix:**
  - Have the host confirm the joiner ("Is this your friend? 👍 / 👎"), or the friend's device show a picture the host checks.
  - Expire codes after 5 minutes.
  - Add a per-IP rate limit in the Worker (Cloudflare's rate-limit binding) for failed joins.
  - Ignore moves whose `by` isn't the other seat, and clamp dice values to 1–6 (M).

**R2. "Send a link" puts the share sheet in a child's hands.** *Medium, both, Verified in code.*
- **What happens:** the 💌 button calls `navigator.share` straight from the child's tap (`src/components/multiplayer/RemoteLobby.tsx:28-30`, `:139-141`). The system share sheet opens Messages, WhatsApp, email and so on, from inside a children's app.
- **Fix:** put the invite behind a grown-up step (the PIN, or a hold-and-sum check), or show the link only in the parent area (S–M).

**R3. If the relay fails mid-game, the child waits forever.** *Medium, child, Verified in code.*
- **What happens:**
  - The first connection gives up after 3 tries (`RemoteSession.ts:29`, `:100`).
  - Once a game is under way, it retries forever with a backoff of up to 15 s (`:106`). The lobby shows only a "📶 Reconnecting…" pill (`RemoteLobby.tsx:155`).
  - The "Your friend left / 🤖 Play with Robo" card only appears when the relay itself reports the friend left, which it can't do when the relay is down. The board stays waiting for the friend's turn.
- **Fix:** after about 30 s of reconnecting, show the same "Wait / Play with Robo" card (S).

## Findings: audio and speech

**A1. Speech keeps going after leaving a game.** *Medium, child, Verified in code.*
- **What happens:**
  - `audioManager.speak` is called from 71 files. Only `useAliveSleep` and `PlayTimerGuard` call `stopSpeech`, so only 4 game files stop the voice when they unmount.
  - Nothing stops speech on a route change (`src/components/AudioProvider.tsx`), and the home screen doesn't speak on arrival to interrupt it.
  - Example: Water Sort's intro is three sentences, about 10 s at the default speed. Tap 🏠 after 2 s and the rest plays over the home screen.
  - Delayed lines without cleanup make it worse: `SortGame.tsx:137`, `ColorConnect.tsx:64` and `BoardGameShell.tsx:200` speak 300–600 ms later, even after the page has closed.
- **Fix:** call `audioManager.stopSpeech()` from a `usePathname` effect in `AudioProvider`, so every route change stops the voice (S).

**A2. Background music keeps playing when the app is hidden.** *Medium, both, Suspected (Android).*
- **What happens:** `AudioManager` has no `visibilitychange` or `pagehide` handling (`src/lib/audio/AudioManager.ts:130-139`). Only the Apex Highway engine pauses itself. On Android Chrome, Web Audio keeps playing in a background tab, so the music loop goes on after the child switches apps or the parent locks the phone.
- **Fix:** pause music and cancel speech on `visibilitychange` to hidden, and resume music when visible again (S).

**A3. On iOS, sound may stay silent after a phone call or switching apps.** *Low, child, Suspected (iOS).*
- **What happens:** `unlock()` resumes the audio context only when `ctx.state === "suspended"` (`AudioManager.ts:68-69`). WebKit also uses an `"interrupted"` state after calls, Siri or switching apps.
- **Fix:** resume on any state other than `"running"` (S).

**A4. With no voices on the device, nothing is shown instead.** *Low, child, Verified.*
- **What happens:** `speak()` simply does nothing when no voice works. This is the earlier "no voice" item (still open below); the new puzzles add more spoken-only guidance, such as "No moves left. Tap Undo…".
- **Fix:** see "Still open" #10 (L).

## Findings: crashes, 3D and performance

**C1. There's no error boundary or not-found page.** *Medium, child, Verified.*
- **What happens:** `src/app` has no `error.tsx`, `global-error.tsx` or `not-found.tsx`. Any uncaught render error, such as a three.js shader failure or bad saved state, shows the default "Application error: a client-side exception has occurred" screen, with no 🏠 and no voice.
- **Fix:** add an app-level `error.tsx` with a big 🏠, a spoken "Oops, let's pick another game", and a reset button (S).

**C2. Nothing handles the loss of the 3D graphics context.** *Medium, child, Suspected.*
- **What happens:** there is no `webglcontextlost` or `webglcontextrestored` handler anywhere in `src/`. On iPads and low-memory Android tablets, the browser drops the WebGL context after backgrounding or memory pressure. The 3D games (the toddler toys, board games, sports, Apex Highway, Block Tower, Cake Bakery, Magna Tiles) then freeze or turn black with no message. `NoWebGL` only covers a failure at start-up.
- **Fix:**
  - Listen for `webglcontextlost` in `src/lib/fx/stage.ts` and the other renderers, `preventDefault`, and show the `NoWebGL`-style card with a "Try again" button that remounts the scene.
  - Rebuild on `webglcontextrestored` (M).

**C3. Fruit Merge redraws at 60 fps even when nothing moves.** *Low, Verified.*
- **What happens:** the canvas is fully redrawn every frame, even with the box full and the "Make room" card up, or with no fruit moving (`FruitMerge.tsx:167-202`). It costs battery on tablets left on the game.
- **Fix:** skip drawing when nothing moved and no sparks are alive (S).

**C4. Bundle sizes are acceptable.** Three.js and the world data load only on the pages that use them. The total precache is 7.4 MB (see O4).

## Findings: touch and input

**T1. Edge swipes and the back button leave games, as a 🏠 tap does.** *Low, child, Suspected.*
- **What happens:** in Safari tabs, not the installed app, a swipe from the left edge navigates back. In Colouring, Rangoli and Train Track, strokes that start near the left edge can trigger it and lose the work. Android's back gesture has the same effect.
- **Fix:** keep drawing canvases about 20 px in from the screen edge. Saving work (O1) covers the rest (S).

**T2. Colour Blocks and Colour Connect can't be played with a keyboard or switch.** *Low, Verified.*
- **What happens:** pieces can only be dragged. The board also announces 64 separate "filled / empty" cells (`ColorBlocks.tsx:179-181`), which is noisy for a screen reader.
- **Fix:** label the board as one image with a summary such as "18 of 64 squares filled". A tap-to-select and tap-to-place mode would also help motor-impaired children (M).

## Still open from earlier reviews

Checked in the current code:

1. **The default PIN 1234 and the 🔒 on the child's home screen** (CHILD_UX #3). `DEFAULT_PIN = "1234"` (`src/lib/storage/pin.ts:3`), new settings start with `pinIsDefault: true` (`settings.ts:12`), the dashboard banner is still the only nudge (`parent/page.tsx:125`), and the 🔒 link is still in the home header (`HomeScreen.tsx:71`).
2. **One tap on 🏠 leaves any game** (CHILD_UX #4). `HomeButton` is a plain `Link` (`src/components/HomeButton.tsx`). `HoldToExitButton` is still used only by Balloon Pop (`BalloonGame.tsx:63`).
3. **"Other Games" is on for every age by default** (CHILD_UX #5). `disabledModules: []` (`settings.ts:13`), and the age picker still offers "Show everything" to the child (`AgePicker.tsx:12`). The five new puzzles add more games to this group, and Snake, Space Impact and Bounce are still there with lives and game over.
4. **The play limit has no warnings and can be extended forever** (CHILD_UX #2). The time-up screen is now spoken, which is a fix, but there's still no 2-minute or 30-second warning and no "finish this round". A sum still buys another 5 minutes with no cap (`PlayTimerGuard.tsx:188`, `state.ts` `extend`).
5. **Math Racer has no help after a wrong answer** (CHILD_UX #8). A wrong answer only plays a sound and wobbles the car (`src/app/advanced/math-racer/page.tsx:77-84`). The wrong choice stays tappable.
6. **Rangoli gives stars for strokes** (CHILD_UX #9). `STAR_EVERY = 15` (`src/components/rangoli/Rangoli.tsx:10`). Fruit Merge (P3) now repeats the pattern.
7. **No natural ending** (CHILD_UX #7). The new puzzles also loop forever ("Make room", "Next level").
8. **Feelings doesn't practise coping** (CHILD_UX #14). Angry is still "Take a deep breath. You are doing great." (`src/data/emotions.ts:6`).
9. **Card names aren't spoken, and stars lead nowhere** (CHILD_UX #10 and #12). `ModuleCard` still doesn't speak the game's name, and there's no sticker book or garden.
10. **The voice depends on the browser's speech engine** (UX_AUDIT to-do 1, CHILD_UX #18). There are still no recorded fallbacks and no on-screen sign when no voice is available (see A4).
11. **The parent dashboard is one flat list** (CHILD_UX #17). 76 checkboxes, ungrouped, with no "turn a group off" (`parent/page.tsx:130`).
12. **Real-device pass** (UX_AUDIT to-do 2). Still not done. Landscape on phones is where this review found the worst layout problem (P1).

Fixed since those reviews and confirmed here:
- Voice and sound effects are muted separately.
- Badges and the time-up screen are spoken.
- "Colours" is spelled the UK way.
- 🫛 and 🪭 are gone.
- The Train Track hint contrast is fixed.
- The duplicate jingle is gone everywhere except Fruit Merge (P3).

## Prioritised fix list

1. **Now: quick fixes (about a day in total).**
   - Fruit Merge: one star per game, and drop the extra jingle (P3, S).
   - Stop speech on every route change, and pause music when the app is hidden (A1, A2, S).
   - Add `error.tsx` and `not-found.tsx` with a 🏠 and a spoken line (C1, O6, S).
   - Show "Play with Robo" after 30 s of reconnecting (R3, S).
   - Undo restores "Add tube" (P6, S).
   - Respect reduced motion in `PuzzleKit` (P8, S).
   - Track only the first finger in the drag puzzles (P9, S).
   - Add `.open-next` to the ESLint and git ignores (S).
2. **Next: protect children's work and parents' settings.**
   - Defer service-worker activation off game routes (O1, M).
   - Keep the old cache until the new install is complete (O2, M).
   - Add a timeout to page fetches (O3, S).
   - Request persistence when the parent saves settings, and detect reset settings (S1, M).
   - Confirm a new PIN and give the parent a way back in (S2, M).
   - Make the lockout persistent and shared with the timer keypad (S3, S).
   - Keep time already used when the limit changes (S4, S).
3. **Then: the puzzles on phones and for all children.**
   - Landscape layout and a minimum board size (P1, M).
   - Holders sized to the width (P2, M).
   - Symbols as well as colours (P4, M).
   - A level picker, with the level saved when solved (P5, S–M).
   - Limit hints (P7, S).
4. **Then: two-device safety.**
   - The host confirms who joins, codes expire, and failed joins are rate-limited (R1, M).
   - A grown-up step before the share sheet (R2, S–M).
   - Validate the seat and dice values in moves from the other device (R1, S).
5. **Then: robustness on real tablets.**
   - Handle WebGL context loss (C2, M).
   - Resume audio from iOS "interrupted" (A3, S).
   - Stop the idle Fruit Merge redraw (C3, S).
   - Staged precache and a stated download size (O4, M).
6. **Alongside all of these: the still-open items above**, starting with the parent's own PIN on first use, hold-to-exit for toddler games, "Other Games" off by default, and play-limit warnings (still open #1–#4).
7. **Then a real-device session** (iPhone in landscape, an older iPad, a low-end Android tablet) to confirm the Suspected items: O3, S1 eviction, R1 dice values, A2, A3, C2 and T1.
