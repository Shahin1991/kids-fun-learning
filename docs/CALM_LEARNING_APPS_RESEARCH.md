# Calm, low-stimulation learning apps for toddlers (December 2026)

Research only; no source was changed. Audience: about 2-4 year olds on a touch screen. **Sourced fact** means a primary page said it; **Design judgement** is mine. Evidence status is flagged per claim:

- **Read** = I opened the page and read the text.
- **Snippet** = I only saw the page through a search result summary and did not open the full text.
- **Not verified** = I could not reach a primary source.

Several primary sites blocked automated fetches (PMC returned a captcha, the AAP journal returned 403, Zero to Three and Common Sense pages returned 404 on the deep links I tried). Where that happened I fall back to the search snippet and say so. This note does not repeat `docs/CHILD_UX_REVIEW.md` (hold-to-exit, star cadence, play timer), `docs/CAR_WASH_UX_RESEARCH.md` (touch robustness), `docs/CLICK_SOUND_RESEARCH.md` (tap sound) or `docs/POLISH_RESEARCH.md` (juice), except where it builds on them.

## Short answer

- "Calm" is not an official category. No primary source I found defines "low stimulation" with numbers (flashes, seconds, decibels). What the evidence does support is narrower: **slow pace plus real child-driven interaction beats fast pace plus passive viewing**, and **fewer manipulative hooks** (autoplay, ads, variable rewards) is better. Everything numeric below is design judgement.
- **We already have more than I expected.** There is a one-tap `CalmToggle` (🌿) on the home screen that turns on reduced motion and turns off music, a daily play timer, a parent reduced-motion setting, music off by default, and Tap Party has no stars on purpose. The gaps are what "calm" does *not* cover: it does not change sound density, reward cadence, particle bursts that are not gated, or colour intensity, and it is a child-reachable button rather than a parent control.
- **The memory note conflicts with a calm approach in three places** (section 6). The conflict is resolvable: keep the feel, but make the intensity a dial that a calm profile turns down.
- Top recommendations: P0 a parent-owned calm profile that really changes reward intensity and sound density (M); P0 stop the play-timer "solve a sum for 5 more minutes" loop from acting as a child-earned extension in calm profile (S); P1 slower pacing defaults and a quiet reward tier (M).

## 1. Context read from the repo

- Toddler modules (`src/data/modules.ts`, ageGroup `toddler`, 12): Animals, Colours, Shapes, Tap Party, Big or Small, Feelings, Balloon Pop, Music Maker, Peekaboo Farm, Car Wash, Dress for the Weather, Colouring.
- Memory note `kids-game-design-ideas.md` (user's guiding feel for all games, ages 2-8): squash and stretch, elastic easing, idle animation, particles and confetti "on every success", big hit areas, cheerful sound, no fail states, touch-first. It says idle animation, easing and particles are "not yet done everywhere".
- Existing calm plumbing (read this session): `src/components/CalmToggle.tsx` sets `calm` and `reducedMotion: true` in settings and switches music off; `ReducedMotionProvider` + `useAppReducedMotion` is used in 66 files; `Burst.tsx` draws nothing when reduced; `RewardCelebration.tsx` plays the `reward` sound and a `StarBurst` for 1.6 s on every star event (I did not check whether `StarBurst` honours reduced motion; not verified). Music defaults to off (`settings.ts`, `AudioProvider.tsx`). `PlayTimerGuard.tsx` blocks play after the daily limit until a sum is solved (+5 minutes, `EXTENSION_MS`) or the parent PIN is entered; the parent page offers the limit setting (`app/parent/page.tsx:244`).

## 2. What "low stimulation" can mean concretely

No primary source defines it. These are the dimensions the sourced material touches, with what is and is not backed.

| Dimension | What a primary source says | Status |
|---|---|---|
| Pacing of events | A 9-minute fast-paced cartoon was followed by worse executive-function scores in 4-year-olds than a slower show or drawing (Lillard and Peterson 2011, section 3.2). Shot-change counts are not given in my sources. | Snippet |
| Flash and strobe | WCAG 2.3.1 (Level A): no content that flashes more than three times in any one second, unless below the general and red flash thresholds. <https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html> | Read |
| Animation intensity | MDN: scaling or panning large objects can trigger vestibular discomfort; the reduced-motion alternative is a muted effect such as an opacity fade. <https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion> | Read |
| Motion on interaction | WCAG 2.3.3 (Level AAA): motion animation caused by interaction should be disableable unless essential. <https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html> | Read |
| Looping or ambient motion | WCAG 2.2.2 (Level A): moving or blinking content that starts automatically, lasts over 5 seconds and sits beside other content needs a pause, stop or hide mechanism. Auto-updating content has no 5-second exception. <https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html> | Read |
| Autoplay, notifications | AAP family media guidance: turn off autoplay and notifications, "these features are designed to keep kids engaged longer". <https://www.healthychildren.org/English/family-life/Media/Pages/How-to-Make-a-Family-Media-Use-Plan.aspx> | Read |
| Sound density, colour saturation, reward frequency | No primary source with a threshold found. | Not verified |

- **Design judgement (working definition for us).** Low stimulation means: the child causes every event (nothing moves, speaks or plays unprompted except gentle idle hints); one thing changes at a time; rewards are small, predictable and quiet, not escalating; no flashes or large scale pulses; no looping music by default; and the app can say "that is enough" without tricks. This is a hypothesis, not a measured standard.

## 3. Evidence on what helps (and hurts) toddler learning

### 3.1 The four pillars

- **Sourced fact (Snippet).** Hirsh-Pasek, Zosh, Golinkoff and colleagues, "Putting Education in 'Educational' Apps", Psychological Science in the Public Interest (2015), propose four pillars for judging whether an app is educational: active (minds-on, not just tapping or swiping), engaged, meaningful, and socially interactive, around a learning goal. The authors say not every app needs all four but apps with more are likelier to produce learning. An arcade shooter where the child swipes to steer is given as an example that does not require active mental engagement. I saw this through search summaries of the APS page <https://www.psychologicalscience.org/publications/educational-apps.html> and Penn State <https://pure.psu.edu/en/publications/putting-education-in-educational-apps-lessons-from-the-science-of/>; the paper itself (PMC) was blocked by a captcha. Quotes are therefore **not verified**.
- **Sourced fact (Snippet).** A follow-up study turned the pillars into a coding scheme applied to 124 commercial children's apps: <https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741> (found in search; not opened).
- **Caution on counts.** The Zosh et al. 2017 learning-through-play white paper lists a different set of descriptors (joyful, actively engaging, meaningful, iterative, socially interactive), and the same group has another list of six. Do not cite "four pillars" for that paper. Source of that distinction: search summary only (<https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.01124/full>); **not verified**.

### 3.2 Fast pacing and executive function

- **Sourced fact (Snippet).** Lillard and Peterson, Pediatrics (2011): 60 four-year-olds were randomised to nine minutes of a fast-paced cartoon, a slower-paced show, or drawing. The fast-cartoon group did worse on executive-function tasks (including Tower of Hanoi and delay of gratification) immediately afterwards. Limitations reported in coverage: effects were not measured beyond the immediate window and there was no pre-viewing baseline. I could not open the paper; the figures come from a search summary that cites NPR and others, so treat the details as **not verified at the primary source**. A copy of the paper is listed at <https://uva.theopenscholar.com/files/early-development-lab/files/the_immediate_impact_8.pdf> (not opened).
- **Design judgement.** This is about television shows at age 4, not touch apps, and the authors point at fast action combined with fantastical content. It is suggestive for our reward bursts and rapid spawning (Balloon Pop), not proof.

### 3.3 Interactive versus passive, video deficit, social contingency

- **Sourced fact (Snippet).** Toddlers aged 24-30 months (N=36) learned novel verbs only when the interaction was socially contingent (live or video chat), not from non-contingent video. Roseberry, Hirsh-Pasek and Golinkoff, Child Development (listed as 2013 or 2014). <https://news.temple.edu/node/99251> and <https://www.sciencedaily.com/releases/2013/09/130924091802.htm>; not opened.
- **Sourced fact (Snippet).** Zero to Three: co-viewing and talking about content improves learning, adult device distraction harms interactions, and one study found 2-year-olds who used interactive video on tablets learned more words than those who watched non-interactive video; 2-year-olds did best when the app directed where they interacted, while 2.5-year-olds did better choosing where. Suggests extending app activities offline (roll a ball after a ball game, count real napkins). <https://www.zerotothree.org/resource/screen-sense-what-the-research-says-about-the-impact-of-media-on-children-aged-0-3-years-old/>. The page text was not opened; the claims come from a search summary.
- **Design judgement.** For our youngest users the app should direct interaction (one clear thing to touch, a spoken prompt) and for older toddlers offer choices. We currently show many choices at once in some modules (see audit).

### 3.4 Screen-time guidance

- **Sourced fact (Read).** WHO under-5 guidelines: under 1 year no screens; 1 year sedentary screen time not recommended; 2 years and 3-4 years no more than 1 hour a day, less is better; "quality sedentary time spent in interactive non-screen-based activities with a caregiver" is very important, and reading and storytelling with a caregiver is encouraged. <https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more>. The WHO documents rate this evidence low-quality in the evidence profile per a search summary (<https://www.ncbi.nlm.nih.gov/books/NBK541173/>), so treat the numbers as policy, not as a measured threshold.
- **Sourced fact (Snippet).** Zero to Three summarises AAP guidance as no screens under 18 months except video chat, high-quality content with a parent at 18-24 months, and about one hour of high-quality programming for ages 2-5; it also notes any app can call itself educational. <https://www.zerotothree.org/resource/screen-time-recommendations-for-children-under-six/>. The AAP policy statement itself ("Media and Young Minds", Pediatrics 2016, <https://publications.aap.org/pediatrics/article/138/5/e20162591/60503/Media-and-Young-Minds>) returned HTTP 403, so the wording is **not verified**.
- **Sourced fact (Snippet).** Common Sense Census 2025 (data from 2024): under-2s average about 1 h 3 min of screen time a day, ages 2-4 about 2 h 8 min, roughly 27% of under-2s have none on a given day, and 43% of 2-4s use streaming daily. <https://www.commonsensemedia.org/research/the-2025-common-sense-census-media-use-by-kids-zero-to-eight>; not opened.
- **Design judgement.** Real use is above the WHO figure, so a gentle session ceiling is a reasonable default for a parent to choose, not a hard promise of health benefit.

### 3.5 What first-party design docs of calm apps claim (company positions, not research)

- **Sago Mini** (Snippet from their own pages): no third-party advertising and no in-app purchases on app pages, "No rules, time limits or points" for the World subscription, "No rules or time pressure" for Planes, offline play, COPPA-certified, child-led learning built with child-development experts. <https://sagomini.com/world/> and <https://sagomini.com/apps/planes/>. Marketing copy; I could not find a design-principles page (the /safety page returned 404).
- **Khan Academy Kids** (Snippet from their own pages): free, no ads, no subscriptions, no in-app purchases, ages 2-8, each child starts at their level and can follow a personalised path or explore. <https://www.khanacademy.org/kids> and <https://www.khanacademy.org/kids/pricing>. The page body did not render for me, so quotes are **not verified**.
- **Toca Boca** (quoted in the existing `docs/CAR_WASH_UX_RESEARCH.md`): "digital toys rather than games", no right or wrong way to play, no heavy tutorials. <https://tocaboca.com/magazine/open-ended-play/>. Company position.
- **Lingokids, Montessori apps, Sesame Workshop, PBS KIDS**: not reached at a primary page this session. **Not verified**; no claims made.

## 4. What to avoid

- **Autoplay and auto-advance.** AAP says turn autoplay off because it is built to keep kids engaged longer (Read, URL in section 2). **Design judgement:** we should have no auto-advancing to the next round after a long idle; Car Wash currently cycles through cars and the car leaves on a timer by design (`CAR_WASH_UX_RESEARCH.md`), which is a child-paced loop, but the loop never ends. A calm profile should end after N rounds with a soft "all done" screen.
- **Ads and in-app purchases.** AAP recommends avoiding content with lots of ads (Read). We have none (offline app; not re-checked). Keep it that way.
- **Variable rewards and streak hooks.** I found no primary source on slot-machine mechanics for toddlers in this session; the concern is **not verified** from a primary page. Our current rule is a star every 2nd car in Car Wash (fixed, not random) and different cadences per game (`CHILD_UX_REVIEW.md` finding 9). **Design judgement:** fixed, predictable, quiet rewards are safer than escalating ones.
- **Flashing and large pulses.** WCAG 2.3.1 and MDN above.
- **Pause-less looping content.** WCAG 2.2.2 above. Idle animation (memory item 3) that runs forever is exactly this pattern.

## 5. Parent-facing calm controls

- **Sourced fact (Read).** AAP suggests parents set boundaries and use parental controls for time, downloads and purchases (healthychildren.org page above). Apple's accessibility guidance on cognitive load (cited in `CAR_WASH_UX_RESEARCH.md`) supports one action per screen.
- **Design judgement, what a parent would want.** One place, behind the PIN, with: a **Calm profile** (reduced motion, no music, quiet rewards, slower prompts); a **daily limit** (exists); an **end-of-session screen** that says time is up without a sum puzzle; a **sound level** and **speech on/off**; a **"one thing at a time"** option for modules with many choices. Today calm is a child-reachable button on the home screen, which means a toddler can toggle it by accident, and it is not on the parent page (I saw only a reduced-motion choice at `app/parent/page.tsx:178`).

## 6. Memory note versus a calm approach

| Memory item | Conflict | Resolution (judgement) |
|---|---|---|
| 1 Squash and stretch, 2 elastic easing | Elastic overshoot and scale pulses are the exact motion MDN calls a vestibular trigger. Mild for a small button; stronger for full-screen or looping. | Keep for small, child-triggered elements. Calm profile replaces overshoot with a short ease-out and drops scale to under about 1.1 (judgement). |
| 3 Idle animation | Perpetual motion breaks the WCAG 2.2.2 intent and keeps the screen busy. | Keep idle hints but stop after about 5 seconds or after a few cycles, and none in calm profile. |
| 4 Particles on every success | Confetti on every success is a reward-frequency problem and visual noise. `Burst` already respects reduced motion. | Escalate rewards sparingly: small quiet acknowledgement per success, a bigger moment only at session or set end. In calm profile a soft glow only. |
| 6 Cheerful sound | Sound density can be as busy as visuals. | Cheerful but sparse: one sound per action, never overlapping, speech and music ducked. |
| 5 Big hit areas, 7 No fail states, 8 Touch-first | No conflict; these support calm. | Keep. |

## 7. Audit of the 12 toddler modules (design judgement based on module descriptions and the files I read; not played this session)

| Module | Risk to calm | Note |
|---|---|---|
| Tap Party | High | Fireworks and confetti on every tap with musical notes; the one module whose point is stimulation. No stars (good). Calm profile should offer Bubbles as default and cap bursts per second. |
| Balloon Pop | High | Many moving balloons, respawning (`BalloonEngine.ts` respawn timers), bursts. Calm: fewer balloons, slower drift, one pop sound. |
| Car Wash | Medium | Sparkle step, horn, 5 s auto-leave, endless rounds, star every 2nd car. Positive: child-paced, idle hint. |
| Music Maker | Medium | Child-caused sound is fine; copy-a-tune may feel like a test. Cap simultaneous notes. |
| Peekaboo Farm | Low-Medium | Reveal bursts are small, cause and effect. |
| Colours | Medium | "Tap a colour to see it flash": full-screen colour flash. WCAG 2.3.1 limit and saturation. Make it a slow fade. |
| Animals, Shapes, Big or Small, Feelings, Dress for the Weather | Low | Choice-and-name games with speech; check burst on correct (ChoiceQuiz). |
| Colouring | Low | Open-ended, no reward needed. Best fit for calm; no stars should be given (relates to overjustification, `CHILD_UX_REVIEW.md` finding 9). |
| Whole app | Medium | Global `RewardCelebration` plays a star burst and sound for 1.6 s (reduced-motion gating of `StarBurst` not verified). `PlayTimerGuard`: a child can extend play by solving a sum, which is a child-earned extension loop. |

Against the pillars (design judgement): *active* is strong in Car Wash, Shapes, Colouring, Music Maker; weak in Tap Party (tapping without thinking, the arcade pattern the paper warns about) and Colours. *Socially interactive*: nothing in the toddler set invites a parent to join; the app speaks to the child but does not prompt "ask your child..." or offline follow-ups (Zero to Three suggestion). *Meaningful*: Dress for the Weather and Car Wash connect to daily life; Tap Party does not.

## 8. Prioritised recommendations

Effort: S under a day, M a few days, L a week or more. All are design judgement informed by the sources above.

| Pri | Effort | Recommendation |
|---|---|---|
| P0 | M | **Parent-owned Calm profile.** Move or mirror `CalmToggle` behind the parent area (keep a small home chip only if hold-to-activate). Calm also: caps reward bursts, replaces StarBurst with a soft glow, one sound per action, no idle loops, no scale overshoot above about 1.1. Verify `StarBurst` honours reduced motion. |
| P0 | S | **Play timer in calm profile:** replace "solve a sum for +5 minutes" with a gentle end screen and parent PIN to extend. Rationale: AAP and WHO frame limits as parent decisions; a child-earnable extension works against it. |
| P0 | S | **Flash audit:** make Colours a slow fade (no more than 3 flashes per second, WCAG 2.3.1 Level A); check Tap Party firework and bubble bursts for rapid flashing at high tap rate. |
| P1 | M | **Quiet reward tier:** per success is a small tick and soft glow; stars and larger celebrations only at the end of a set (fixed cadence, see `CHILD_UX_REVIEW.md` finding 9). |
| P1 | M | **Slower pacing defaults for toddler modules:** fewer simultaneous items (Balloon Pop), longer pauses between spoken prompts, idle hints that stop after a few cycles (WCAG 2.2.2 spirit). Tune by playtest; no sourced numbers. |
| P1 | S | **End-of-session soft finish** for endless modules (Car Wash after N cars, Balloon Pop): "All done!" screen with a parent-facing nudge to extend offline (roll a ball, count real things). Source for the offline extension idea: Zero to Three above. |
| P1 | S | **Co-play prompts** on the toddler home: a line for the parent per module ("Ask: what colour is this?"), supporting the social pillar. |
| P2 | M | **Sound density control:** cap overlapping voices and notes; add a master volume to the parent page; duck music under speech. |
| P2 | S | **Colour intensity option** in calm profile: reduce saturation of the `kid-*` palette tokens slightly. No sourced threshold; make it a visual option, not a claim. |
| P2 | S | **Update the memory note** (user's call, not done here): add "each intensity trick has a calm setting" so future games ship with both. |
| P2 | L | **Playtest with real toddlers and parents** for calm versus default (time on task, requests to continue, parent comfort). The sources give direction, not numbers. |

## 9. Gaps and not verified

- No primary source found that defines "low stimulation" quantitatively; every threshold above is judgement.
- Papers behind PMC, AAP Pediatrics and some Zero to Three pages could not be opened; their findings are through search summaries (marked Snippet).
- Lingokids, Montessori apps, Sesame Workshop, PBS KIDS, Ofcom and UNICEF reports, and Toca Boca's own design docs beyond the already-cited magazine page were not reached. No claims made from them.
- Variable-reward and dark-pattern harms for toddlers: no primary toddler study read.
- Whether `StarBurst` and the `reward` sound honour calm mode: not checked in code.
