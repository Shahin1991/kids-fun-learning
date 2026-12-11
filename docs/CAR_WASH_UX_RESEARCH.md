# Car Wash for toddlers: how to improve the experience (December 2026)

Research only; no source was changed. Audience: about 2-4 year olds on a touch screen. Every sourced claim carries a URL. **Sourced fact** means I read it on the page named. **Design judgement** is mine and is labelled. "Not verified" marks anything I could not confirm at a primary page. This note does not repeat `docs/CAR_WASH_AND_POLLY_RESEARCH.md` (more motion, Polly clips, more vehicles), `docs/CHILD_UX_REVIEW.md` (finding #4, hold-to-exit for toddler games) or `docs/CLICK_SOUND_RESEARCH.md` (tap sound), except where it builds on them.

## Short answer

- The wash is already warm and forgiving: no fail state, a face that follows the finger, a progress ring, an idle prompt and a self-finishing shine step. The remaining gaps are mostly about **robustness to how 2-year-olds really touch a screen** (several fingers, palms, lifting and re-pressing), **finishing the last few percent of mud**, **the accidental exit**, and **what happens after the third or fourth car**.
- The biggest single risk is multi-touch. The rub handler keeps one shared "rubbing" flag and one "last point", so a second finger or a resting palm can draw a long false line between two fingers or stop the rub when it lifts (section 3.1).
- The home button is a plain link, so a toddler can leave mid-wash by accident. This is already known (CHILD_UX_REVIEW finding #4); Car Wash should adopt the existing `HoldToExitButton`.
- Evidence on toddler-specific numbers (exact miss rates, exact success rates) sits behind paywalled or blocked PDFs I could not read. I give direction from the abstracts and flag the numbers as unverified.

## 1. What the code does today (read this session)

Files: `src/components/car-wash/CarWash.tsx`, `src/lib/car-wash/wash.ts`, `src/app/toddler/car-wash/page.tsx` (a thin wrapper: `ActivityHeader` plus `CarWash`).

- **Flow.** Phases `arrive, scrub, rinse, shine, leave` (CarWash.tsx:22). The car drives in (1.0 s), then after 1.6 s the phase becomes `scrub` and the line "Oh no, a muddy car! Scrub scrub! Rub the mud off with the sponge." is spoken (:434-438).
- **Gesture.** One pointer surface: the whole car box, `touch-none` (:663). `onPointerDown` captures the pointer and sets a shared `rubbing` ref; `onPointerMove` wipes a 60-unit (scrub) or 72-unit (rinse) stroke on a canvas layer out of a 400-unit-wide car (:468-472, :497); `onPointerUp` clears `rubbing` (:676-680). There is no `isPrimary` or `pointerType` check and no per-pointer state.
- **Progress.** Cleanliness is measured on an 80 x 48 downsample (`LOW_W`, `LOW_H`), counting cells with alpha >= 64 (wash.ts:60-72), every 8th move and on pointer up (:507, :679). A step is done at 86 % (`STEP_DONE`, wash.ts:81).
- **Idle help.** If nobody rubs for 9 s during scrub or rinse, the tool hops and the same step line is spoken again (:290-300). No idle help in `arrive`, `shine` or after `cheer`.
- **Shine.** Six sparkle buttons, 64 px each (`h-16 w-16`, :748), tapped on pointer-down (:750). It ends when all six are tapped or after 14 s (`SHINE_MAX_MS`, :20, :529). Then the car cheers and a "Beep beep!" button appears (`min-h-touch`, 5 rem = 80 px, globals.css:70); the car leaves by itself after 5 s (:560).
- **Rounds.** Cars cycle through 8 vehicles forever; a star is awarded every 2nd car (`STAR_EVERY = 2`, :11, :549). There is no end-of-session screen. The global `PlayTimerGuard` exists as a component; I did not check how it behaves in Car Wash (not verified).
- **Exit.** `ActivityHeader` renders `HomeButton`, an 80 px (sm) or 56 px (base) `Link` to `/` (HomeButton.tsx). `HoldToExitButton` exists but only Balloon Pop uses it (grep).
- **Motion and sound.** `useAppReducedMotion` gates most animation; sound goes through `audioManager` (scrub squeak, hiss, notes, bells, speech, optional `navigator.vibrate`, AudioManager.ts:121-123).

## 2. Sourced research

### 2.1 Which gestures can 2-4 year olds do?

- **Sourced fact.** Aziz, Batmaz, Stone and Chung tested seven gestures with 37 UK children aged 2 to 4 on an iPad across four apps (repeated experiment, 2014). Tap and drag were handled reasonably well by 2-year-olds; free rotate, drag-and-drop, pinch and spread were harder; three-year-olds struggled mainly with spread; four-year-olds could use all seven. Source: search summary of the Loughborough record <https://repository.lboro.ac.uk/articles/journal_contribution/Selection_of_touch_gestures_for_children_s_applications_repeated_experiment_to_increase_reliability/9402956>. I could not open the full paper (dspace.lboro.ac.uk and core.ac.uk returned 403), so per-gesture percentages are **not verified**.
- **Sourced fact.** Nacher, Jaen, Navarro, Catalan and Gonzalez, "Multi-touch gestures for pre-kindergarten children", Int. J. Human-Computer Studies 73:37-51 (2015), studied 2-3 year olds beyond tap and drag. Highlights: pre-kindergarteners can perform relatively complex gestures; "cognitive and precision issues" need handling in design; age and gender differences in success rates were not significant. Source: <https://riunet.upv.es/handle/10251/64752> (abstract and highlights only; the author PDF at <https://riunet.upv.es/bitstream/10251/64752/3/VersionAutor.pdf> came back as unreadable binary, so success rates are **not verified**). The same group reports that with assisted strategies, double tap and long press reach high success (via the Springer chapter <https://rd.springer.com/chapter/10.1007/978-3-319-22668-2_42>, abstract only).
- **Sourced fact.** Apple: "use the simplest gesture possible — avoid custom multifinger and multihand gestures" and "Offer alternatives to gestures." <https://developer.apple.com/design/human-interface-guidelines/accessibility> (Mobility section).
- **Design judgement.** Rubbing is a drag, which sits inside what 2-year-olds do reasonably well, so the core gesture is right. The risk is not the gesture but what the screen does when a toddler uses it clumsily (more than one finger, a fist, lifting and re-pressing). The sparkle step is a tap, the easiest gesture, which is a good fit.

### 2.2 Target size and spacing

- **Sourced fact.** WCAG 2.2 SC 2.5.8 (AA): targets at least 24 x 24 CSS px, with spacing, equivalent-control, inline, user-agent and essential exceptions. 2.5.5 (Enhanced) uses 44 x 44 CSS px, a figure the WCAG group says comes from touch-focused research. <https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html>
- **Sourced fact.** Apple: "a button needs a hit region of at least 44x44 pt" <https://developer.apple.com/design/human-interface-guidelines/buttons>. Control-size table for iOS/iPadOS: default 44 x 44 pt, minimum 28 x 28 pt; about 12 pt of padding around bezelled controls and about 24 pt around controls without a bezel. <https://developer.apple.com/design/human-interface-guidelines/accessibility>
- **Sourced fact.** Anthony and colleagues found that miss rate depends on age and target size; a replication (Woodward et al., CHI 2016) tested 0.125", 0.25", 0.375" and 0.5" targets (p < .0001 for size). Source: search snippet of <https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016-presentation-slides.pdf>. The paper itself returned HTTP 500, so the miss rates and any recommended size for 2-4 year olds are **not verified**.
- **Not verified.** Material Design's 48 dp touch target: the m3.material.io page returned only its title. Do not rely on a Material number from this note.
- **Design judgement.** Adult minimums (44 pt) are floors for adults; toddlers are less precise, so bigger and well-spaced is safer. The current sizes (sparkles 64 px, horn 80 px, step badges 80 px, home 56-80 px) clear every adult floor. The whole car body as a rub surface is a very large target, which is good.

### 2.3 Feedback timing and cause-and-effect

- **Sourced fact.** Apple: "Always include a press state for a custom button. Without a press state, a button can feel unresponsive." <https://developer.apple.com/design/human-interface-guidelines/buttons>. Also: "Augment audio cues with visual cues" and "Use haptics in addition to audio cues." <https://developer.apple.com/design/human-interface-guidelines/accessibility>
- **Sourced fact.** Anthony, Brown, Nias and Tate (2015) found children and adults benefit from visual feedback during gesture interaction and recommend providing it, especially for children. <https://init.cise.ufl.edu/children-and-adults-benefit-from-visual-feedback-during-gesture-interaction-on-mobile-touchscreen-devices/> (abstract via search; full text not read).
- **Sourced fact.** Pointer capture routes all later events to the capturing element until `pointerup` or `pointercancel`; `pointerleave` and related events do not fire while capture is set. <https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events>
- **Design judgement.** Car Wash already answers the finger within a frame: the stroke wipes, bubbles swell, the sponge follows, the eyes follow, a squeak plays per 60 units of travel. That is strong cause and effect. Latency of sound is covered in `docs/CLICK_SOUND_RESEARCH.md`.

### 2.4 Accidental touches, multi-touch and palm rejection

- **Sourced fact.** A browser fires `pointercancel` when it decides the pointer cannot keep producing events (for example it turns the touch into a pan or zoom); `touch-action: none` disables native pan and zoom on a region. For touch, a pointer is primary only if no other touches were active when it landed; an app can ignore non-primary pointers. <https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events>
- **Sourced fact.** WCAG 2.2 SC 2.5.2 Pointer Cancellation (Level A): completing on the up-event with a way to cancel, or no action on down-event, helps people who "inadvertently trigger touch or mouse events". <https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html>
- **Not verified.** I found no primary source on web "palm rejection" specifically. Operating systems do their own palm rejection before the page sees events; whether a given tablet does it well for a small hand is unmeasured here.
- **Design judgement.** A toddler's palm or second hand regularly lands on the screen. Respond only to the first pointer that started inside the car and ignore the rest, and treat a very large contact as non-rub. Cancelling the rub on `pointercancel` is already done (:681). Decisions that act on pointer-down (sparkles, :750) are the right call for toddlers even though SC 2.5.2 prefers up-event: a 2-year-old needs instant reward and the tap has no destructive result, so the "essential or harmless" trade is reasonable. This is judgement, not a WCAG pass.

### 2.5 Pacing, attention span, repetition, no-fail design

- **Sourced fact (indirect).** Apple's cognitive guidance: keep actions simple, "minimize use of time-boxed interface elements", break multistep workflows into a single interaction per screen, and consider reducing the criteria for success. <https://developer.apple.com/design/human-interface-guidelines/accessibility> (Cognitive).
- **Sourced fact (company position).** Toca Boca describes making "digital toys rather than games", without a right and wrong way to play, and without verbal explanations or heavy tutorials: Kill Screen interview <https://www.killscreen.com/what-designers-can-learn-about-play-children/>; Toca Boca's own magazine on open-ended play <https://tocaboca.com/magazine/open-ended-play/> (a company publication, so a position, not research).
- **Not verified.** I could not find published design principles from Sesame Workshop, PBS Kids or "Fox & Friends" (a source I could not identify) with concrete toddler pacing numbers; the PBS Ready To Learn search returned efficacy studies only (<https://wested.org/project/ready-to-learn-evaluations/>). There is no sourced figure here for a toddler's attention span; treat all durations below as design judgement to be set by playtest.
- **Design judgement.** One car takes roughly 30-90 seconds of active rubbing, which is about right for one satisfying "round". The three steps are a single interaction each, which fits the Apple cognitive guidance. Repeating cars is good (toddlers like repetition), but a sameness risk exists: same spoken line every 9 s, same car loop.

### 2.6 Screen time

- **Sourced fact.** WHO (2019, under-5s): no sedentary screen time for 1-year-olds; no more than 1 hour for 2-year-olds, "less is better"; 3-4 year olds no more than 1 hour. <https://www.who.int/publications/i/item/9789241550536> (page text had no figures; the figures come from the WHO search summary and the PDF at <https://iris.who.int/server/api/core/bitstreams/60a1cbaa-2bef-4251-9557-e52ce22112b3/content>, which I did not open; wording **not verified at the PDF**).
- **Sourced fact (via secondary coverage).** AAP "Media and Young Minds" (2016): under 18 months avoid screens except video chat; 18-24 months high-quality content, watched with the child; 2-5 years up to 1 hour a day of high-quality programming with a parent. I could not open the AAP statement (HTTP 403 at publications.aap.org); reported by Harvard Health <https://www.health.harvard.edu/blog/new-expert-recommendations-on-media-use-and-children-2016102510564> and PBS <https://www.pbs.org/parents/thrive/what-parents-should-know-about-the-new-media-guidelines-for-kids>. Treat as **not verified at the AAP page**.
- **Design judgement.** The app already has a play-timer component. For Car Wash, a natural stopping point after every few cars (a "car wash is closed, see you next time" scene) fits the guidance better than an endless car loop.

### 2.7 Audio and voice cues for pre-readers

- **Sourced fact.** Apple: do not convey crucial information through audio alone; pair with visual cues and haptics. <https://developer.apple.com/design/human-interface-guidelines/accessibility> (Hearing). Apple also advises not autoplaying audio without controls (Cognitive); this app has a sound toggle in the header.
- **Sourced fact.** `navigator.vibrate()` "does nothing if vibration support isn't available"; MDN marks the API as not Baseline. <https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API>. iOS Safari support is **not verified** on that page (the app's own comment says it is not supported, AudioManager.ts:121).
- **Design judgement.** Pre-readers get instructions only from the spoken line and the moving tool. Showing the instruction as a picture (sponge hops, a finger-trail hint) matters more than text. Never rely on the voice alone, and never skip the instruction if speech is muted.

### 2.8 Reduced motion

- **Sourced fact.** WCAG 2.3.3 (AAA): interaction-triggered motion must be able to be turned off unless essential. <https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html>. MDN: `prefers-reduced-motion` signals a preference to remove, reduce or replace motion; scaling or panning large objects can trigger vestibular disorders. <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion>
- **Sourced fact.** Apple suggests, under Reduce Motion, tightening springs, replacing x/y/z transitions with fades, and reducing zooming, scaling and peripheral motion. <https://developer.apple.com/design/human-interface-guidelines/accessibility> (Cognitive).
- **Design judgement.** Car Wash already honours `useAppReducedMotion` in most places. Gaps are small (section 3.8).

### 2.9 Privacy (COPPA / GDPR-K)

Not relevant to this change: the app works offline and sends no data (CHILD_UX_REVIEW "Privacy"). Nothing here needs a legal source. Not researched further.

## 3. Findings against this implementation

Each item is design judgement built on the sourced facts above and the code as read.

### 3.1 Multi-touch and palms can corrupt the rub (High)
`rubbing` and `lastPt` are single refs shared by all pointers (CarWash.tsx:270-273, :668-680). With two fingers: finger B's first move draws a stroke from finger A's last point to B's position (a long false wipe), and either finger lifting sets `rubbing = false` so the other stops working. A resting palm adds the same. Fix: remember the first `pointerId`, ignore other pointers in move/up, and key `lastPt` to it (MDN: `isPrimary`, `pointerId`).

### 3.2 The last bits of mud are hard to find (High)
Done is 86 % cleared on a coarse grid (wash.ts:81), and nothing shows where mud remains. A toddler can scrub the visible big splats and then sit at 80 % with a few brown dots that the idle prompt does not point to. Cheap options: lower `STEP_DONE`, auto-sweep the remainder once past about 70 %, or let remaining splats wobble.

### 3.3 Accidental exit (High)
Home is a plain `Link` (HomeButton.tsx), 56-80 px in the top-left corner where toddlers' hands rest. Use the existing `HoldToExitButton` here, per CHILD_UX_REVIEW finding #4 (it is currently used only by Balloon Pop).

### 3.4 Idle guidance is one line, one place, only two steps (Medium)
The 9 s nudge repeats the same sentence (:297) and does not exist in `arrive` (1.6 s of dead air), in `shine` (nothing guides the child except the 14 s auto-finish) or after `cheer` (the horn button just sits there for 5 s). Add a wordless demonstration (a ghost finger trail over the car) at about 5 s, escalate to speech at about 9 s with varied wording, and give `shine` its own prompt.

### 3.5 Scrub strokes ignore pointer movement threshold for sound but not for progress (Low)
`progress()` runs only every 8 moves or on pointer up (:507, :679). A toddler who presses and holds with tiny jitter may not see the ring move. Not harmful, but the ring can feel stuck. Consider measuring on a timer (about every 300 ms) while rubbing.

### 3.6 Shine auto-ends at 14 s, leave at 5 s (Medium)
Automatic timers are friendly (no one is stuck) but Apple cautions about time-boxed interface elements (Cognitive). The 5 s auto-leave can drive the car away while a child is still reaching for the horn. Suggest 8-10 s for the leave, and let the horn tap extend or trigger it.

### 3.7 Endless loop (Medium)
`count` increments forever (:557). There is no natural end. Add a pause point every 3-4 cars, such as a closed sign with a wave, and let `PlayTimerGuard` take over (check how it behaves here; not verified).

### 3.8 Reduced-motion gaps (Low)
With reduced motion the bay curtain strips and bubbles stop (:643, :648) but the sparkle `rotate: 90` completion and the car-face spring in `CarFace` (:145-147 uses `initial={reduced ? false : ...}` but still animates `scale`) remain small motion; low risk. The glint and rainbow are gated. The "squash" on tiers is gated.

### 3.9 Sparkle taps are small relative to a toddler's finger (Medium)
Sparkles are 64 px at 0.5 inch-ish on a phone, fine on a tablet, but tight on a phone in portrait where the car box is narrow. Combined with a 3 x 2 grid and jitter, targets can sit near each other. Enlarging the hit area (invisible padding) without enlarging the art follows Apple's "hit region" language.

### 3.10 What is already good (keep)
No fail state; wrong or hesitant play is never punished. Eyes follow the finger. Tool follows the finger. Sound follows travel distance, not a timer. Progress is a ring, not a number. The shine step is a tap and cannot get stuck. The horn gives the child a "I decide when it leaves" moment.

## 4. Recommendations

Priority: **P0** fix first, **P1** next, **P2** nice. Effort: **S** under half a day, **M** a day or two, **L** longer.

| # | Priority | Effort | Recommendation | Why |
|---|---|---|---|---|
| 1 | P0 | S | Track the first `pointerId` only; ignore other pointers in `onPointerMove`/`onPointerUp`; reset `lastPt` per pointer | 3.1; MDN `isPrimary` |
| 2 | P0 | S | Swap `HomeButton` for `HoldToExitButton` in the Car Wash header (or for all toddler games) | 3.3; CHILD_UX_REVIEW #4 |
| 3 | P0 | S | Help finish a step: lower `STEP_DONE` to about 0.75 or auto-sweep leftover mud once past about 0.7 | 3.2 |
| 4 | P1 | M | Wordless idle hint: a ghost-finger trail over the car at about 5 s, then speech at about 9 s with 2-3 varied lines; add the same to `shine` and the horn | 3.4; Apple: pair audio with visual cues |
| 5 | P1 | S | Make the leave timer 8-10 s and let the horn trigger it early; keep the car from leaving mid-reach | 3.6 |
| 6 | P1 | M | Add a gentle stopping point every 3-4 cars (closed sign, wave), tied to `PlayTimerGuard` | 3.7; WHO and AAP screen-time guidance (see 2.6 for verification limits) |
| 7 | P1 | S | Pad sparkle hit areas to about 96 px (art unchanged); keep spacing so padded circles do not overlap | 3.9; Apple hit region and spacing |
| 8 | P2 | S | Measure progress on a 300 ms timer while rubbing, not only every 8th move | 3.5 |
| 9 | P2 | S | Tidy the reduced-motion gaps (sparkle rotate, face spring) | 3.8; WCAG 2.3.3 |
| 10 | P2 | M | Playtest with 2-3 real toddlers (2, 3, 4 years) on one phone and one tablet; time a full wash; watch for second-finger and palm touches | No sourced toddler numbers were available; all durations and sizes above are judgement |

## 5. Could not verify

- Per-gesture success rates and miss rates for 2-4 year olds (Aziz, Nacher, Anthony): papers blocked (403, 500) or unreadable binary.
- Any minimum target size designed specifically for toddlers: not found at a primary page.
- Material Design 48 dp: page returned only its title.
- Sesame Workshop, PBS Kids and "Fox & Friends" published toddler design principles: none found; PBS results were efficacy studies.
- AAP statement text: 403 at the AAP site; figures come from Harvard Health and PBS coverage.
- WHO figures: confirmed through a search summary, not read in the PDF.
- Web "palm rejection": no primary source.
- iOS Safari `navigator.vibrate()` support: MDN page did not say; the app's own comment says unsupported.
- Behaviour of `PlayTimerGuard` inside Car Wash: not read.
- Whether the three-finger or palm behaviours in 3.1 occur on real devices: reasoned from the code only, not reproduced.
