# Making the app sound nicer (December 2026)

Question: **"The sound of the app when the user uses the app, like clicks and gets an achievement and all that, needs to be looked at and needs to find nicer ways to do that."**

Research only. No code, sound or setting was changed.

**How to read the claims**

- **Read** = I opened the source and read the relevant part.
- **Snippet** = I only saw a search summary of the source. Check it before relying on it.
- **Measured** = a number I calculated from the app's own sound code or files (section 1.3).
- **Inference** = my reading of the code. **I cannot listen**, so "sounds beepy" is always an inference.
- **Design judgement** = my opinion. No source settles it.

## Summary

1. **The tap sound was improved. The reward sounds were not.** Taps now have a soft, fading "mallet" shape. "Correct", "try again" and the star jingle still use the old flat beeps (`tone-generator.ts:196-205`). This is the likeliest reason the app still sounds cheap.
2. **The jingles are louder than the voice.** Measured, "correct" and the star jingle are about 6 to 7 dB above the loudest moments of the recorded voice. They usually play at the same moment as the voice. The voice is what a non-reader needs most.
3. **"Correct" and "star" sound almost the same.** Both start with the same two notes on the same beep. On many star rounds both play, one on top of the other. A new badge has no sound of its own at all.
4. **Calm mode only softens taps.** Pops, jingles, whooshes and horns stay at full level.
5. **On iPhones, the silent switch probably silences the voice too.** A WebKit engineer says Web Audio is muted by the switch by default. Our voice clips play through Web Audio. This needs a check on a real phone.
6. **Recommendation: one soft wooden "marimba" family, in one key (C), made in code.** Rewards grow by adding notes, not by getting much louder. No downloads, no licences, no offline cost. Use recorded samples only if the owner does not like the result by ear.
7. **First small step:** add "now" and "new" versions of three sounds (correct, try again, star) to `/parent/sound-test`, at matched loudness. The owner picks by ear before any game changes.

---

## Part 1. What the app does today

### 1.1 What earlier notes asked for, and what is done

| Earlier advice | Where | Status now |
|---|---|---|
| Give the tap a real strike-and-fade shape | `CLICK_SOUND_RESEARCH.md` §5 item 1 | **Done.** `renderTap`, `tone-generator.ts:119` |
| Vary repeated taps; two timbres | item 2 | **Done.** `AudioManager.ts:117-121` |
| Limit fast taps; quieter taps | item 3 | **Partly.** 40 ms gap for notes only. No limit for pops, effects or jingles. No cap on how many sounds overlap |
| Build tap notes ahead of time | item 4 | **Done for taps only.** `AudioManager.ts:134` |
| A different sound for each kind of action | item 5 | **Partly.** `warm` and `bright` exist, but only two games use them |
| Small vibration on tap | item 6 | **Done.** `AudioManager.ts:128`; off in calm mode |
| Listening test page | item 7 | **Done for the tap only.** `src/app/parent/sound-test/page.tsx` |
| Soften bright effects | item 8 | **Not done** |
| Split voice from sound effects | `CHILD_UX_REVIEW.md` | **Done.** `AudioManager.ts:18-21` |
| Stop the star jingle playing twice | `CHILD_UX_REVIEW.md` #6 | **Mostly done.** Leftovers in section 1.5 |
| Parent-owned calm mode; master volume | `CALM_LEARNING_APPS_RESEARCH.md` P0, P2 | **Done**, with gaps (section 1.6) |
| One sound per action; duck sound under speech; quiet reward tier | same note, P1 and P2 | **Not done** |
| Recorded voice in place of the device voice | `VOICE_RESEARCH.md` | **Done.** 3,916 clips, 46 MB, saved as they play |

`POLISH_RESEARCH.md` and `NOTES.md` add no other sound work, apart from the page-turn design (`NOTES.md:73`).

### 1.2 How sound works

- Sound effects are drawn in code as small WAV files at 22,050 Hz, then played by Howler (`AudioManager.ts:24-31`).
- Voice clips and animal calls are files, also played by Howler (`AudioManager.ts:273-301`).
- The master volume is Howler's volume (`calm.ts:17-19`).
- Two games build their **own** sound and skip all of this: Balance Scale (`BalanceGameModule.ts:618-714`) and Apex Highway (`lib/apex-highway/audio.ts`).

### 1.3 The sounds, from their code and measured

I ran the existing generators once in a scratch script. "Loud part" is the average level of the loudest 50 ms, in dB below full scale, **after** the volume the app applies. Closer to 0 is louder. "Brightness" is the spectral centroid, the balance point of the sound's energy. These are plain signal levels. They are not corrected for how ears hear pitch.

| Sound | Made from | Length | Loud part | Brightness |
|---|---|---|---|---|
| Tap note | Sine plus one quiet overtone (3x or 2x), 4 ms attack, fast fade; 10 pitches from C4 to A5 | 0.22 s | -20 dB (calm -26) | 270 to 930 Hz |
| **Correct** (`success`) | **Plain sine**, C5 then E5, flat level, 10 ms in, 50 ms out | 0.30 s | **-11 dB** | 610 Hz |
| **Star** (`reward`) | **Plain sine**, C5 E5 G5 C6, flat level | 0.66 s | **-11 dB** | 860 Hz |
| Try again (`failure` = `gentle`) | Triangle, E4 then D4, flat level | 0.35 s | -19 dB | 325 Hz |
| Bell | Sine plus 4x overtone, 4 ms attack, long fade | 0.9 s | -13 dB | 810 Hz |
| Pop | White noise plus a falling tone; no attack ramp | 0.16 s | -13 dB, **peak -1 dB** | 2,700 to 2,900 Hz |
| Page turn | Noise sweeping up, paper crinkle, soft landing | 0.38 to 0.54 s | -18 dB | 3,500 to 5,300 Hz |
| Clack | 2,350 and 3,720 Hz tones plus a noise click | 0.08 s | -20 dB | 2,900 Hz |
| Knock, thud, plunk | Low tones; the first two add filtered noise | 0.14 to 0.24 s | -16, -14, -10 dB | 220 to 680 Hz |
| Whoosh, scrub, hiss | Filtered noise; scrub adds a 1,500 to 2,000 Hz squeak | 0.14 to 0.32 s | -13 dB | 2,000 to 6,700 Hz |
| **Horn** | Near-square wave, A4 then about C#5 | 0.42 s | **-6 dB** at full; one of its two calls uses half | 540 Hz |
| Music | Triangle, 8 notes, 4 second loop | loops | -34 dB | 360 Hz |
| *Voice clips (10 sampled)* | *Amazon Polly recordings* | | *about -17 dB (-15 to -22)* | |
| *Animal calls (9)* | *Recordings* | | *-9 to -17 dB* | |

### 1.4 Why some of it may sound harsh, thin or repetitive (inferences)

- **Beepy and thin.** "Correct" and "star" are pure sine tones held at one level, then cut off. Nothing you strike or pluck does that. There is no overtone, no fade and no strike noise.
- **Choppy.** Notes never overlap. Each stops before the next starts, so the star jingle is four separate beeps rather than a ringing chord.
- **The same every time.** "Correct" (42 calls) and "try again" (40 calls) have one version each, at one pitch and one speed. The star jingle never changes either.
- **Slightly out of tune.** Taps are shifted by up to 3% (about half of one semitone). "Correct" is never shifted. When a tap note and a chime play together, they can clash.
- **Pitch wobble on fast taps.** `h.rate()` and `h.volume()` are called without a sound id (`AudioManager.ts:121-122`, `151`, `160`). Howler then changes **every** copy that is still ringing (`howler.js:1540-1557`). `playSfx` does this correctly, with an id (`:168-170`).
- **Sharp pops.** The pop is the peakiest sound, begins with no ramp, and has about 40% of its energy above 2 kHz. It is used in 53 places, often just for a button.
- **Bright noise.** Page turns, whoosh, hiss and clack have about 80 to 98% of their energy above 2 kHz. Small tablet speakers may stress that range.
- **Distortion is possible.** There is no limiter. A pop (peak 0.9) plus a chime (peak 0.4) passes the maximum of 1.0.
- **The music tires quickly.** It is one 4 second phrase, forever, with the same flat tone. It is off by default, which is right.

### 1.5 Every event that makes a sound

**Shared events**

| Event | Sound | Where |
|---|---|---|
| Star earned (nearly every activity, through `finishActivity`) | `reward` | `RewardCelebration.tsx:16`, from `RewardManager.ts:22` |
| Badge earned | **No sound.** The voice says "New badge!" after the current line | `BadgeToast.tsx:19` |
| Time is up | Voice only; music stops | `PlayTimerGuard.tsx:121-124` |
| Music on, off, resume | `setMusic` | `AudioProvider.tsx:44,62,70`; `PlayTimerGuard.tsx:121,140`; `parent/page.tsx:91` |
| App hidden or shown | `suspend`, `resume` | `AudioProvider.tsx:49` |
| Home tiles, home button, shared `Button`, sound, calm and music buttons | **Silent** | `Button.tsx`, `HomeButton.tsx`, `SoundToggle.tsx`, `CalmToggle.tsx`, `MusicToggle.tsx` |

**Game events, by sound.** Paths are under `src/`; `…/` stands for the page or component folder.

| Sound | Used for | Calls |
|---|---|---|
| `play("success")` | **Right answer:** coin-shop:82, math-racer:72, letter-parade:26, numbers:30, alphabet:39, word-builder:68, memory:159, MeasureIt:135,281, RoadSafety:289, CleanUp:124, Lunchbox:93, TallyCharts:96,115, TensOnes:88, PeekabooFarm:247, WorldLetters:119, DinoDig:177. **Step or level done:** robot-path:77, number-path:54, CarWash:872, JuiceStand:175,187,206, SortGame:151, ColorConnect:65, ColorBlocks:120, FruitMerge:200,225, CakeBakery:126, MagnaTiles:55, bounce:121. **Win:** BoardGameShell:206,210, DiceGameShell:35,42, UnoGame:148. **Pickup:** space-impact:137. **Just choosing a setting:** BoardGameShell:155,168, DiceGameShell:128, memory:260. **Keep going:** ColorBlocks:147 | 42, plus UNO |
| `play("failure")` | **Wrong answer:** ChoiceQuiz:32, PickRound:87, shapes:31, sizes:36, music-maker:123, letter-parade:30, numbers:34, bubble-pop:39, word-builder:54, coin-shop:120, math-racer:81, BeadBuilder:109, MeasureIt:113,128,275, JuiceStand:164,237, TrainTrack:94, DressUp:110, RoadSafety:124,284, Lunchbox:73, TallyCharts:66,111, CleanUp:114, TensOnes:115,149, SortGame:128, UnoGame:268, TreasureMap:70, robot-path:60. **Crash, foul or lost:** road-runner:103, city-bloxx:111, space-impact:136,139, bounce:120,123, snake:97, BoardGameShell:216, SportsGame:48 | 40 |
| `play("reward")` | Star (above). **Finished a round without a star:** BeadBuilder:130, TreasureMap:86, DressUp:126, CarWash:811, LessonPlayer:58, RoadSafety:149. **Big win:** space-impact:138, bounce:122, SportsGame:50. **The robot won:** DiceGameShell:45, UnoGame:148 | 11, plus UNO |
| `playNote` | Taps, counting, steps, placing, tracing, and also **correct** in ChoiceQuiz:40 and PickRound:98. In almost every game, for example coin-shop:99, memory:142, Mixer:41, BlockTower page:26-27, JuiceStand:171,226, FruitMerge:179 | 79 |
| `playPop` | Balloons and bubbles, but also plain buttons: science-lab:38, world-globe:32, BookShelf:68, colouring:29,120,206,259, SortGame:113-207, ColorConnect:83,132, FruitMerge:156,239, most science lessons | 53 |
| `playSfx` | CarWash:720-922,1229 (scrub, hiss, knock, whoosh, horn, plunk), JuiceStand:184, SortGame:140-141, SportsGame:36-44, Magnets:158-212, ColorBlocks:116, DinoDig:220, MeasureIt:264, Weather:51, WaterCycle:18, Matter:45 | 27 |
| `playPaper` | BookViewer:161,166,255, LessonPlayer:108, colouring:305, times-tables:64 | 6 |
| `playBell` | music-maker:69, CarWash:675,800, Rangoli:122, BookViewer:207 | 5 |
| `playAnimal` | animals:26, CarWash:836, BookViewer:209 | 3 |
| Own sound engine | Balance Scale pick up, drop, return, creak and win chime; Apex Highway engine, wind, horn, siren and crash | outside `audioManager` |

**One sound doing too many jobs**

- `success` means right answer, step done, level done, game won, item picked up, **and** "you chose Easy".
- `failure` means a wrong answer, a crash, a lost life, and a lost game.
- In Snakes and Ladders and Ludo, a **robot** win plays the big jingle while a **child's** win starts with the small one (`DiceGameShell.tsx:41-46`). UNO does the same. The child then also gets the star jingle.

**Silent but should not be**

- A new badge. It is the rarest reward and has no sound.
- Home tiles and the home button. A soft tap would confirm the press.
- "Time is up". A gentle closing sound would help before the voice speaks.
- Memory, "not a pair" (`memory/page.tsx:168`). The voice covers it, so silence here is fine.

**Sounds that overlap**

- **Correct and star together.** `play("success")` and `finishActivity` run in the same step in letter-parade:26-28, numbers:30-32, coin-shop:82-84, memory:159-162, JuiceStand:206-210, BoardGameShell:206-212, UnoGame:148-152, CleanUp:124-134, MagnaTiles:55-56. The star waits only for a small database save (`RewardManager.ts:15-22`), so the two jingles overlap.
- **Out of step.** SortGame starts the star jingle at once, then plays "correct" 400 ms later, in the middle of it (`SortGame.tsx:150-154`).
- **Balance Scale.** Its own win chime plays the same four notes at a slower speed while the star jingle plays (`BalanceGameModule.ts:545,712-714` with `balance-scale/page.tsx:25-28`).
- **Two jingles close together.** Road Safety plays `reward` at 2.6 s and, every third round, the star jingle 2 s later (`RoadSafety.tsx:149-153,324`). Sports games can play both "cheer" and the star.
- **Two taps at once.** Pop and note together: DressUp:117-118, JuiceStand:170-171.
- **Everything talks over the voice.** Almost every "correct" and "wrong" call is followed at once by `speak()`. Only badges wait for quiet.

### 1.6 Gaps in the controls

- **Calm** changes only `playNote` (`AudioManager.ts:115,122,124`). The parent page honestly says "softer and slower tap sounds", but a parent will expect more.
- **Balance Scale ignores** the sound button, the volume setting and calm mode. Apex Highway has its own mute and ignores the volume setting.
- **The volume setting does not reach the device voice**, which is always at 1 (`AudioManager.ts:385`). This only matters for lines with no recorded clip.
- **Music can start while sound is off.** `toggleMusic` does not check the sound setting (`AudioProvider.tsx:66-72`).
- **The listening test is not fair.** The "old" sound plays at full volume and the new ones at 0.7 (`sound-test/page.tsx:32`). I calculate the old one is about 7 dB stronger, so the vote may be about loudness.

---

## Part 2. What outside sources say

### 2.1 What makes a short sound pleasant

| Finding | Source | Status | What it means here |
|---|---|---|---|
| Alarms that **fade like a struck object** were less annoying than flat ones. Learning and memory were not harmed | Sreetharan, Schlesinger and Schutz 2021, *Applied Ergonomics*: [McMaster record](https://experts.mcmaster.ca/scholarly-works/1983350) | Abstract read. Alarm sounds; I did not confirm the age of listeners | The best evidence here. Our reward sounds are flat; our tap is not |
| Preschoolers linked sounds to pictures very well when the **instrument** differed. They were at chance when only the **shape of the tune** differed | Creel 2016, *Cognitive Science*: [eScholarship](https://escholarship.org/uc/item/5n58b623), [DOI](https://doi.org/10.1111/cogs.12237) | Snippet of the abstract | Do not rely on "up means right, down means wrong". Change the instrument too |
| Liking for musical chords tracked liking for **harmonic** sounds | McDermott, Lehr and Oxenham 2010, *Current Biology*: [PMC2885564](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885564) | Snippet | Keep overtones at whole-number ratios and stay in one key |
| Marimba bars are cut so the second tone is about **4 times** the first | Yoo and Rossing, [Acoustical Society of America](https://acoustics.org/2704-2/) | Read | A real recipe for a warm wooden sound. Our tap uses 3x or 2x |

I found no study that measured which tap or reward sound young children like best. Attack time, length and variation in section 3 are **design judgement**.

### 2.2 Children: voice, noise and rewards

- **Speech needs clear space.** Toddlers aged 22 to 30 months learned new words when background speech was quieter, not when it was louder ([SRCD release](https://www.eurekalert.org/news-releases/702553), read). The paper reports success at a 10 dB advantage ([McMillan and Saffran 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5113671), snippet; press coverage says 5 dB failed). That was background *talking*, not chimes, so it only points the way.
- **An accessibility yardstick.** WCAG 1.4.7 (level AAA) says background sound in recorded speech should be **at least 20 dB lower** than the speech, apart from occasional sounds of one or two seconds ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/low-or-no-background-audio.html), read). It covers audio-only recordings, so it does not strictly apply. It is still a good target for music. Our music is about 16 dB below the voice.
- **Sound that belongs to the story can help.** A review of digital storybooks found animation, music and sound effects helpful, but games and hotspots harmful ([Takacs, Swart and Bus 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4647204), snippet). So page turns and animal calls are fine. Unrelated noises are not.
- **Loudness.** The American Academy of Pediatrics says long exposure above 70 dB may begin to harm hearing. It adds that a place too loud for an adult is probably too loud for a child ([healthychildren.org](https://www.healthychildren.org/English/news/Pages/sounds-the-alarm-on-excessive-noise-and-risks-to-children.aspx), read). The WHO and ITU standard sets separate limits for children ([ITU-T H.870](https://www.itu.int/dms_pubrec/itu-t/rec/h/T-REC-H.870-202203-I!!SUM-HTM-E.htm), summary read). The figure of 75 dB for 40 hours a week is from a snippet. A web app cannot know the real loudness, so we should keep our own levels modest and even.
- **How often to reward.** I found no source with a number for sound. `CHILD_UX_REVIEW.md` #9 already covers the risk of rewarding too much. Keep stars rare and steady.

### 2.3 Platform guidance

- **Apple, audio.** In silent mode people "also want to silence nonessential sounds, such as keyboard clicks, sound effects, game soundtracks". Apps may set their own relative levels, "but the system volume always governs the final output" ([HIG: Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio), read).
- **Apple, haptics.** Match the vibration to the animation and sound, avoid overuse, and make it optional ([HIG: Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), read). This fills a gap left open in `CLICK_SOUND_RESEARCH.md`.
- **Google.** "The more often an interaction happens, the less intrusive that sound or haptic should be." ([Google Design](https://design.google/library/ux-sound-haptic-material-design), read). Taps should be the quietest sound, not pops at full level.
- **Material Design** also describes "hero" sounds for rare celebrations, and planned silence ([Applying sound to UI](https://m2.material.io/design/sound/applying-sound-to-ui.html), snippet; the page would not load as text).
- **WCAG 1.4.2** requires a way to stop audio that starts by itself and lasts over 3 seconds. Already covered in `CLICK_SOUND_RESEARCH.md` §3.4. Our music button does this.

### 2.4 Technical points that matter

- **iPhone silent switch.** A WebKit engineer explains that Web Audio uses the "ambient" type by default, so the switch mutes it. Since iOS 17 a page can set `navigator.audioSession.type = "playback"` ([WebKit bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322), read).
  - Our voice clips use Web Audio, so **the instructions probably go silent too**. This is an inference. Test it on a phone.
  - There is a trade-off. "Playback" audio "should not mix with other playback audio" ([W3C Audio Session draft](https://www.w3.org/TR/audio-session/), read), so it may stop a parent's music. It would also let effects play on a phone that the parent silenced.
  - The property is experimental and not in every browser ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/audioSession), read). Always check that it exists first.
- **Vibration.** MDN's data lists Chrome on Android as supported since version 32, Safari and iOS as **not supported**, and Firefox on Android as disabled ([data file](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json), read). It can only be an extra.
- **Limiter.** A `DynamicsCompressorNode` "can help prevent clipping and distortion when multiple sounds are combined" ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode), read).
- **Room sound.** A `ConvolverNode` adds reverb but needs a recording or made-up copy of a room ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode), read). For us it is simpler to mix a short echo into the WAV when it is made. That costs nothing while playing.
- **Delay.** Howler suspends audio after 30 seconds of quiet (`node_modules/howler/README.md`, `autoSuspend`). The first tap after a pause may be slightly late. Not measured.
- **Unlocking sound** on the first tap is already handled. See `CLICK_SOUND_RESEARCH.md` §4.3.

### 2.5 Three ways to make better sounds

| | (a) Better sounds in code | (b) Free recorded samples | (c) Paid or generated |
|---|---|---|---|
| Sound | Can be warm; less lifelike | Most natural | Varies; can be distinctive |
| Download | 0 KB | About 10 KB a sound; about 240 KB for 25 sounds of 0.8 s (my sum, at 96 kbps) | Same as (b) |
| Offline | Works at once | **Needs a small change.** `public/sounds` is not in the first-visit download today, so a file works offline only after it has played once (`scripts/stamp-sw.mjs`, `public/sw.js`) | Same as (b) |
| Memory | About 43 KB per second at today's sample rate | About twice that at 44.1 kHz | Same as (b) |
| Matching set | Easy: one recipe, one key | Harder: must be tuned and levelled | Depends on the brief |
| Licence work | None | Check and record each file | Contract or plan terms |
| Easy to retune | Yes | No | No |

**Licences.** The question is whether files may ship in an app **whose source is public**. A public repository holds the raw sound files, so terms that forbid passing on "standalone" files are a real problem. This is a careful reading, not legal advice.

| Source | What its own page says | OK in a public repo? |
|---|---|---|
| **Kenney** ([Interface Sounds](https://kenney.nl/assets/interface-sounds)) | CC0, 100 files. **Snippet**: the site refused my fetch | Yes, if CC0 is confirmed on the page |
| **Freesound**, CC0 files only ([FAQ](https://freesound.org/help/faq/), read) | "you can do pretty much what you want with the sound" | Yes. The licence is **per file**. "By" needs credit. Avoid "NonCommercial" |
| **VSCO 2 Community Edition** ([page](https://versilian-studios.com/vsco-community/), read) | CC0. About 3 GB in full | Yes. The page does not list mallet instruments, so check first |
| **University of Iowa MIS** ([page](https://theremin.music.uiowa.edu/MIS.html), read) | "may be downloaded and used for any projects, without restrictions". Has marimba, vibraphone, xylophone and bells | Very likely yes. It is a statement, not a named licence. Save a copy of the page |
| **Sonniss GDC** ([licence](https://sonniss.com/gdc-bundle-license/), read) | Apps are allowed with no credit. You may not "supply the sound effects as sound effects", even if altered | **Avoid.** Fine inside a closed app; risky as raw files in a public repo |
| **Pixabay** ([summary](https://pixabay.com/service/license-summary/), read) | Free, no credit. No "Standalone" distribution | **Avoid** in a public repo, for the same reason |
| **Mixkit** ([licence](https://mixkit.co/license/)) | The sound effect terms did not load | **Not verified.** Do not use yet |
| **ElevenLabs** ([sound effects terms](https://elevenlabs.io/sound-effects-terms), read) | Allowed inside apps and games, as part of a larger work. No isolated files. Commercial use depends on the plan | **Avoid** in a public repo without written permission |
| **A paid sound designer** | You set the terms | Yes, if the contract allows public source. Prices not researched |

**Choice: (a) first.** If marimba in code does not please by ear, use Iowa or Freesound CC0 recordings for only the "star" and "badge" sounds. If the repository is private, Sonniss and Pixabay become more workable.

---

## Part 3. Recommendation

### 3.1 One sound family: "wooden bars in a warm room"

All numbers here are **design judgement**, to be tuned by ear.

- **One instrument.** Marimba in code: a main tone, a quiet tone at 4x that fades about 3 times faster, and a very soft 5 ms wooden tick. The start takes 3 ms. No flat part.
- **A kalimba-like cousin** (rounder, no tick) for "try again", so it differs by instrument as well as by notes.
- **Real-thing noises stay noises.** Paper, water, balls and balloons are part of the play. Just soften them.
- **One key: C major pentatonic** (C D E G A), which taps already use. The horn may stay outside it.
- **Notes ring over each other**, so a jingle becomes a chord.
- **A tiny shared echo**, about 150 ms and very quiet, for star and badge only.
- **Rewards grow by adding notes, length and warmth.** From tap to badge the level rises only about 5 dB.

### 3.2 Every event

"Level" is the loud-part measure from section 1.3. The voice is about -17 dB. I ran a quick calculation of this recipe for tap, correct, try again, round done and star. At these levels their peaks stay between -18 and -9 dB, so there is room to spare.

| Event | Sound and notes | Length | Level | On repeats | Calm mode |
|---|---|---|---|---|---|
| **Button or home tile** | Soft wooden tap, G4 | 0.12 s | -25 dB | 3 versions, tiny level change | -30 dB |
| **Game tap, count, place** | Marimba; today's 10 rising pitches | 0.25 s | -23 dB | 3 versions; pitch shift 10 cents at most (now about 50) | -28 dB |
| **Correct** | Marimba E5, G5, 90 ms apart, ringing | 0.55 s | -20 dB | 3 endings in turn: E-G, D-G, G-A | One note, -26 dB |
| **Streak** (3rd correct on) | "Correct" plus one higher note, stopping at C6 | 0.65 s | -20 dB | Climbs, then stays. A miss ends it silently | Same as correct |
| **Try again** | Kalimba-like A4, G4, soft. Never lower than G4, never a buzz | 0.5 s | -24 dB | 2 versions. After 2 misses play only one note; the voice hint takes over | -30 dB, or voice only |
| **Step or round done** | Marimba C5, E5, G5, ringing | 1.0 s | -19 dB | 2 versions | Two notes, -26 dB |
| **Star** | C5, E5, G5, C6, landing on a chord with C4 and E5 under it | 1.4 s | -18 dB | Same tune each time, so it becomes "the star sound" | Three soft notes, -25 dB |
| **Badge** (rare) | Star chord, then slow bell notes G5, C6, E6, with echo | 2 s | -18 dB | Never varies | Two bell notes, -25 dB |
| **Win against a robot or friend** | Round done; the star follows its own rule | 1.0 s | -19 dB | as above | as above |
| **Robot wins, crash, life lost** | "Try again", then a friendly line. Never the star sound | 0.5 s | -24 dB | as above | as above |
| **Choose a level or setting** | Button tap, not "correct" | 0.12 s | -25 dB | as above | as above |
| **Page turn** | Today's paper, less bright (centre near 2 to 3 kHz) | 0.4 s | -23 dB | Keep 3 versions | -28 dB |
| **Balloon or bubble pop** | Rounder "bloop": 3 ms start, half the noise | 0.12 s | -22 dB | Keep 3 versions. **Only** for things that pop | -28 dB |
| **Ball, water, sponge, horn** | Keep; soften clack and horn | same | -20 dB at most | Keep the small shifts | 6 dB lower |
| **Music Maker, bells** | Same marimba at the played pitch | 0.9 s | -18 dB | None: it is an instrument | -22 dB |
| **Time is up** | G4, E4, C4, slow, like a lullaby ending | 1.5 s | -22 dB | Never varies | same |
| **Music** | Off by default. If kept: 32 to 60 seconds, sparse, with gaps | loop | -37 dB (20 dB under the voice) | 3 or 4 phrases in random order | Off |

**Owner's taste.** This stays cheerful. Match each sound to the squash of the button and the burst of particles: start them on the same frame, and let the particles fade as the notes ring. There are no "you lost" sounds.

### 3.3 Rules for playing them

1. **The voice comes first.** If a line is playing, lower effects by 8 dB and music by a further 6 dB. Never lower the voice.
2. **One reward at a time.** Ranks: badge, star, round done, correct, tap. A higher one fades a lower one out in about 40 ms.
3. **Star rounds.** The star replaces "correct". Where we control the order, begin the voice about 450 ms after the star's first note.
4. **Badge order.** Star, then voice, then badge sound, then "New badge!".
5. **Limits.** At most 4 effects at once. At least 60 ms between pops and between notes. Dropping an extra tap is fine.
6. **A limiter** on the final output, as a safety net only.
7. **Calm mode lives in one place**, `AudioManager`, so no game can forget it. In calm mode, one sound at a time.
8. **Vibration** only on game taps and stars, never in calm mode. That is nearly what happens now.

### 3.4 Plan

Effort: S is under an hour, M is a few hours, L is a day or more.

**P0: fix what hurts most**

| # | What | Effort | Files |
|---|---|---|---|
| 1 | Listening test for correct, try again and star: "now" against "new", at matched levels | S to M | `src/app/parent/sound-test/page.tsx`, `src/lib/audio/tone-generator.ts` |
| 2 | Switch the chosen three sounds on for the whole app. Every game gets them through `play()` | S | `tone-generator.ts`, `tone-generator.test.ts` |
| 3 | Set levels in one table; bring pops, bells, horn and jingles under the voice | S | `AudioManager.ts` |
| 4 | Make calm mode cover every sound | S | `AudioManager.ts`, `AudioManager.test.ts` |
| 5 | Star replaces "correct"; effects drop under the voice | M | `AudioManager.ts`, `RewardCelebration.tsx` |
| 6 | Pass the sound id to `rate()` and `volume()` | S | `AudioManager.ts:121-122,151,160` |
| 7 | Check the silent switch on a real iPhone and iPad | S | none |

**P1: make it one family**

| # | What | Effort | Files |
|---|---|---|---|
| 8 | New names: `play("badge")`, `play("round")`, `play("press")`. Badge sound in the toast | M | `AudioManager.ts`, `BadgeToast.tsx`, `tone-generator.ts` |
| 9 | Soft tap on home tiles and shared buttons | S | `Button.tsx`, `HomeButton.tsx`, `HomeScreen.tsx` |
| 10 | Move calls to the right sound: settings, robot wins, round done, pops used as buttons | M | `BoardGameShell.tsx`, `DiceGameShell.tsx`, `UnoGame.tsx`, `memory/page.tsx`, `ColorBlocks.tsx`, science-lab files |
| 11 | Balance Scale: use `audioManager`, or at least obey sound, volume and calm. Drop its extra chime when a star is due | M | `BalanceGameModule.ts` |
| 12 | Remaining double jingles | S | `RoadSafety.tsx`, `SortGame.tsx`, `SportsGame.tsx` |
| 13 | Limiter and a cap of 4 sounds | M | `AudioManager.ts` |
| 14 | Act on the silent switch result (choices below) | S | `AudioProvider.tsx`, `parent/page.tsx` |

**P2: polish**

| # | What | Effort | Files |
|---|---|---|---|
| 15 | Streak notes in the shared quizzes | S | `ChoiceQuiz.tsx`, `PickRound.tsx` |
| 16 | Softer pop, page, clack and horn | M | `tone-generator.ts` |
| 17 | Longer, gentler music, or remove it. Do not start it while sound is off | M | `tone-generator.ts`, `AudioProvider.tsx` |
| 18 | "Time is up" closing sound | S | `PlayTimerGuard.tsx` |
| 19 | Apex Highway obeys the volume setting | S | `lib/apex-highway/audio.ts` |
| 20 | Try recorded star and badge sounds, only if code does not win by ear | M | `public/sounds`, `ATTRIBUTION.md`, `scripts/stamp-sw.mjs` (for offline use) |

**Silent switch: a choice for the owner**

- **Leave it.** Matches Apple's advice for effects. But a silenced phone may give a non-reader no instructions.
- **A parent setting, "Play when the phone is on silent", off by default**, with a line explaining it. This is my pick. It keeps the parent in charge.
- **Always play.** Simplest for the child. It may surprise a parent and stop their music.

### 3.5 Choosing by ear

Extend the page we already have, `/parent/sound-test`:

- **Tabs for each event:** tap, correct, try again, star, badge, page, pop.
- **Two or three buttons each:** "Now", "Marimba", "Softer marimba". Keep labels hidden until "Reveal", as today.
- **Match the loudness** of all choices. Otherwise the loudest may win for the wrong reason.
- **"Play it for real":** tap, correct, voice line and star in order, as a child would hear them.
- **"Play it 20 times":** a sound that is lovely once may be tiring later. This is the parent's test.
- **Calm on and off**, to hear both.
- **Listen on the real devices:** a phone speaker, a tablet and headphones, at a normal volume.
- Add a **"Use this one"** button only after the owner has picked. Until then, no game changes.

### 3.6 The first small step

Do **P0 item 1 only**. Write new versions of correct, try again and star next to the old ones. Put both on the listening page at matched levels. No game changes and nothing is downloaded. The owner listens for five minutes and picks.

---

## What I could not verify

- **How anything really sounds.** I read code and calculated numbers. Nobody has listened yet.
- **The silent switch with our voice clips.** The rule comes from a WebKit engineer. Its effect on this app is untested, and so is the device voice under the switch.
- **Papers seen only as search summaries:** Creel 2016, McDermott 2010, McMillan and Saffran 2016 (the dB figures), and Takacs 2015. The sites blocked my reader or returned an empty page.
- **Material Design's sound pages.** Search summary only.
- **Kenney's licence page** (refused my fetch) and **Mixkit's sound effect terms** (did not load).
- **The children's limit in WHO and ITU H.870** (75 dB for 40 hours a week). Snippet only.
- **What young children prefer** in tap and reward sounds. I found no direct study.
- **Real delay** between a tap and its sound on phones.
- **Voice level** comes from 10 of the 3,916 clips.

## Main sources read

- Apple: [Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio), [Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)
- W3C: [WCAG 1.4.7](https://www.w3.org/WAI/WCAG22/Understanding/low-or-no-background-audio.html), [Audio Session draft](https://www.w3.org/TR/audio-session/) (13 November 2024)
- WebKit: [bug 237322](https://bugs.webkit.org/show_bug.cgi?id=237322)
- MDN: [audioSession](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/audioSession), [DynamicsCompressorNode](https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode), [ConvolverNode](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode), [support data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json)
- Google: [sound and haptics article](https://design.google/library/ux-sound-haptic-material-design)
- Research: [decaying envelopes](https://experts.mcmaster.ca/scholarly-works/1983350) (abstract), [marimba bars](https://acoustics.org/2704-2/), [SRCD release on noise and word learning](https://www.eurekalert.org/news-releases/702553)
- Hearing: [AAP](https://www.healthychildren.org/English/news/Pages/sounds-the-alarm-on-excessive-noise-and-risks-to-children.aspx), [ITU-T H.870 summary](https://www.itu.int/dms_pubrec/itu-t/rec/h/T-REC-H.870-202203-I!!SUM-HTM-E.htm)
- Licences: Freesound, Sonniss, Pixabay, VSCO 2 CE, Iowa MIS and ElevenLabs, linked in section 2.5
