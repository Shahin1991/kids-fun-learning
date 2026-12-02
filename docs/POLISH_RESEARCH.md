# Making the app professional and polished (December 2026)

Question: **how do we make Kids Learning Hub feel professional and finished to parents and children?** This note checks the app against primary sources (the Next.js docs shipped in `node_modules`, W3C, web.dev, MDN, Apple, Google Play, Cloudflare, FTC) and lists the gaps in this repo with a prioritised fix for each. It builds on `docs/APP_REVIEW.md`, `docs/CHILD_UX_REVIEW.md`, `docs/UX_AUDIT.md` and `docs/ROADMAP.md`. Findings already written up there are referenced by ID (O1, S1, P1...) and not repeated.

**Method.** I read the app shell (`src/app/layout.tsx`, `manifest.ts`, `public/sw.js`, `public/_headers`, `scripts/stamp-sw.mjs`, `wrangler.jsonc`, `next.config.ts`, `.github/workflows/ci.yml`, `globals.css`), grepped `src/`, and fetched the sources below. I did not run the app, Lighthouse or a screen reader, so every "gap" is from reading code or the built `out/` folder.

**Source reliability.** Some pages could not be read. Where that matters it is marked **(not verified)**:
- `ecfr.gov`, `federalregister.gov` (COPPA rule text, 2025 amendments) redirected to an unblock page.
- `ico.org.uk` (Children's code) returned 403.
- Apple HIG pages render with JavaScript and returned only a title.
- `m3.material.io` returned only a title; the Android accessibility page did not state a 48dp target.
- The Google "Designed for Families" page returned 404.

Effort: S = under an hour, M = a few hours, L = a day or more.

## 1. What is already good (keep it)

- **Targets and focus.** `--spacing-touch: 5rem` (`globals.css:70`) is far above the WCAG minimum of "at least 24 by 24 CSS pixels" (SC 2.5.8, https://www.w3.org/TR/WCAG22/). A 4px `:focus-visible` outline exists (`globals.css:96`) and `touch-action: manipulation` is set (`:92`).
- **Reduced motion.** A global `prefers-reduced-motion` block plus a parent override (`globals.css:102-117`). MDN describes the setting as a request to remove, reduce or replace motion, and names scaling and panning as vestibular triggers (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).
- **No third-party analytics or ads.** Apple 1.3 and 5.1.4: Kids apps "should not include third-party analytics or third-party advertising" (https://developer.apple.com/app-store/review/guidelines/). The app has none.
- **PWA basics.** Manifest has `name`, `short_name`, `id`, `start_url`, `display: standalone`, 192 and 512 icons and a maskable icon (`src/app/manifest.ts`). web.dev's Chrome install list is: HTTPS, `short_name` or `name`, icons including 192 and 512, `start_url`, `display`, and no `prefer_related_applications: true` (https://web.dev/articles/install-criteria). All present.
- **Hosting config.** `not_found_handling: "404-page"` returns a 404 with the nearest `404.html` (https://developers.cloudflare.com/workers/static-assets/). `_headers` is the correct place for static-asset headers (https://developers.cloudflare.com/workers/static-assets/headers/).
- **CI.** typecheck, lint, 69 unit tests and build run on every push (`.github/workflows/ci.yml`).

## 2. Findings by area

### 2.1 First run and onboarding

**Where it stands.** `AgePicker` asks "How old are you?" and `WelcomeBanner` greets the child (`src/components/AgePicker.tsx`, `WelcomeBanner.tsx`). There is no parent-facing first-run step, and the PIN starts as 1234 (`src/lib/storage/pin.ts:3`; CHILD_UX #3, APP_REVIEW "Still open" #1).

**Gap.** A parent's first impression is a child's picker and nothing about the grown-up side: no PIN setup, time limit, "what data we keep", or install hint. Professional kids apps put a one-time parent setup behind a gate before the child sees the home screen.

**Fix (P1, M).** A one-time "Grown-ups: set up in 30 seconds" screen on first launch (set PIN twice, optional daily limit, one line on privacy, install tip). Skippable, and the child path stays at most 2 taps from play (`requirement.md` rule). This also closes S1/S2 in `docs/APP_REVIEW.md`.

### 2.2 Visual consistency and motion polish

**Evidence.** Tokens exist (`globals.css:6-69`) but there are 853 hard-coded six-digit hex colours in 57 component/page files, and the repo has many one-off scenes. Many are legitimate artwork; the risk is in UI chrome (buttons, chips, banners).

**Gap.** No single place defines button/chip/sheet styles beyond `Button.tsx`/`Card.tsx`, so headers, bottom sheets and option chips drift between games (`docs/UX_AUDIT.md` already fixed several by hand).

**Fix (P2, M).** Grep UI chrome (not artwork) for hex values and move them to tokens. Add one `/dev/gallery` route (excluded from the module list) that renders `Button`, `Card`, `ActivityHeader`, option sheet and toasts in light and dark, as a manual visual-regression page. Keep the house motion rules from `docs/CHILD_UX_REVIEW.md` (squash/stretch, no fail states).

### 2.3 Loading, offline and error states

**Evidence.**
- No `error.tsx`, `global-error.tsx`, `not-found.tsx` or `loading.tsx` anywhere under `src/app`. `out/404.html` is Next's default text page.
- Next's own production checklist: "Add `app/global-error.tsx` to provide consistent, accessible fallback UI and recovery for uncaught errors" and "Add `app/global-not-found.tsx` to serve an accessible 404" (`node_modules/next/dist/docs/01-app/02-guides/production-checklist.md`, "UI and accessibility"). `error.js` does not wrap the root layout, so `global-error` is the only catch for layout failures (`.../03-file-conventions/error.md`).
- There are no React error boundaries in `src` (no `componentDidCatch`/`getDerivedStateFromError`). A throw in any of 76 games, including the WebGL ones, unmounts the whole tree. APP_REVIEW C1 and O6 note this; it is still open.
- `LoadingSpinner` (`src/components/LoadingSpinner.tsx`) is a plain spinner with an English `aria-label`. Dynamic-import loading states are spinners only.
- `src/app/offline/page.tsx` is text and an emoji, not spoken.

**Fix.**
- **P0, S:** `src/app/not-found.tsx` and `src/app/global-error.tsx` with a big home button, a friendly emoji, and one spoken line ("Oops, let's go home!"). Check the exported `out/404.html` after build.
- **P0, M:** one reusable `GameErrorBoundary` wrapping each game route (a "Try again" and a home button), so one broken game never blanks the app.
- **P1, S:** replace bare spinners with a themed skeleton (mascot bounce) and speak nothing; keep `role="status"`.
- **P2, S:** when offline, show a small, calm badge on cards that are not cached (the `/offline` page only appears after a failed navigation).
- Note: `experimental.useOffline` in the Next docs (`02-guides/offline-support.md`) is marked `version: experimental` and targets fetches and Server Actions; the app has neither, so it is not needed.

### 2.4 Accessibility (WCAG 2.2 AA)

Sources: WCAG 2.2 (https://www.w3.org/TR/WCAG22/) and the Understanding pages.

| Criterion (quoted) | Gap in this app | Fix |
|---|---|---|
| 2.5.7 Dragging Movements: "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging". | Shapes, sizes, balance scale, sorting puzzles, Magna Tiles, Block Tower rely on dragging. `docs/ROADMAP.md` lists "Tap-to-place alternative to dragging" as still open. | **P1, M.** Tap-to-pick then tap-to-place in the drag games, starting with Shapes, Sizes and Balance Scale (toddler). |
| 2.2.2 Pause, Stop, Hide: moving content has "a mechanism for the user to pause, stop, or hide it". | `animate-float` (`globals.css`) and `road-stripes` run forever; many scenes loop. The sound and music toggles exist, but there is no pause for motion. | **P2, S.** The parent reduced-motion override already stops CSS motion; add a one-tap "calm mode" in the home header that sets the same flag. |
| 1.4.3 Contrast: text "at least 4.5:1". 1.4.11: UI components "3:1 against adjacent colour". | Pastel tokens (`--color-toddler: #ff8fb1`, `--color-early: #5cc8ff`, `--color-kid-yellow: #ffd93d`) used behind white text would fail. `docs/CHILD_UX_REVIEW.md` found one such case (Train Track hint). 66 uses of `text-xs`/`text-sm` also need checking. | **P1, M.** Run a contrast script over token pairs used as text/background and over `ModuleCard` borders; fix failing pairs by darkening the text or using the `-dark` tokens. |
| 3.3.8 Accessible Authentication (Minimum): no "cognitive function test (such as remembering a password or solving a puzzle)" unless an alternative or assistance is offered. | The parent PIN pad and the "Ask a parent" sum are cognitive tests (`src/app/parent/unlock/page.tsx`, `PlayTimerGuard.tsx`). A parental gate is meant to be hard for children, so there is a deliberate trade-off. | **P2, S.** Document the decision. Offer a second route that is not a test of memory for the parent, such as a device-owner prompt where the platform provides one (not for a PWA), or a long-press gate (see 2.8). Treat as a known, justified exception. |
| 2.3.3 Animation from Interactions is **AAA**: "Motion animation triggered by interaction can be disabled" (https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html). | Already met in intent by the parent override. | None; note it in the parent area text. |
| Language of parts (3.1.2, AA; text not re-fetched here). | `<html lang="en">` is fixed (`layout.tsx:36`). Hindi/Arabic pages set only the speech language (`WorldLetters.tsx:74`, `AudioManager.ts:340`). | **P2, S.** Wrap Hindi/Arabic text in `lang`/`dir` attributes. |

Other gaps:
- **Canvas and three.js games have no accessible name.** 101 files use `aria-label`, but `ToyGame`, `SportsGame`, `ApexHighwayGame` render WebGL canvases. **P1, S**: `role="img"` plus a short `aria-label` and a text instruction on every canvas, and a visible "how to play" line.
- **Live regions.** Only 37 files use `aria-live`/`role="status"`/`role="alert"`. Badge toasts and star celebrations should announce. **P2, S**: add `aria-live="polite"` to `BadgeToast` and `RewardCelebration`.
- **Audio.** The voice and effects mute are separate now (APP_REVIEW "Fixed"). Still open: a visible "no voice available" cue (APP_REVIEW A4) and speech stop on route change (A1). WCAG has no AA rule for TTS, but Android's guidance asks for "controls that allow users to pause or stop the media, change the volume" (https://developer.android.com/guide/topics/ui/accessibility/principles). **P1, S**: pause speech/music when the app is hidden and when navigating.
- **Colour-only cues.** Android guidance: "use cues other than color... shapes or sizes, text or visual patterns" (same URL). Bead Builder does this; the puzzles do not (APP_REVIEW P4). **P1, M.**
- **Apple HIG 44pt and Material 48dp targets (not verified).** Both are far below the app's 80px target on tablet, but 56px on phones (`UX_AUDIT.md`) is still above them.
- **Lint.** Next's checklist points at `eslint-plugin-jsx-a11y` (`production-checklist.md`, "ESLint"). Confirm it runs in `eslint.config.mjs` (**P2, S**). Lint is currently noisy because `.open-next/` is not ignored (APP_REVIEW).

### 2.5 Performance (Core Web Vitals)

**Targets.** Good LCP is 2.5 s or less, INP 200 ms or less, CLS 0.1 or less, judged at the 75th percentile (https://web.dev/articles/vitals).

**Evidence.**
- `out/` is 53 MB, of which `public/voice` is 43 MB (`du`). `out/_next/static` is 5.6 MB across 145 chunks. The service worker precaches about 7.4 MB on first visit (`scripts/stamp-sw.mjs`; APP_REVIEW O4). Voice clips are cached as they play (`public/sw.js`).
- 40 files use `dynamic()` for heavy games (three.js, world map). Good.
- Next ships `useReportWebVitals` for sending vitals to analytics (`01-app/03-api-reference/04-functions/use-report-web-vitals.md`). The app has no measurement at all, so nobody knows its field INP/LCP on low-end tablets.
- Font: Baloo 2 with `display: swap` via `next/font` (`layout.tsx:14`), self-hosted, no extra network request (Next docs, "Font Module" in the production checklist).

**Fix.**
- **P1, S:** add Lighthouse CI (mobile profile) to `.github/workflows/ci.yml` against `out/` for `/`, one toddler game, one 3D game. Fail on a regression, not on an absolute score. The Next checklist recommends Lighthouse "in incognito" and notes it "is a simulated test and should be paired with ... field data".
- **P1, M:** field data without third parties. Use `useReportWebVitals` to keep the last N values in IndexedDB and show them in the parent dashboard's hidden "About" panel, so a tester can read real-device INP. Do not send them anywhere (see 2.8).
- **P2, M:** staged precache (shell first, heavy chunks on idle) per APP_REVIEW O4; add a `Save-Data`/connection check before the large background download.
- **P2, S:** set explicit `width`/`height` on art `<Image>` (already passed in `ItemArt.tsx`) and reserve card heights on home to keep CLS near zero; verify in Lighthouse.
- Cloudflare: static assets are served with `Cache-Control: public, max-age=0, must-revalidate` and an ETag by default (https://developers.cloudflare.com/workers/static-assets/headers/). `/art/*` and `/sounds/*` have no long cache rule in `public/_headers`; hashed `_next/static` and `/voice/*` do. **P2, S:** add immutable caching for `/art/*` only if filenames become hashed, otherwise keep revalidation.

### 2.6 PWA quality and installability

**Evidence.**
- `manifest.ts` has no `description`, `screenshots`, `categories`, `shortcuts` or `lang`. web.dev: "highly recommended to provide screenshots and a description" for the richer install UI (https://web.dev/articles/install-criteria). MDN lists `screenshots` (with `form_factor` and `label`), `shortcuts`, `categories` and `icons[].purpose` (`monochrome`) as manifest members with Chromium-only support for several (https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest; that page lists members, my notes on support come from its reference links, treat as **not fully verified**).
- No install prompt or iOS "Add to Home Screen" hint anywhere (`beforeinstallprompt` is not used). Next's PWA guide includes an `InstallPrompt` component that shows iOS instructions and hides itself when already installed (`01-app/02-guides/progressive-web-apps.md`, from "Finally, let's create a component to show a message for iOS devices").
- Installed apps also matter for data: Safari evicts script-written storage after 7 days without use unless installed (APP_REVIEW S1), so installation is a data-safety feature, not just polish.
- Update flow reloads mid-play (O1). web.dev: `skipWaiting()` "means that your new service worker is likely controlling pages that were loaded with an older version" and it should not be used if that could break things (https://web.dev/articles/service-worker-lifecycle).
- Icons are generated by `ImageResponse` routes without a file extension (`src/app/icon-512/route.tsx`); `_headers` sets `Content-Type: image/png`. Fine, but there is no monochrome icon and no splash colour check (`background_color: #fffaf0` vs dark theme).

**Fix.**
- **P0, S:** add `description`, `categories: ["education", "kids"]`, `lang: "en"`, and `screenshots` (two narrow 1080x1920 and two wide 1920x1080 captures, with `label`s) to `manifest.ts`.
- **P1, M:** a parent-only "Install this app" card in the parent area using `beforeinstallprompt` on Chromium and the Next guide's iOS steps on Safari. Do not show it to the child.
- **P1, M:** defer the reload to the home screen (O1) and keep the old cache until the new one is complete (O2).
- **P2, S:** `shortcuts` for the home screen's top 3 games, and a monochrome icon.

### 2.7 Metadata, SEO and social cards

**Evidence.** `layout.tsx` exports only `title`, `description` and `appleWebApp` (`layout.tsx:16-20`). There is no `metadataBase`, `openGraph`, `twitter`, `robots`, `sitemap`, or `opengraph-image` anywhere in `src/app`. Next's checklist lists the Metadata API, OG images, sitemaps and robots as pre-production items (`production-checklist.md`, "Metadata and SEO"), and `opengraph-image`, `robots` and `sitemap` file conventions exist in `01-app/03-api-reference/03-file-conventions/01-metadata/`.

Individual game pages have the same title as the app. A shared link (WhatsApp is how parents share) shows a bare URL.

**Fix.**
- **P0, S:** set `metadataBase`, `openGraph` (title, description, 1200x630 image) and `twitter: { card: "summary_large_image" }` in `layout.tsx`; add `src/app/opengraph-image.tsx` (reuse `BrandMark`), marked `force-static` like the other metadata routes (`requirement.md` section 1).
- **P1, M:** per-game `generateMetadata` (title "Animals - Kids Learning Hub", one-line description), derived from `src/data/modules.ts`, which is the single source of truth. Page files are client components in many cases, so use a server `layout.tsx` per route group or a generated wrapper.
- **P1, S:** `robots.ts` and `sitemap.ts` built from `MODULES`. The parent area (`/parent`, `/parent/unlock`) should be `noindex`.
- Whether kids' game pages should be indexed at all is a product choice; the baseline is that the home page and a privacy page are.

### 2.8 Parental gate and child-privacy compliance

**Evidence and standards.**
- Apple 1.3: Kids apps "must not include links out of the app, purchasing opportunities, or other distractions to kids unless reserved for a designated area behind a parental gate" (https://developer.apple.com/app-store/review/guidelines/). The only external link is the Twemoji credit in the parent area (CHILD_UX "What already works well"), which is behind the PIN, but the PIN defaults to 1234 and shows a lock on the child's home screen (APP_REVIEW "Still open" #1).
- Apple 5.1.1(i): "All apps must include a link to their privacy policy ... within the app in an easily accessible manner", and it must "identify what data, if any, the app/service collects, how it collects that data, and all uses of that data" and cover retention and deletion (same URL).
- Google Play Families: a privacy policy "that accurately reflects data collection and handling practices", accurate Target Audience, Data safety and IARC answers, and compliance with COPPA and GDPR (https://support.google.com/googleplay/android-developer/answer/9893335).
- FTC COPPA FAQ: the Rule covers services "directed to children under 13" that collect personal information; personal information includes "a persistent identifier that can be used to recognize a user over time and across different websites or online services"; and a persistent identifier used "for the sole purpose of providing support for the internal operations" is excepted (https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions, FAQ A.2, A.3, I.2). The 2025 rule amendments and the ICO Children's code standards (best interests, DPIA, transparency, default settings, data minimisation, parental controls, nudge techniques) are **not verified** here (fetches failed); confirm both before launch.
- **There is no privacy policy anywhere in the app.** `grep -ri privacy src` finds nothing.
- `wrangler.jsonc` sets `"observability": { "enabled": true }`. That records request logs for the Worker; I did not verify what Cloudflare logs for static-asset requests, so the privacy statement should be written after checking it (https://developers.cloudflare.com/workers/observability/). **Not verified.**
- Two-device play sends game moves through the family's own relay (CHILD_UX "Privacy"); room codes and no personal details. Review R1/R2 in `docs/APP_REVIEW.md` before describing it as safe in a policy.
- The app stores everything on the device (Dexie, localStorage) and uses no network on the child path, which is the strongest position under both policies.

**Fix.**
- **P0, M:** write a plain-language privacy policy page (`/privacy`, static, linked from the parent area and from the home footer behind the gate). Cover: what is stored on the device, no ads/trackers/accounts, the Cloudflare hosting logs (after checking), the optional two-device relay, how to delete everything (a "Delete all data" button in the parent area, which also covers deletion rights), and a contact address.
- **P0, S:** make the PIN gate real: no default 1234 for the first parent step (2.1), confirm new PIN twice, and persist lockout (S2, S3).
- **P1, S:** replace the PIN-only gate for outbound links with a "hold for 3 seconds then answer a sum" gate; Apple expects a gate in front of any link out. Keep the PIN for the dashboard.
- **P1, S:** decide and document the audience as "ages 2-8, child-directed" for COPPA; do not add analytics SDKs (Apple 5.1.4, Play Families).
- **P1, M:** add a "Delete all data" and "Export progress" in the parent dashboard.
- **P2, M:** write a DPIA-style one-pager (data map, risks, defaults) even though the UK code's text was not checked.

### 2.9 App-store readiness

- **Repackaged website risk.** Apple 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website", and 4.2.2 rejects "web clippings ... or a collection of links" (https://developer.apple.com/app-store/review/guidelines/). Play: "must not merely provide a webview of a website" (https://support.google.com/googleplay/android-developer/answer/9893335). This app is substantial and offline-first, which helps; a wrapper still needs native value (offline bundle, haptics, local notifications for the play limit, no network on the child path).
- **App completeness.** Apple 2.1: "placeholder text, empty websites ... should be scrubbed" and incomplete or crashing builds are rejected. `README.md` is still the create-next-app boilerplate, and the default 404 is unbranded.
- **Metadata assets** (icon set, screenshots per device size, age rating answers, support URL) do not exist in the repo.
- **Cloudflare deploy** is the web channel. An app-store build would need a wrapper (for example Capacitor) bundling `out/`. I did not research wrapper specifics; **not verified**. If both channels are wanted, the wrapper must load the bundled files so the relay and update logic work offline.

**Fix.**
- **P1, S:** replace `README.md` with a real one (what it is, run, test, deploy, voice clips, docs index).
- **P2, L:** decide the channel. If web-only, stop here. If stores: pick a wrapper, build a store checklist (icons, screenshots, age rating, privacy policy URL, support URL, Data safety), run a real-device pass first.

### 2.10 QA and testing

**Evidence.** 69 test files exist but they are logic and data tests (`*.test.ts`); there is no browser test, no a11y check, no visual regression, no Lighthouse, no offline test in CI (`.github/workflows/ci.yml`). APP_REVIEW confirms offline, devices and children were not tested, and the 12th "Still open" item is a real-device pass.

**Fix.**
- **P0, S:** add `.open-next/**` to ESLint ignores and `.gitignore` so lint passes (APP_REVIEW), then keep CI green.
- **P1, M:** a Playwright smoke suite run against `npx serve out`: open every route in `modules.ts`, fail on console errors, run `axe-core` on home, parent unlock and three games, and one offline test (load, go offline, reload, navigate). Add a `dev` page crawl as the existing review did by hand.
- **P1, M:** real-device matrix, 2 hours each: iPhone (Safari and installed, landscape), an older iPad, a low-end Android tablet. Script: install, play 5 games, kill the app mid-game, update, offline, parent setup. Record INP/FPS.
- **P2, L:** playtest with children (3, 5, 7) with a one-page protocol: time to first tap, can they leave a game, do they find the parent area (should be no).
- **P2, S:** add a release checklist file to `docs/` and a version/build id visible in the parent area (the stamp from `scripts/stamp-sw.mjs` is a ready value).

### 2.11 Security headers (cross-cutting)

Next's own checklist recommends a Content Security Policy (`production-checklist.md`, "Security"; `02-guides/content-security-policy.md`). Static export cannot use Next `headers()` ("Headers" is in the unsupported list, `02-guides/static-exports.md`), so headers must go in `public/_headers`, which currently has caching and content-type rules only. Cloudflare allows up to 100 rules and 2,000 characters per line; the file uses 8 rules (https://developers.cloudflare.com/workers/static-assets/headers/).

**Fix (P1, M).** Add `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (disable camera, microphone, geolocation, payment), `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`) and a CSP under `/*`. The theme init script is inline (`ThemeProvider` `THEME_INIT_SCRIPT`) and Next injects inline scripts, so a nonce-free CSP needs `script-src 'sha256-...'` hashes generated at build, or `'unsafe-inline'` as a first step. Allow `connect-src` only for the relay origin. Test in the browser before shipping; a wrong CSP breaks games silently. Also: this cuts accidental permission prompts for the child.

## 3. Prioritised checklist

### P0 - before any wider release (about 2 days)

| # | Item | Where | Effort |
|---|---|---|---|
| 1 | `not-found.tsx` and `global-error.tsx` with big home button and spoken line | `src/app/` | S |
| 2 | Per-game error boundary with "Try again" and home | new `GameErrorBoundary`, game layouts | M |
| 3 | Privacy policy page, linked in-app (parent area and footer), plus "Delete all data" | `src/app/privacy`, `src/app/parent/page.tsx` | M |
| 4 | Real parent gate: no default PIN, confirm PIN twice, persistent lockout (S1-S3) | `pin.ts`, `parent/*`, `PlayTimerGuard.tsx` | M |
| 5 | Open Graph and Twitter cards, `metadataBase`, `opengraph-image` | `layout.tsx`, `src/app/opengraph-image.tsx` | S |
| 6 | Manifest `description`, `categories`, `lang`, `screenshots` | `manifest.ts` | S |
| 7 | `.open-next/**` in ESLint and git ignores; real `README.md` | `eslint.config.mjs`, `.gitignore`, `README.md` | S |

### P1 - next (about 1.5 weeks)

| # | Item | Where | Effort |
|---|---|---|---|
| 8 | Parent first-run setup (PIN, limit, privacy line, install tip) | new `src/components/ParentSetup.tsx` | M |
| 9 | Defer service-worker reload to the home screen; keep old cache until new install is complete (O1, O2) | `ServiceWorkerRegistration.tsx`, `public/sw.js` | M |
| 10 | Security headers and CSP in `_headers` | `public/_headers` | M |
| 11 | Parent-only install card (Chromium prompt, iOS steps) | parent area | M |
| 12 | Tap-to-place alternative to dragging in toddler games (WCAG 2.5.7) | shapes, sizes, balance scale | M |
| 13 | Contrast audit of token pairs (WCAG 1.4.3, 1.4.11) and fix | `globals.css`, `ModuleCard.tsx` | M |
| 14 | Canvas games: `role="img"`, `aria-label`, visible instruction | `ToyGame`, `SportsGame`, `ApexHighwayGame` | S |
| 15 | Pause speech and music when hidden and on navigation (A1, A2) | `AudioManager.ts` | S |
| 16 | Per-game titles and descriptions, `robots.ts`, `sitemap.ts`, `noindex` for `/parent` | `src/app` | M |
| 17 | Playwright smoke + axe + offline test in CI; Lighthouse CI | `.github/workflows/ci.yml` | M |
| 18 | Real-device pass (iPhone, older iPad, low-end Android tablet) | manual | M |
| 19 | Outbound-link gate (hold + sum) and Twemoji link behind it | parent area | S |
| 20 | Landscape layout and holder sizing for the puzzles (P1, P2) | `puzzles/*` | M |

### P2 - polish (about 1-2 weeks)

| # | Item | Effort |
|---|---|---|
| 21 | Manifest `shortcuts`, monochrome icon, dark splash colour | S |
| 22 | Visual gallery route and token clean-up of UI chrome | M |
| 23 | Local-only vitals readout in the parent "About" panel (`useReportWebVitals`) | M |
| 24 | Staged precache and stated download size (O4) | M |
| 25 | `lang`/`dir` on Hindi and Arabic text; `aria-live` on toasts | S |
| 26 | One-tap calm mode in the home header (WCAG 2.2.2) | S |
| 27 | Skeleton loading states, "not saved for offline" badge | S |
| 28 | Playtest with children and a short protocol | L |
| 29 | Store-channel decision, wrapper and store assets (only if stores are wanted) | L |
| 30 | Short DPIA-style data map; re-check COPPA 2025 amendments and ICO Children's code against primary text | M |

## 4. Open questions for the owner

- Are app stores a goal, or is the Cloudflare-hosted PWA the only channel? Most of 2.9 depends on it.
- Should kids' game pages be indexable by search engines, or only the home and privacy pages?
- Who is the contact on the privacy policy, and which region's law (US COPPA, UK code, EU) applies to the intended audience?
- Is the relay (two-device play) in scope for launch? It carries most of the privacy risk and needs R1/R2 fixed first.

## Sources used

- Next.js docs, local: `node_modules/next/dist/docs/01-app/02-guides/production-checklist.md`, `progressive-web-apps.md`, `static-exports.md`, `content-security-policy.md`, `offline-support.md`; `03-api-reference/03-file-conventions/error.md`, `not-found.md`, `01-metadata/*`; `04-functions/use-report-web-vitals.md`.
- W3C: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- web.dev: https://web.dev/articles/vitals, https://web.dev/articles/install-criteria, https://web.dev/articles/service-worker-lifecycle
- MDN: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion, https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
- Apple: https://developer.apple.com/app-store/review/guidelines/
- Google Play: https://support.google.com/googleplay/android-developer/answer/9893335; Android: https://developer.android.com/guide/topics/ui/accessibility/principles
- FTC: https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
- Cloudflare: https://developers.cloudflare.com/workers/static-assets/ and https://developers.cloudflare.com/workers/static-assets/headers/
