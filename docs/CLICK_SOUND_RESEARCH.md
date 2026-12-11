# Making the tap/click sound feel good for kids (December 2026)

Question: **"The click/tap sound across our kids' learning app feels bland. What is the best way to make it feel nice for kids?"**

Research only. No source file was changed. I read the code and fetched the pages below. **Unverified** marks any claim I could not confirm at a primary source; do not rely on those without a second check. I did not listen to the sounds or measure latency on a device, so the "why it sounds bland" part is from reading the synthesis code.

## Short answer

1. The "tap" sound is a flat, undecorated tone: a 0.18 s triangle wave with a 10 ms ramp-in and a 50 ms linear ramp-out and no decay shape (`tone-generator.ts` `renderNotes`). A pure triangle with a flat envelope is the likeliest cause of "bland". It also has no overtones, no pitch variation and no haptic pair.
2. The best fix is cheap: keep the synthesis approach, but give each tap a **percussive envelope (fast attack, exponential decay), a touch of upper harmonic, +/- a few cents of random detune, and a few round-robin variants**, played through a **pre-decoded buffer** so latency is minimal. Keep it quiet, short, and capped in rate.
3. Add **`navigator.vibrate` where it exists** as an optional extra. It will not work on iOS Safari (see 3.6), so audio and visuals must carry the feedback by themselves.
4. Different action types should have different sounds, using what the app already has (`playNote`, `playPop`, `playBell`, `playSfx`).

## 1. What the app does today

Files: `src/lib/audio/AudioManager.ts`, `src/lib/audio/tone-generator.ts`, `src/components/AudioProvider.tsx`.

- **Engine.** Howler.js (`import { Howl, Howler } from "howler"`), with every sound a generated WAV data URI (22,050 Hz mono, `tone-generator.ts:3`). Howler "defaults to Web Audio API and falls back to HTML5 Audio" (https://github.com/goldfire/howler.js, README).
- **Call counts in `src/`** (grep, tests excluded): `audioManager.play(` 95 times, `playNote` 78, `playPop` 50, `playSfx` 21, `playPaper` 6, `playBell` 3, `playAnimal` 1. There is no generic UI "click" sound; sounds are played by each game on its own events, mostly `playNote(step)` for a tap and `play("success" | "failure")` for results.
- **The tap sound** is `tones.tap(step)` = `renderNotes([{ freq: pentatonic(step), duration: 0.18 }], "triangle")`. Pentatonic C major, 10 steps, 261 to 880 Hz (`tone-generator.ts:31`). Envelope per note: `attack = min(1, i / (0.01 s))`, `release = min(1, (len - i) / (0.05 s))`, so amplitude is flat at 0.4 between. No decay, no overtone, one fixed pitch per step, no variation.
- **Variation already exists elsewhere.** `playPop` has 3 pitch variants and a random rate of 0.92 to 1.12; `playPaper` 3 variants and a random rate; `playSfx` random rate 0.94 to 1.06 and a volume argument; `playBell` uses a decaying exponential and a 4th-harmonic overtone (`renderBell`). So the codebase already knows the right tricks; the generic tap does not use them.
- **Unlock.** `AudioProvider` registers `pointerdown`, `pointerup`, `touchend`, `click` and `keydown` and calls `audioManager.unlock()`, which resumes `Howler.ctx` if suspended (`AudioManager.ts:78`, `AudioProvider.tsx`). This is in line with the guidance in section 4.
- **Lazy rendering.** `get()` builds the WAV the first time a name is requested (`AudioManager.ts:28`), so the first tap of each new note renders samples on the main thread. For a 0.18 s clip this is small, but the Pop/Page renders are heavier. Not measured.
- **No overlap limit.** Nothing throttles or caps how many instances play at once; Howler's `pool` default is 5 inactive sounds kept for reuse (README), which is not a polyphony cap.
- **No haptics.** `grep vibrate src` finds nothing.
- **Mute and volume.** One boolean `soundEnabled`; sounds play at Howler's default volume 1 unless a call passes one (`playSfx`). The synthesis peaks at about 0.4 to 0.6 of full scale in the generators, but device volume decides the real level.

## 2. What makes a tap sound feel good

### 2.1 Low latency

- The Web Audio spec defines `AudioContextLatencyCategory` `"interactive"`: "Provide the lowest audio output latency possible without glitching. This is the default." (https://www.w3.org/TR/webaudio/). MDN adds that interactive is for "responding to user actions" and "is likely to require increased power consumption", and that the browser may not honour the hint, so check `baseLatency` (https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/AudioContext).
- `baseLatency` covers only the delay from the destination node to the audio subsystem; `outputLatency` is the estimated output latency and "may change while the context is running" (W3C spec, same page).
- Short sounds should be decoded buffers, not media elements: MDN says buffers suit "shorter, more sample-like tracks" and give "more precision, and more precise manipulation" (https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices). Howler already uses Web Audio buffers by default, so latency is mostly fine as long as the sound is already rendered and decoded before the tap. **Unverified:** a specific millisecond threshold at which a tap sound feels "late"; I did not find one at a primary source.

### 2.2 Short attack, shaped envelope

- MDN documents `exponentialRampToValueAtTime`: the ramp "starts at the time specified for the previous event" and the target must be positive (0 throws; the page uses 0.01) (https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/exponentialRampToValueAtTime). So an envelope is: `setValueAtTime(0.0001, t)`, a quick ramp up (5 ms or less), then `exponentialRampToValueAtTime(0.0001, t + decay)`.
- MDN says that for timing and scheduling "it's best to stick with the `AudioParam` methods" (Best practices page above).
- For a pre-rendered WAV (what the app does), the same shape can be written into the samples: the `renderBell` function already does it (4 ms attack, `exp(-t*5)` decay). **That is the shape to copy for the tap.**
- That "percussive, plucked or struck" envelopes feel better than a flat tone is my design judgement, not something I found stated at a primary source. **Unverified as research; treat it as a design hypothesis to A/B by ear.**

### 2.3 Pitch and harmony

- Pentatonic keeps any combination of taps consonant; the code already does this and the repo's own memory note asks for "short, cheerful sounds". The musical claim (a pentatonic scale has no semitone clashes) is music theory, not something a W3C or Apple page states. **Unverified at a primary source.**
- **Timbre matters more than pitch contour for young children.** A peer-reviewed study (Creel, 2016, *Cognitive Science*, "Ups and Downs in Auditory Development: Preschoolers' Sensitivity to Pitch Contour and Timbre") is reported to find that 3 to 5 year olds are more sensitive to timbre than to pitch contour (https://onlinelibrary.wiley.com/doi/10.1111/cogs.12237). The publisher page returned 403 to me; I only have the search-result summary of it. **Not verified at the paper itself.** Practical meaning: if different actions need to be told apart, differ them by instrument (timbre), not only by pitch.
- A 2026 peer-reviewed study of Mandarin-speaking preschoolers found no significant preference for high-pitched over normal-pitched speech and a clear dislike of low pitch (https://www.mdpi.com/2076-328x/16/3/460). It is about speech in a tonal language, so it may not transfer to UI tones. **Read from the search summary only; weak evidence.** The existing gentle "failure" tone is 330 and 294 Hz at low volume; I would not go lower than that.
- I did not find a peer-reviewed paper specifically on tap/click earcons for toddlers (my search for child-computer-interaction earcon studies returned none). **Treat "what pitch or timbre toddlers prefer for a tap" as unresolved by research.** The decision has to be made by listening tests with real children and parents.

### 2.4 Variation and round-robin

- `AudioBufferSourceNode` has `playbackRate` and `detune` (in cents) that are "compounded", and "no pitch correction is applied", so changing rate changes pitch (https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode). Nodes are "very inexpensive to create" and buffers "can be reused for multiple plays". A node can only be started once (same page).
- So random detune of about +/- 20 to 40 cents per tap plus 2 to 4 pre-rendered variants is the cheap, Web-Audio-native way to stop repetition fatigue. The repo already does this for pop/paper/sfx through Howler's `rate()`. The size of the detune that sounds "alive" but not "out of tune" is my suggestion, not from a source. **Unverified; tune by ear.**
- That repeated identical sounds cause annoyance is common sound-design wisdom and Material guidance mentions sounds "shouldn't be grating" (https://m2.material.io/design/sound/about-sound.html, short summary only returned by my fetch). **No primary quantitative source found.**

### 2.5 Different sounds for different actions

- Material's sound page (summary only) says sounds should serve a clear function and accompany visual cues (https://m2.material.io/design/sound/about-sound.html). The Apple HIG page on haptics rendered only its title for me (https://developer.apple.com/design/human-interface-guidelines/playing-haptics), so I cannot quote Apple. **Apple HIG audio and haptic guidance: unverified.**
- Combined with the timbre finding above, the sensible split is: **select/tap = soft mallet or bubble**, **correct = rising two-note chime (already `success`)**, **wrong = soft low bloop (already `gentle`), never a buzzer**, **drag/scrub = continuous soft texture**, **reward = fanfare (already `reward`)**.

### 2.6 Haptics (Vibration API)

- MDN: the Vibration API has "Limited availability. This feature is not Baseline because it does not work in some of the most widely-used browsers" and does nothing if the device does not support it (https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API). The page text I received did not list which browsers; the compatibility table was empty. **I could not verify the Safari/iOS status at MDN or WebKit.** It is widely understood that iOS Safari does not implement it, but that is not confirmed here.
- Therefore: treat vibration as a progressive enhancement, feature-detect with `"vibrate" in navigator`, use a 10 to 20 ms pulse on tap and a short pattern on success. Calls normally need a user gesture (browser behaviour; **unverified** at the page I fetched, which says nothing on activation).
- Android vibration and a parent "reduce vibration" preference: not researched.

## 3. What to avoid

### 3.1 Loudness

- WHO: "Over 1 billion young adults are at risk of permanent, avoidable hearing loss due to unsafe listening practices" and nearly 60% of childhood hearing loss "is due to avoidable causes"; it lists safe-listening strategies as prevention and links a WHO-ITU global standard for personal audio systems (https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss). The page does not state 85 dB or the standard's content, so I cannot cite a number from WHO here.
- The EU toy standard EN 71-1 limits toy sound by category at 50 cm. Figures I found (80 dB(A) category 1, 85 dB(A) category 2, 90 dB(A) category 3, C-weighted peak 110 dB, 125 dB for category 4, and 80 dB(A) for toys used close to the ear) come from a draft-amendment summary, a DAGA conference paper and a PROSAFE report, not the published standard text (e.g. https://prosafe.org/images/Documents/JA2014/Acoustic_Toys/Final%20report%20Nov%202016.pdf, http://pub.dega-akustik.de/DAGA_1999-2008/data/articles/001703.pdf). **I could not open clause 4.20 of the published standard (paywalled), and the 2014 edition has a 2018 amendment that may differ. Unverified at the primary text.**
- A web page cannot know the output level; the speaker or headphones and device volume decide. What the app controls is digital level (the generators normalise to 0.4 to 0.6 of full scale) and the sound toggle. Practical rule: keep tap sounds well below full scale (for example -18 dBFS peak or lower), and louder only for the rare reward.
- The AAP page I tried (`aap.org` toy loudness release) returned 404. **No AAP source verified.**

### 3.2 Harsh high frequencies

- The "clack" SFX is built from 2,350 and 3,720 Hz partials and the page-turn sweeps up to about 5 kHz (`tone-generator.ts`); a plain sine/triangle tap at 880 Hz is not harsh. I found no primary source giving a "safe" or "pleasant" upper frequency for children. **Unverified; recommendation is by ear: keep the main energy below about 2 kHz and roll off with a low-pass at about 4 to 6 kHz, as a judgement.**

### 3.3 Repetition fatigue and overlap spam

- Toddlers hammer the screen. Each tap currently starts a new Howler instance with no cap. MDN says buffer source nodes are cheap (above), but many overlapping identical sounds still stack in amplitude and produce clipping.
- Suggested guardrails: a minimum gap of about 40 to 60 ms between identical tap sounds (a choice, not from a source), a cap of about 4 simultaneous voices, and gain lowered a little with each overlapping voice. Pure design judgement. **Unverified.**

### 3.4 Autoplay and sound control (accessibility)

- WCAG 2.2 SC 1.4.2 Audio Control applies to audio that plays automatically for more than 3 seconds and requires a pause/stop or independent volume control (https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html). Tap sounds are user-triggered and under 3 seconds, so they are outside it, but the background music is not, and the app already has a toggle plus Calm mode.
- The existing header sound toggle already works as the user control Material asks for. Do not remove it.

## 4. Implementing with Web Audio

### 4.1 Synthesised vs sampled

- **Synthesised in code (current).** No download, works offline, tiny, easy to vary and tune. Weakness: a plain oscillator sounds thin unless the envelope and partials are shaped.
- **Sampled (short recorded WAV/OGG/MP3).** More natural timbre (mallet, wood, bubble). Needs decoding, adds bytes to the offline cache. Royalty-free licence must be checked per file. For this repo, which already generates everything and ships voice clips via Polly, sample-free is the lower-risk choice.
- **Hybrid.** Keep the current generators but improve the DSP: add the shaped envelope, one or two inharmonic or harmonic partials with faster decay, and a short filtered noise "tick" for the attack transient (the code already does this for `pop` and `clack`).

### 4.2 Playback pattern

- Per MDN: create a fresh `AudioBufferSourceNode` for each play, reuse the decoded `AudioBuffer`, set `playbackRate` or `detune`, connect through a `GainNode`, call `start()` (https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode).
- Howler already wraps this. The smallest change is therefore not a rewrite: add round-robin variants and `rate()` jitter to `playNote`, as `playPop` and `playPaper` already do.
- Prewarm: render and load the 10 tap notes when the module mounts or on the first unlock tap, not on first use.

### 4.3 Unlock on the first gesture

- MDN: "Create or resume context from inside a user gesture"; a context created outside a gesture starts `suspended` and needs `resume()` after interaction (https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).
- Chrome: Web Audio is blocked until interaction; a context is resumed automatically when the user has interacted and a source node's `start()` is called (https://developer.chrome.com/blog/web-audio-autoplay).
- WebKit: a qualifying gesture for media elements comes "directly from a handler for events like `touchend` or `click`" (https://webkit.org/blog/6784/new-video-policies-for-ios/). That article is about video/audio elements, not the Web Audio API; **I did not find a WebKit primary source for Web Audio unlock on iOS.** The app's choice of `pointerup`, `touchend` and `click` matches that rule of thumb.
- Howler's `autoUnlock` (default true) "automatically attempts to enable audio on mobile ... by playing an empty buffer on first touch" (Howler README). The app also calls `ctx.resume()` itself, which is belt and braces.
- **iOS ring/silent switch** and whether Web Audio is muted by it: not verified at a primary source.

## 5. Recommendations for this codebase

Ordered by value for effort. Effort: S under an hour, M a few hours.

1. **P0, S. Give `tones.tap` a real envelope.** In `renderNotes` (or a new `renderTap`) use a 3 to 5 ms attack, an exponential decay (about `exp(-t * 14)` over 0.15 to 0.25 s, similar to `renderBell`) in place of the flat sustain, and add a quiet second partial at 2x or 3x the frequency that decays faster. Keep the pentatonic pitch. This is the most direct fix for "bland".
2. **P0, S. Add variation to `playNote`.** Random `rate` of about 0.97 to 1.03 (roughly +/- 50 cents), as `playPop` does, and 2 timbre variants (for example a soft mallet and a soft bubble) chosen at random or alternated. Never the same sample twice in a row.
3. **P0, S. Cap overlap and set levels.** Skip a tap sound if the same note played less than about 50 ms ago, limit active voices, and set volume of taps to about 0.5 (about -6 dB) relative to success/reward so rewards feel special. Values are starting points.
4. **P1, S. Prewarm.** In `unlock()` or at provider mount, call `get()` for the 10 tap notes so the first tap never pays the WAV render cost.
5. **P1, M. Give actions their own sounds.** Tap/select = new soft mallet; correct = existing `success`; wrong = existing `gentle` (keep it soft); drag/scrub = existing `scrub`/`hiss` textures; reward = existing `reward`. Distinguish by timbre first, pitch second.
6. **P1, S. Optional haptics.** A tiny `haptic(ms)` helper in `AudioManager` (or a sibling) that does `if ("vibrate" in navigator) navigator.vibrate(ms)`, 10 to 20 ms on taps, gated by the same `soundEnabled` flag or a new setting and by reduced motion/Calm. Do not depend on it (iOS support unverified, likely absent).
7. **P2, M. Listening test.** Play 3 candidate tap sounds to a few children and parents; pick by reaction. No primary research settles toddler timbre preference for tap sounds.
8. **P2, S. Tone down brightness.** Add a gentle low-pass (about 4 to 6 kHz) to `clack` and the top of the page-turn sweep if parents find them sharp; judgement, not sourced.
9. **P3, M. Tests.** `tone-generator.test.ts` already exists; add a test that the tap's peak is below a threshold and that it ends near zero (no click), so level and click-free regressions are caught.

## 6. Sources actually read

- W3C Web Audio API, `https://www.w3.org/TR/webaudio/` (first 100,000 of about 400,000 characters; the AudioParam and AudioBufferSourceNode sections were NOT read from the spec, I used MDN for those).
- MDN: Web Audio best practices; `AudioContext()` constructor; `AudioBufferSourceNode`; `AudioParam.exponentialRampToValueAtTime`; Vibration API.
- Chrome: `https://developer.chrome.com/blog/web-audio-autoplay`. WebKit: `https://webkit.org/blog/6784/new-video-policies-for-ios/`.
- W3C WCAG 2.2 Understanding SC 1.4.2.
- WHO deafness and hearing loss fact sheet.
- Howler.js README (library docs, not a standards body, but the library the app uses).

## 7. Could not verify

- Apple HIG (haptics, audio): page returned only a title.
- Material Design sound: only a one-line summary returned.
- Creel 2016 paper: 403; relied on a search-result summary.
- MDPI 2026 pitch-preference paper: search summary only.
- EN 71-1 published clause 4.20 numbers and the 2018 amendment; AAP toy loudness; WHO-ITU H.870 figures.
- Vibration API browser support (Safari/iOS) and user-activation rule.
- Any millisecond latency threshold for tap feedback; any primary study on tap-sound earcons for toddlers.
