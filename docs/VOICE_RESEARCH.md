# Voice: slower, friendlier speech for young children (November 2026)

Research notes for two items in `idea.md`: "reduce voice speed. any modulation options?" and "the audio is too robotic, need to find kid friendly audios". Most players (ages 2-8) can't read, so the spoken voice is how they get every title, question and piece of feedback. If the voice is too fast or sounds robotic, the instructions don't get through.

**Method.** I read `src/lib/audio/voice.ts`, `voice.test.ts`, `AudioManager.ts`, `AudioManager.test.ts`, `src/components/AudioProvider.tsx`, `src/components/SpeakTitle.tsx` and the Voice card in `src/app/parent/page.tsx`, then checked the build and hosting constraints in `package.json`, `next.config.ts`, `wrangler.jsonc` and `scripts/stamp-sw.mjs`. Every browser claim below was checked against the browser's own source where I could reach it:
- WebKit `PlatformSpeechSynthesizerCocoa.mm` and `SpeechSynthesis.cpp`;
- Chromium `tts_win.cc`, `tts_mac.mm`, `tts_linux.cc`, `tts_controller_impl.cc`, Android `TtsPlatformImpl.java` and the "Google Network Speech" component extension;
- Gecko `SapiService.cpp` and `OSXSpeechSynthesizerService.mm`.

I also read the W3C Web Speech API draft (27 October 2026), the vendors' own docs, pricing and terms pages, and the model cards for the open-source voices. Source files were read from each project's `main` branch on 28 November 2026. Throwaway scripts in the scratchpad turned the app's rate and pitch values into what each engine actually receives, and counted the app's spoken strings. Nothing was installed in the repo. Prices are as shown on the vendor pages on 28 November 2026.

**Not covered.**
- **I could not listen to any voice or test on a real iPad, Android tablet or Chromebook.** "Sounds natural" below is what the vendors claim plus the voice's quality tier, not my own judgement. The effective-rate table comes from reading the source, not from timing speech.
- I could not open crbug 679437 (Chrome's ~15-second cutoff). The issue tracker needs a sign-in, so that claim rests on a developer thread that cites it.
- Several speech-rate papers were reachable only as abstracts or through papers that cite them: Montgomery 2004, Drager et al. 2006/2010, Ellis Weismer & Hesketh 1996, Fernald et al. 1989. No figures are quoted from them that I didn't see. Song et al. 2010 and Han et al. 2024 were read in full text.
- Azure and OpenAI hide their TTS prices on the pages I could load ("$-" placeholders), so no prices are given for them.
- I am not a lawyer. The licence notes are a reading of the vendor terms and model cards, not legal advice.
- I didn't check how Chrome on Android handles SSML, or what ChromeOS's own "natural" voices are called.

---

## Summary

- **The app's "Slow" setting is barely slow on some devices.** The same `rate` value is mapped differently by each engine. Chrome on Windows with a Microsoft voice turns 0.75 into roughly 0.9× and turns "Normal" (0.9) into exactly 1.0×, because it rounds to SAPI's integer steps (`tts_win.cc`). Android and Apple apply the value much more directly. A three-button speed setting can't fix that. A slider with a per-engine correction can.
- **On iPad and iPhone the app always uses the system's default English voice in automatic mode** (`voice.ts:107-114`). On many devices that is the old compact "Samantha", which is probably the "robotic" voice the owner hears. Web pages can use Apple's downloadable Enhanced and Premium voices but not Siri voices. The quickest improvement is a parent guide: download an Enhanced or Premium voice in Settings, then pick it in the app.
- **Android Chrome can't choose between voices.** It lists languages ("English United States"), not voices, and speaks with whatever voice the system TTS engine uses for that language (`TtsPlatformImpl.java`). Voice quality on Android is set in Android's own settings.
- **No browser honours SSML through `speechSynthesis`.** Chrome strips the tags. Safari and Firefox on Windows would read the markup aloud. Pacing has to come from punctuation, splitting text into separate utterances, and timed gaps the app adds itself.
- **For the "kid-friendly, not robotic" goal, the real fix is pre-generated audio.** The app has about 430 fixed lines (about 12,500 characters), which costs nothing or almost nothing to synthesise on any big vendor's free tier. Clips are made at build time, so no child data ever goes to a vendor, and they work offline. Azure (Ana, Maisie) and Amazon Polly (Ivy, Justin, Kevin) offer child-sounding English voices. Polly's pricing page explicitly allows caching and replaying the audio.
- **Evidence on speech rate for children is moderate.** Slower speech helped 19-month-olds recognise words ([Song et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2921436)), while a wider pitch range did not. Slowing speech by 25% helped school-age children with language impairment but made no difference to typical peers ([Montgomery 2004](https://benjamins.com/online/ebop/publications/40417), abstract). This supports slower speech and pauses for the youngest players, a near-normal rate for 6-8 year olds, and no big pitch lift.
- **Running a neural TTS model in the browser is not worth it here.** Kokoro needs a 86-325 MB download, and Piper needs a 63 MB voice plus a GPL engine. Both are heavy on tablets. Kokoro's own notes say it is weakest on very short lines, and most of this app's lines are short.

---

## 0. What the app does today

**Settings and values**
- **Three speeds** (`voice.ts:20`): `slower` 0.6, `slow` 0.75 (the default, `voice.ts:17`), `normal` 0.9.
- **Four pitch "styles"** (`voice.ts:23`): natural 1.05, bright 1.25, deep 0.85, squeaky 1.6.
- **One voice picker.** "Best available (automatic)" plus every English voice on the device (`parent/page.tsx:189-202`).
- Every change plays `VOICE_SAMPLE` (`voice.ts:116`, `parent/page.tsx:86-91`). Saved prefs are applied on load (`AudioProvider.tsx:32`).
- The values are applied per utterance in `AudioManager.ts:261-276`: `rate`, `pitch`, `volume = 1`, `lang` (the voice's own, or `en-US`), and `voice` when one was chosen.

**How a voice is chosen** (`chooseVoice`, `voice.ts:107-114`)
1. The parent's pick, if the device still lists it.
2. On Apple devices (any `voiceURI` that starts with `com.apple.`, `voice.ts:99`), `null`, which means the system default. The commit `65dea84` explains why: Apple lists Premium and Enhanced voices that were never downloaded, and they play silence without raising an error.
3. Otherwise, the highest `voiceScore` (`voice.ts:69-80`):
   - +50 for premium, enhanced, natural or neural in the name;
   - +30 for Google;
   - +20 for some well-known names;
   - +10 for en-US or en-GB;
   - −100 for novelty voices.
   - Ties are broken alphabetically by name (`voice.ts:84`).

**Speaking**
- **Sentence splitting.** `speechChunks` (`voice.ts:51-59`) splits lines longer than 40 characters at `.`, `!` and `?`. Each piece becomes its own utterance, and all of them are queued at once (`AudioManager.ts:202`).
- **Interruption.** A new line cancels the old one and waits 70 ms, because Chrome drops an utterance spoken in the same tick as `cancel()` (`AudioManager.ts:200-209`).
  - `speakWhenQuiet` polls every 300 ms for up to 8 s so that a badge line doesn't cut off a game line (`AudioManager.ts:161-173`).
  - A generation counter stops stale handlers (`AudioManager.ts:48`, `142`, `194`).
- **Silent-voice watchdog** (`AudioManager.ts:216-251`). A voice counts as broken if it doesn't start within 3 s, errors, or "ends" within 120 ms. The app then remembers it as silent (`silentVoices`) and says the line again with the default voice. This is tested in `AudioManager.test.ts:65-76`.
- **Unlock.** The first tap, click or key press speaks a silent utterance (`AudioManager.ts:66-77`, called from `AudioProvider.tsx:36-45`). This is needed: see 1c.
- **Garbage collection.** The app keeps references to live utterances so Chrome can't garbage-collect them mid-sentence (`AudioManager.ts:40`, `269-275`).
- **No caching or pre-recording of speech.** Every line goes through `speechSynthesis` each time. Sound effects are synthesised WAVs through Howler (`AudioManager.ts:16-23`).
- **Where speech is triggered.** About 245 calls in 70 files call `speak`, `speakWhenQuiet`, `speakIn` or `playAnimal`. Page titles are spoken by `SpeakTitle.tsx:9` on arrival.

**Privacy check.** I saw no spoken text that contains personal data. Board-game turns use "You" or "Player 2" (`board-games/seats.ts:20`).

**Hosting.** The app is a static export (`next.config.ts:4`) served as Workers static assets (`wrangler.jsonc:7-11`). A service worker precaches every page, the JS and the art at build time (`scripts/stamp-sw.mjs`). The current `out/` is about 10 MB. Workers allows 20,000 files on the Free plan and 25 MiB per file ([Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/)).

---

## 1. Web Speech API controls and what browsers really do

### 1a. What the spec allows

From the [W3C Web Speech API draft, 27 Oct 2026](https://webaudio.github.io/web-speech-api/), §4.2.4:
- **`text`**: "may be either plain text or a complete, well-formed SSML document … engines that do not support SSML … must strip away the tags they do not support". The spec also says text "may be limited to 32,767 characters".
- **`rate`**: "relative to the default rate for this voice … 2 is twice as fast, and 0.5 is half as fast. Values below 0.1 or above 10 are strictly disallowed, but … engines or specific voices may constrain the minimum and maximum rates further".
  - The spec gives **no words-per-minute meaning for 1.0**. Each voice's own default is the baseline.
- **`pitch`**: 0 to 2, where 1 is "the default pitch of the speech synthesis engine or specific voice".
- **`volume`**: 0 to 1.
- **`lang`**: a BCP 47 tag. If unset it defaults to the document's language.
- **`voice`**: if null, the user agent "must use a user agent default voice".
- **Voices**:
  - `getVoices()` "must return a SpeechSynthesisVoiceList of length zero" when the list isn't known yet.
  - `voiceschanged` fires when the list changes.
  - `localService` is true for voices from a local synthesiser and false for a remote service.
  - `default` is "true for at most one voice per language".
- **Queue**: `speak()` appends to a queue, and `cancel()` empties it and stops at once.
- **Error codes** include `not-allowed`, `voice-unavailable`, `interrupted` and `canceled`.
- The spec's own synthesis text says nothing about user gestures. That rule comes from browsers (see 1c).

### 1b. What each engine does with the app's values

Each engine converts `rate` and `pitch` differently. The table shows what the app's three speeds become. The values are read from source code; none were timed.

| Engine (source) | Mapping | `slower` 0.6 | `slow` 0.75 | `normal` 0.9 |
|---|---|---|---|---|
| **Safari / all iOS browsers** (WebKit [`PlatformSpeechSynthesizerCocoa.mm`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/cocoa/PlatformSpeechSynthesizerCocoa.mm) `mapSpeechRateToPlatformRate`) | Below 1, multiplied by `AVSpeechUtteranceDefaultSpeechRate` (0.5 on AVFoundation's 0–1 scale). Above 1, linear, and it overshoots the maximum past 2 ([WebKit bug 258587](https://bugs.webkit.org/show_bug.cgi?id=258587), open since June 2023) | AV rate 0.30 | 0.375 | 0.45 |
| **Chrome on Mac** ([`tts_mac.mm`](https://chromium.googlesource.com/chromium/src/+/main/content/browser/speech/tts_mac.mm)) | Same as WebKit below 1. Above 1, scales so that 4 reaches the maximum | 0.30 | 0.375 | 0.45 |
| **Chrome/Edge on Windows, Microsoft SAPI voices** ([`tts_win.cc`](https://chromium.googlesource.com/chromium/src/+/main/content/browser/speech/tts_win.cc)) | `SetRate(int(10·log10(rate)))`, an integer from −10 to 10. Each SAPI step multiplies speed by the 10th root of 3 (Microsoft's SetRate docs as quoted in Gecko's source) | step −2 ≈ **0.80×** | step −1 ≈ **0.90×** | step 0 = **1.00×** |
| **Firefox on Windows** (Gecko [`SapiService.cpp`](https://github.com/mozilla-firefox/firefox/blob/main/dom/media/webspeech/synth/windows/SapiService.cpp)) | `int(10·log10(rate)/log10(3))`, which matches SAPI's scale | step −4 ≈ 0.64× | step −2 ≈ 0.80× | step 0 = 1.00× |
| **Chrome on Linux** ([`tts_linux.cc`](https://chromium.googlesource.com/chromium/src/+/main/content/browser/speech/tts_linux.cc)) | Clamped to 0.334–3, then `100·log10(rate)/log10(3)` (speech-dispatcher −100..100) | −46 | −26 | −9 |
| **Chrome on Android** ([`TtsPlatformImpl.java`](https://github.com/chromium/chromium/blob/main/content/public/android/java/src/org/chromium/content/browser/TtsPlatformImpl.java)) | Passed straight to `TextToSpeech.setSpeechRate`, where "1.0 is the normal speech rate … 0.5 is half" ([Android docs](https://developer.android.com/reference/android/speech/tts/TextToSpeech#setSpeechRate(float))) | 0.6× | 0.75× | 0.9× |
| **Chrome desktop "Google …" voices** ([network speech extension](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/resources/network_speech_synthesis/mv3/tts_extension.js)) | `&speed=rate/2` and `&pitch=pitch/2` sent to `google.com/speech-api/v2/synthesize` | 0.30 | 0.375 | 0.45 |

**Pitch**
- **Apple and Chrome on Mac** pass `pitch` straight to `pitchMultiplier`, which Apple documents as 0.5–2.0 ([Apple](https://developer.apple.com/documentation/avfaudio/avspeechutterance/pitchmultiplier)). All four app styles fit in that range.
- **Android** passes it to `setPitch`.
- **SAPI (Chrome and Firefox)** wraps the text in `<pitch absmiddle="int(pitch·10−10)">` on a scale of −10 to 10 ([SAPI SPVPITCH](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/ms720500(v=vs.85))). The app's "natural" 1.05 becomes 0 (no change), "bright" +2, "deep" −1 and "squeaky" +6.
- **Edge's online "Natural" voices ignore pitch.** This comes from [Readium's cross-browser notes](https://readium.org/speech/docs/WebSpeech.html), a secondary source I could not check against Microsoft docs.

**What this means.** Chrome on Windows with a Microsoft voice can only tell three speed bands apart below 1.0, because the step is truncated toward zero:
- 0.80–1.0 all become 1.0×;
- 0.64–0.79 become about 0.90×;
- 0.50–0.63 become about 0.80×.

So "Normal" is full adult speed there, and the default "Slow" is only 10% slower. On Android and Apple the same 0.75 is much closer to a true 0.75×.

How AVFoundation's 0–1 rate scale maps to real speed is not documented. Chromium's comment measured 0.5 at about 80 s and 1.0 at about 20 s for one paragraph, so the scale is not linear. Whether 0.375 is "75% speed" on an iPad is therefore unverified.

### 1c. Real-world quirks

- **Voices load asynchronously.** The spec allows an empty list at first. WebKit now loads Apple voices with an async API and then fires `voiceschanged` (the `initializeVoiceList` code, with a comment that the sync fallback stays "until 26.3 is the minimum OS"). The parent page already listens for `voiceschanged` (`parent/page.tsx:37-42`), and so does the AudioManager (`AudioManager.ts:75`).
- **iOS needs a user gesture.** WebKit's `SpeechSynthesis::speak` silently returns, with no error event, until a call happens during a user gesture. After that the restriction is lifted ([`SpeechSynthesis.cpp`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/Modules/speech/SpeechSynthesis.cpp), lines 163-170). Chrome has thrown `not-allowed` without user activation since Chrome 71 ([Chrome 71 removals](https://developer.chrome.com/blog/chrome-71-deps-rems)). The app's silent unlock utterance handles both.
- **Chrome's ~15-second cutoff with Google network voices.** Long utterances stop with no `end` or `error` event. A PhET developer thread ([phetsims/utterance-queue#60](https://github.com/phetsims/utterance-queue/issues/60), Feb–May 2022) reproduced it with "Google US English" at about 15 s but not with Microsoft voices. It cites crbug 679437, which I couldn't open. The usual workaround is `pause()`/`resume()` every ~14 s, but that broke on Android in the same thread. The app's 40-character sentence split keeps utterances far below 15 s, so this is low risk today.
- **Chrome desktop's "Google" voices are remote.** The component extension declares them `"remote": true` and sends the text in the URL to Google ([manifest](https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/resources/network_speech_synthesis/mv3/manifest.json)). They fail offline, and the PWA is meant to work offline.
  - The app's +30 for "Google" (`voice.ts:74`) makes Chrome on Windows or Mac pick "Google UK English Female", the alphabetical winner of the Google voices.
  - Offline, that costs a 3-second silent wait before the watchdog falls back (`AudioManager.ts:248-250`).
- **Android Chrome lists languages, not voices.** It builds the list from `Locale.getAvailableLocales()` filtered by `isLanguageAvailable`. Each entry is named "English United States" and so on. When speaking, it only calls `setLanguage`, never `setVoice` (`TtsPlatformImpl.java` lines 150-200 and 218-240).
  - The system engine's voice for that language is what plays. The parent chooses it in Android Settings → Accessibility → Text-to-speech output ([Google help](https://support.google.com/accessibility/android/answer/6006983)).
  - The app's scoring ties "English United Kingdom" and "English United States" at +10, and the alphabetical tie-break then **picks the UK voice** for everyone on Android.
- **Safari reports `default: true` for every voice and `localService: true` for all.** WebKit creates each voice with `/* localService */ true, /* isDefault */ true` and only includes `isSystemVoice` voices (`appendVoices`). Third-party voices and Personal Voice are not exposed. Readium reports the same `default` behaviour.
- **Apple lists voices that aren't downloaded.** They play silence while reporting normal start and end events (the repo's own finding in `032a89b` and `65dea84`). Apple developer threads report voice lists that change between iOS versions:
  - compact Spanish voices vanished from Safari in iOS 18 ([thread 764438](https://developer.apple.com/forums/thread/764438));
  - in iOS 26, `AVSpeechSynthesisVoice(language:)` stopped returning the voice chosen in Spoken Content for third-party voices. An Apple DTS engineer acknowledged it as FB20271264 ([thread 804648](https://developer.apple.com/forums/thread/804648), Oct 2025).
- **Edge on macOS** shows only 18 natural voices until one utterance has been spoken. **Edge on Android** returns an empty voice list ([Readium](https://readium.org/speech/docs/WebSpeech.html), secondary).

---

## 2. Better-sounding voices on device

**iPad and iPhone (all iOS browsers use WebKit)**
- Apple has three voice quality tiers: default (compact), Enhanced and Premium. Enhanced and Premium are "voice[s] that you must download to use" ([Enhanced](https://developer.apple.com/documentation/avfaudio/avspeechsynthesisvoicequality/enhanced), [Premium](https://developer.apple.com/documentation/avfaudio/avspeechsynthesisvoicequality/premium), iOS 16+). Apple says Enhanced voices "can be 100 MB or larger" and download over Wi-Fi from Settings → Accessibility → Spoken Content → Voices ([Apple support, Mar 2025](https://support.apple.com/en-us/111798)). Newer iPadOS versions may call this menu "Read & Speak".
- **Siri voices are not available** to third-party apps or the Web Speech API. This is consistent across developer threads ([682438](https://developer.apple.com/forums/thread/682438)) and Readium. I found no Apple doc that says so outright.
- **Which voice plays when the page doesn't choose one:** WebKit falls back to `voiceWithLanguage(lang)`, the "default voice" for that language.
  - On iOS 18 that followed the parent's Spoken Content choice. On iOS 26 it can return Samantha regardless (thread 804648).
  - So the reliable route is: **download an Enhanced or Premium English voice in Settings, then pick it in the app's Voice list and press Test.** The app's parent-pick path already allows this (`voice.ts:108-111`).
- **Voice names change between iOS releases, but `voiceURI` shows the quality tier.** It looks like `com.apple.voice.premium.en-US.Ava`, `com.apple.voice.enhanced.…` or `com.apple.voice.compact.…`, plus `com.apple.eloquence.…` and the novelty set (`voice.test.ts:40-41`; forum 764438).

**Mac**
- Safari uses the same AVFoundation voices as iOS.
- Chrome on Mac uses `AVSpeechSynthesisVoice.speechVoices` (`tts_mac.mm`) and also adds the remote Google voices.

**Android tablets**
- The voice is whatever the system engine uses for the language. Engines vary by maker, and Google's engine is often the default ([Google help](https://support.google.com/accessibility/android/answer/6006983)).
- The app can't pick a voice within a language. Only the parent can, in the engine's settings.
- Readium notes that Android voices "may take up to a minute for the first utterance" and that names are localised.

**Windows**
- **Chrome** offers the built-in SAPI voices (Microsoft David, Zira, Mark: older, more robotic) and the remote Google voices.
- **Edge** adds "Microsoft … Online (Natural)" voices. These are cloud neural voices from Azure that "web-based applications that use the SpeechSynthesis API can use" unless an admin policy turns them off ([Edge policy ConfigureOnlineTextToSpeech](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech); [Edge blog, Aug 2019](https://blogs.windows.com/msedgedev/2019/08/14/cloud-powered-voices-microsoft-edge-chromium/)). They are the most natural voices available to a web page on Windows, but they are online-only and send the text to Microsoft.

**Chromebooks**
- Readium lists four voice sets: ChromeOS, Android, Natural (works offline once installed) and eSpeak (to avoid). I couldn't confirm their names from Google.

### Picking the best voice in code

Suggested order. It replaces the name-based score in `voice.ts:69-80` and keeps the silent-voice watchdog:
1. The parent's pick (unchanged).
2. **Local voices first** (`localService === true`). This keeps speech working offline and keeps text on the device. Only consider remote voices (Edge Natural, Chrome Google) when `navigator.onLine` is true, and rank them below good local voices, or make them opt-in.
3. **On Apple, rank by `voiceURI` tier** (premium > enhanced > compact). Because a listed Premium voice may not be downloaded, keep automatic mode on the system default (today's behaviour). Add a one-time "try the better voice" button in the parent dashboard that plays the sample with the best Premium or Enhanced voice and asks "Did you hear it?". Store the answer.
4. **Break ties by the device language** (`navigator.language`, for example en-US over en-GB), not alphabetically. This fixes the Android UK default and the arbitrary first-alphabetical choice among Edge's Natural voices.
5. Keep the novelty blacklist. Add `eloquence` and `espeak`, which Readium flags as low quality.

---

## 3. SSML and finer modulation

**No browser applies SSML prosody through `speechSynthesis`.**
- **Chrome desktop (Windows, Mac, Linux)** runs `StripSSML`. If the text contains `<?xml` and the root element is `<speak>`, it parses it out of process and keeps only the text. Otherwise the text is passed on as-is ([`tts_controller_impl.cc`](https://chromium.googlesource.com/chromium/src/+/main/content/browser/speech/tts_controller_impl.cc), lines 793-837).
  - On Windows, Chrome then removes any XML and adds only its own `<pitch>` tag. Its comment reads "TODO … convert SSML to SAPI xml. crbug.com/88072".
  - On Mac, a TODO (crbug 40273591) notes that AVFoundation's SSML initialiser is unused.
- **Safari** sends plain text with `speechUtteranceWithString:` (`PlatformSpeechSynthesizerCocoa.mm`). This is despite AVFoundation having had [`init(ssmlRepresentation:)`](https://developer.apple.com/documentation/avfaudio/avspeechutterance/init(ssmlrepresentation:)-8zam9) since iOS 16 and macOS 13.
  - [WebKit bug 158387 "Support SSML"](https://bugs.webkit.org/show_bug.cgi?id=158387) has been open since 2016.
  - [Bug 122208](https://bugs.webkit.org/show_bug.cgi?id=122208) records that WebKit **speaks the markup aloud** instead of stripping it.
- **Firefox on Windows** escapes `&`, `<` and `>` before calling SAPI (`SapiService.cpp` lines 364-389), so tags would also be read aloud. [Bugzilla 1425523](https://bugzilla.mozilla.org/show_bug.cgi?id=1425523) "Implement SSML parsing" is still open.

So sending SSML would make Safari say "less than speak greater than". **Don't send SSML.**

**What does work:**
- **Separate utterances.** Each queued utterance ends a sentence, and the engine leaves its own gap. The app already does this for lines over 40 characters. The gap's length depends on the engine and I didn't measure it.
- **A timed gap the app controls.** Instead of queuing every chunk at once (`AudioManager.ts:202`), speak the next chunk from the previous chunk's `onend` after a `setTimeout` (for example, 300 ms for toddlers and 150 ms for older children). This also lets a pause go before the key word ("Find the … red one"). The existing `speechGen` counter already cancels stale timers.
- **Punctuation.** Commas and full stops make most engines pause and drop the pitch at the end of a phrase. Writing toddler prompts as short sentences ("Pop the balloon. The red one!") helps every engine. Nothing guarantees how long these pauses are.
- **Shorter lines.** Fernald et al. found shorter utterances and longer pauses in speech to infants across six languages ([J Child Lang 1989](https://www.cambridge.org/core/product/09F89ED04E6663BBA843BE25FB8E9588), abstract). Splitting at commas as well as full stops, for the toddler section only, copies that.
- **Rate per chunk.** `rate` is set per utterance, so a key word can be its own slightly slower chunk. This is easy to overdo: rate jumps between chunks sound mechanical.

---

## 4. Alternatives to on-device speech

**How much there is to speak.** I counted the app's spoken strings with a scratch script:
- about **430 fixed lines** (literal `speak(...)` strings plus `say`, `prompt` and `title` fields), about **12,500 characters**;
- about 100 template calls (`` `Pop the ${name}` ``);
- about 90 calls that speak a variable.

Most templates fill in from finite data sets (animals, colours, numbers, letters), so the spoken set is countable, even if it is several times larger once expanded. My estimate is 15-20 minutes of audio for the fixed lines. At 32 kbps mono that is about **4-5 MB per voice per speed**. This is an estimate, not measured.

### 4a. Recorded human voice

- **Quality:** the best, and the warmest by far for 2-8 year olds. Drager et al. found preschoolers understand synthesised speech less well than adults do ([2006](https://pubs.asha.org/doi/10.1044/1058-0360(2006/015)); [2010 review](https://pubs.asha.org/doi/10.1044/1058-0360(2010/09-0024)), abstracts).
- **Control:** whatever the voice actor does. Speed changes afterwards via `playbackRate` with `preservesPitch` (on by default, [MDN](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/preservesPitch)). Howler only uses a media element in `html5: true` mode.
- **Cost:** an actor's time plus editing, or a parent recording at home. You need a written release or buy-out.
- **Weak spots:** every new line needs a new recording session, and template lines need careful splicing ("That is the" + "letter M"), which can sound choppy.

### 4b. Pre-generated at build time with a cloud neural voice

| Vendor | Kid-friendly options | Speed / pitch / SSML | Price (seen 28 Nov 2026) | Terms that matter |
|---|---|---|---|---|
| **Amazon Polly** | **Child voices:** en-US Ivy (female child), Justin and Kevin (male child), all Neural ([voice list](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html)) | SSML `<break>`, `<s>`, `<p>` fully supported; `<prosody>` partial on Neural; `<emphasis>` not on Neural ([tags](https://docs.aws.amazon.com/polly/latest/dg/supportedtags.html)) | Neural $16 per 1M characters, 1M free per month for the first 12 months; Standard $4 per 1M ([pricing](https://aws.amazon.com/polly/pricing/)) | Pricing page: "you can cache and replay Amazon Polly's generated speech at no additional cost". Output "is Your Content" (AWS Service Terms 50.2, updated 23 Nov 2026). The COPPA clause in §50 applies to Lex only. §50 also lets AWS use AI content to improve its services (I didn't check the opt-out mechanism); app strings contain no personal data |
| **Azure AI Speech** | **Child voices:** en-US-AnaNeural, en-GB-MaisieNeural ([language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts), 18 Nov 2026). Styles such as `cheerful`, `friendly`, `gentle` and roles `Girl`/`Boy` on some voices ([SSML voice](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-voice)) | Full SSML. `prosody rate` 0.5–2× (`x-slow` = 0.5, `slow` = 0.64); pitch 0.5–1.5× | Neural free tier: 0.5M characters per month; paid prices not visible on the page ("$-") ([pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)) | Microsoft's [disclosure guidelines](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/speech-service/text-to-speech/concepts-disclosure-guidelines) ask you to tell listeners the voice is synthetic, more strongly for frequent, long-term listening |
| **Google Cloud TTS** | No voice marked as a child. Chirp 3: HD has 30 voices ([Chirp 3 HD](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)) | Chirp 3 HD: `speaking_rate` 0.25–2.0, `[pause short]` / `[pause long]` markup, SSML subset (Preview). Older voices: pitch ±20 semitones ([AudioConfig](https://docs.cloud.google.com/text-to-speech/docs/reference/rest/v1/AudioConfig)) | Chirp 3 HD $30 per 1M, first 1M free per month; Neural2 $16 per 1M; Standard $4 per 1M. Gemini TTS (Preview) is priced per token, and the price doubles on 1 Jan 2027 ([pricing](https://cloud.google.com/text-to-speech/pricing)) | Service Terms (24 Nov 2026) bar using output to build competing models. I found no clause about storing or shipping the audio either way |
| **ElevenLabs** | Large voice library and voice design; no first-party child voices checked | Model-dependent; not checked in depth | Free 10k credits per month; Starter $6; Creator $22; Pro $99 per month; 1 credit = 1 character ([pricing](https://elevenlabs.io/pricing), Black Friday prices until 1 Dec 2026) | Free plan is **non-commercial only**; account holder must be 18+; you keep the rights to Output ([terms, 9 Oct 2026](https://elevenlabs.io/terms-of-use)) |
| **OpenAI TTS** | 13 voices; `gpt-4o-mini-tts` takes plain-language `instructions` ("speak slowly and warmly to a 4-year-old") ([guide](https://developers.openai.com/api/docs/guides/text-to-speech)) | Tone, speed and accent are set by prompt rather than SSML | Not visible on the pages I could load | Usage policy requires "a clear disclosure to end users that the TTS voice they are hearing is AI-generated". `tts-1`, `tts-1-hd` and `gpt-4o-mini-tts` shut down on **6 Jan 2027** |

**Fit with this app.** All five fit: generate at build time, write MP3/AAC files into `public/voice/`, and serve them as static assets. At 12,500 characters the fixed lines cost $0 on Polly's, Google's or Azure's free tiers, and well under $1 at list price. The text sent is the app's own strings, never a child's input, so the runtime privacy model doesn't change. Choosing between them is a listening job. My bets for a test would be:
- Polly Ivy or Kevin (a child voice, with explicit permission to cache);
- Azure Ana, or an adult voice with the `cheerful` or `gentle` style;
- Google Chirp 3 HD (realism, with pause markup).

### 4c. Pre-generated at build time with an open-source model

- **Kokoro-82M**
  - **Licence:** Apache-2.0 weights ([model card](https://huggingface.co/hexgrad/Kokoro-82M)). Training data was public domain, permissive and CC BY, but also included "synthetic audio from closed TTS models by large providers". Some providers' terms forbid that, which is a lineage question worth knowing about.
  - **Voices:** the best English voices by the authors' own grades are `af_heart` (A) and `af_bella` (A−) ([VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)).
  - **Speed:** set with the `speed` option ([kokoro-js 1.2.1 types](https://unpkg.com/kokoro-js@1.2.1/types/kokoro.d.ts)). No SSML.
  - **Known weakness:** the authors warn of "weakness on short utterances, especially less than 10-20 tokens". That is a real problem for lines like "Tap anywhere!". The mitigation is to generate in context and trim, or to bundle short lines together.
  - **Running it:** runs in Node at build time, free.
- **Piper**
  - **Licence:** the original repo (MIT) was archived in 2025. Its successor, [OHF-Voice/piper1-gpl](https://github.com/OHF-Voice/piper1-gpl), is GPL-3.0 because it embeds espeak-ng. Using it at build time is fine; shipping the engine in the app would raise GPL questions.
  - **Voice licences vary per voice**, and Piper itself makes "no license grant … over voice models" ([LICENSING.md](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md)). For example:
    - `en_US-lessac` is trained on Blizzard 2013 data, which is **research-only**, "excluding … any commercial purpose" ([licence](https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html));
    - `libritts_r` is fine-tuned from lessac;
    - `hfc_female` is CC BY-NC-SA;
    - `ljspeech` and `cori` list public-domain datasets.
  - **Speed:** Piper has `length_scale` (2.0 = twice as slow) and `--sentence-silence`.
  - **Quality:** a step below Kokoro and the cloud neural voices, by general reputation. I didn't listen.

### 4d. A TTS model running in the browser

- **Kokoro via kokoro-js and transformers.js** (Apache-2.0, WASM or WebGPU).
  - **Download:** the ONNX files are 86 MB (`q8f16`), 92 MB (`quantized`), 163 MB (`fp16`) and 325 MB (`fp32`), plus about 0.5 MB per voice ([HF file list](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/onnx)). The authors recommend fp32 for WebGPU.
  - **Licence:** its `phonemizer` dependency is labelled Apache-2.0 but is a wrapper "using eSpeak NG", which is GPL-3.0. Check this before shipping it.
- **Piper in WASM:** for example via sherpa-onnx (Apache-2.0). Medium voices are 63 MB each.
- **Fit:** poor for this app.
  - The download is 10-30 times the whole current app and would have to be cached for offline use.
  - Generation on a low-end tablet's CPU adds a delay before each line; I didn't measure it.
  - iOS memory limits make WebGPU fp32 models a risk.
  - Kokoro's short-line weakness remains.
  - Its only advantage over 4b is dynamic text, and device TTS already covers that.

---

## 5. What speech rate suits children aged 2-8

| Finding | Source | Strength |
|---|---|---|
| In six languages, parents' speech to preverbal infants had shorter utterances and longer pauses, and mothers used a wider pitch range | [Fernald et al. 1989](https://www.cambridge.org/core/product/09F89ED04E6663BBA843BE25FB8E9588) (abstract only) | Strong for infants, cross-language; not about ages 2-8 |
| 19-month-olds recognised words faster and more accurately at typical IDS rate (**1.94 syllables/s**) than at double speed (3.88 syllables/s). Widening pitch range had **no** effect | [Song, Demuth & Morgan 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2921436), full text | Moderate: one lab experiment, n = 16 |
| German mothers spoke to newborns at 4.2 syllables/s, against 5.8 to adults | Cited inside Song et al. 2010; original not read | Secondary |
| A slower IDS rate at 7 months correlated with vocabulary at age 2 | [Raneri et al. 2020](https://www.cambridge.org/core/journals/journal-of-child-language/article/change-in-maternal-speech-rate-to-preverbal-infants-over-the-first-two-years-of-life/F729D7983EB712788E1063505215EAB5), abstract | Correlational |
| Slowing isn't universal: only 7 of 19 Mandarin-speaking mothers slowed down for their 24-month-olds, and child-directed speech was *faster* in longer utterances (but had fewer pauses and fillers) | [Han, Yang & Gu, Speech Prosody 2024](https://discovery.ucl.ac.uk/10199390/1/han24_speechprosody.pdf), full text | Moderate; one language |
| Speech slowed by 25% helped children with language impairment understand sentences, with no effect on typically developing peers | [Montgomery 2004](https://benjamins.com/online/ebop/publications/40417), abstract | Moderate; school-age; the exact ages are not confirmed by me |
| Children aged 3-5 understand synthesised speech less well than adults do | [Drager et al. 2006](https://pubs.asha.org/doi/10.1044/1058-0360(2006/015)), [2010 review](https://pubs.asha.org/doi/10.1044/1058-0360(2010/09-0024)), abstracts | Moderate; mostly older synthesisers (DECtalk era) |
| Adults in English phone conversation speak at about 150-190 words per minute, depending on topic | [Yuan, Liberman & Cieri 2006 slides](https://www.ldc.upenn.edu/sites/default/files/interspeech2006-towards-integrated-understanding-slides.pdf) | Good, as an adult baseline |
| "Children process about 124 wpm" (the Mr Rogers figure) | Wichita State press items only | **Unverified**; don't rely on it |

**What this means for `rate`** (my inference, not tested):
- **For ages 2-4, slower speech plus clear pauses is the best-supported change.** Song et al.'s typical IDS rate of about 2 syllables/s is far below adult conversation (roughly 4-6 syllables/s).
- **For ages 6-8, near-normal speed is fine** for typical children, but slowing still helps a child with a language difficulty. Montgomery's study supports giving parents a slider rather than one fixed slow rate.
- **A pitch lift isn't what helps.** Song et al. found pitch range made no difference, and big pitch multipliers make synthetic voices sound more artificial. Keep "natural" near 1.0. Treat "squeaky" as a toy, not a teaching voice.
- **`rate` can't be turned into words per minute**, because each voice has its own default speed (spec §4.2.4). Measure instead: in a dev-only page, time `onstart` to `onend` for a fixed 30-word sentence at rates 0.6-1.0 on each target device, and choose the defaults from that. As starting points: about 100-120 wpm for toddlers, about 130-150 wpm for the "advanced" section. These are inferred, weak evidence.
- **Synthetic speech is harder for young children than human speech.** This favours recorded or pre-generated neural audio for the toddler section first.

---

## 6. Recommendations

### Stage 1: quick wins with today's code (about a day in total, no size cost)

1. **Replace the three speed buttons with a slider (0.5–1.0, step 0.05) and set defaults by age group.** For example, 0.7 for toddler, 0.8 for early learning and 0.9 for advanced, using the age choice from `age-pref.ts`. Keep the sample-on-change behaviour. *About 2 h.*
2. **Correct the rate for Windows SAPI voices.** When the chosen voice is local and its name starts with "Microsoft" without "Online", send `m^(1/log10 3) ≈ m^2.1` instead of `m`. Chrome's `10·log10` mapping then lands on the SAPI step the slider means. This is a pure function, so it can be tested in `voice.test.ts`. *About 1 h. Low priority, because tablets aren't on Windows.*
3. **Change the automatic voice order** as described in §2:
   - local first;
   - remote only when online;
   - Apple ranked by `voiceURI` tier;
   - ties broken by `navigator.language`;
   - `eloquence` and `espeak` added to the blacklist.
   - Drop the blanket +30 for "Google" (`voice.ts:74`). It picks a remote voice that is silent offline.
   - *About 2 h, plus tests.*
4. **Add pauses the app controls.** Speak each chunk from the previous chunk's `onend` plus a gap (300 ms for toddler, 150 ms otherwise). For toddler pages, also split at commas and lower the 40-character threshold (`voice.ts:54`). *About 2 h. Check the `speakWhenQuiet` and cancel interplay against the existing tests.*
5. **Add a parent help line under the Voice card, by platform.**
   - **iPad/iPhone:** "Settings → Accessibility → Spoken Content (or Read & Speak) → Voices → English → download an *Enhanced* or *Premium* voice, then choose it below and tap Test."
   - **Android:** "Settings → Accessibility → Text-to-speech output: choose the engine and install voice data."
   - **Windows:** "Edge offers more natural online voices."
   - Add a "Did you hear the sample?" check so that a picked Apple voice that plays silence is caught. The watchdog can't detect it (`65dea84`). *About 1 h.*
6. **Keep "natural" pitch at 1.0–1.05 and leave the other styles as fun options.** No change is needed, but don't raise the default pitch.

### Stage 2: pre-generated clips for fixed lines (2-3 days, about 4-5 MB per voice per speed)

- **The build step.** Add a build script, like `scripts/fetch-art.mjs`, that:
  - collects every fixed spoken string (a `say()` helper or a lint rule makes them easy to find);
  - normalises them (`speechChunks` style);
  - hashes each one;
  - synthesises once per voice and speed with the chosen vendor;
  - writes `public/voice/<hash>.mp3` and a `manifest.json`.
- **At runtime**, `AudioManager.speak` looks the text up in the manifest:
  - hit: play the clip (Howler, `html5: true`, so `playbackRate` with `preservesPitch` can adjust between pre-made speeds);
  - miss: fall back to `speechSynthesis` exactly as today.
- **Generate two speeds** (for example toddler-slow and normal) rather than stretching one.
- **Cost:** $0 on the free tiers listed in §4b for about 12,500 characters. Re-synthesis is needed only for changed lines, because files are keyed by hash.
- **Offline:**
  - either add the clips to the service-worker precache (the precache would grow from about 10 MB to about 15-20 MB);
  - or cache each clip the first time it plays, which keeps the first install light.
- **Vendor choice:** run a listening test with 2-3 children on Polly Ivy or Kevin, Azure Ana (or an adult voice with the `gentle` style), and Google Chirp 3 HD. Kokoro `af_heart` is a free fallback once its short-line weakness is handled.
- **Privacy:** synthesis happens at build time from the app's own strings, so no child data is involved and nothing is called at runtime. Still:
  - follow Microsoft's and OpenAI's disclosure guidance with one line in the parent dashboard ("The app's voice is computer-generated");
  - if using Polly, look into AWS's opt-out from AI-content use (§50; I didn't verify how it works).
- **Extend to templates:** expand the finite data sets (animal names, colours, numbers 0-100, letters) into whole sentences so that nothing has to be spliced. This may be 3-5 times the fixed set; count it before committing.

### Stage 3: the bigger option (1-2 weeks plus recording time)

- **Record the toddler section's lines with a human voice:** titles, praise, "Tap the …" prompts, animal sounds, numbers and letters. Use pre-generated neural clips (Stage 2) for the long tail and device TTS only for text that is truly dynamic.
  - This gives the most child-friendly result for the age group the evidence most supports.
  - It needs a recording workflow, a release from the voice actor, and re-recording whenever copy changes.
- **Not recommended:** an in-browser neural model (§4d). It means 86-325 MB, latency on tablets, iOS memory risk, and licence questions, for little gain over Stage 2.
- **Not recommended:** live calls to a cloud TTS API at runtime. They would send play-time text to a third party, break offline play, and need an API key behind a Worker. The static-export design (`next.config.ts`) has no place for one.

---

## Next steps (prioritised)

| # | Action | Where | Value | Effort |
|---|---|---|---|---|
| 1 | Parent help text for downloading Enhanced/Premium voices (iPad) and setting the TTS engine (Android), plus a "did you hear it?" check | `parent/page.tsx:169-204` | High: likely the cheapest fix for "robotic" on iPad | 1 h |
| 2 | Speed slider with defaults by age group | `voice.ts:6-29`, `parent/page.tsx:177-182`, `age-pref.ts` | High | 2 h |
| 3 | Timed gaps between chunks; split at commas on toddler pages | `voice.ts:51-59`, `AudioManager.ts:193-210` | High for ages 2-4 | 2 h |
| 4 | Voice order: local first, remote only online, Apple tier by `voiceURI`, ties by `navigator.language` | `voice.ts:69-114`, `voice.test.ts` | Medium-high: fixes offline silence and the Android UK default | 2 h |
| 5 | Listening test: Polly Ivy/Kevin, Azure Ana or styled adult, Chirp 3 HD, Kokoro af_heart, with 2-3 children | none (scratch script) | High: decides Stage 2 | ½ day |
| 6 | Build-time clips for fixed lines, manifest lookup, TTS fallback | new `scripts/voice-clips.mjs`, `AudioManager.ts:149-155`, `stamp-sw.mjs` | High: the real fix for "robotic" | 2-3 days |
| 7 | Dev page that times speech per device to calibrate rates | new dev-only route | Medium | 1 h |
| 8 | Windows SAPI rate correction | `voice.ts` (pure function) | Low (desktop only) | 1 h |
| 9 | Expand templates from finite data sets into clips | data files + Stage 2 script | Medium | 1-2 days |
| 10 | Human recordings for toddler core lines | `public/voice/` | High for 2-4, costs money | 1-2 weeks |
| – | Not recommended: SSML in `speechSynthesis`, in-browser neural TTS, runtime cloud TTS calls | | | |
