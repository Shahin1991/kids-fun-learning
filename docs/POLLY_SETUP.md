# Amazon Polly: steps to pre-generate the app's voice clips (November 2026)

How to replace the robotic device voice with pre-made Amazon Polly audio for the app's fixed spoken lines. This is Stage 2 of the plan in `docs/VOICE_RESEARCH.md` (see that file's sections 4b and 6 for why Polly, the sources, and the alternatives).

The clips are made once, on a developer's computer, from the app's own text. The app never calls Amazon while a child plays, works offline, and sends no child data anywhere.

## Status

| Step | Who | Done |
|---|---|---|
| 1. AWS account and budget alert | Owner | ☑ |
| 2. Listening test with children | Owner | ☑ |
| 3. Restricted access key on the dev machine | Owner | ☑ |
| 4. AI-content opt-out (optional) | Owner | ☐ |
| 5. Clip-generation script | Code | ☑ |
| 6. App plays clips, falls back to device voice | Code | ☑ |
| 7. "Computer-generated voice" note for parents | Code | ☑ |

## 1. AWS account and budget

- Sign up at aws.amazon.com.
- **Billing → Budgets**: set a $1 alert so a mistake can't run up a bill.
- **Cost.** About 1,840 sentences at two speeds, about 64,000 characters: roughly $1 at $16 per 1M neural characters if everything is made at once ([pricing](https://aws.amazon.com/polly/pricing/), as read November 2026). Free credits or the free allowance may cover it; check what your account offers. Later runs only make changed sentences.
- The pricing page says "you can cache and replay Amazon Polly's generated speech at no additional cost", so committing the MP3s and shipping them is allowed.

## 2. Listening test (no code)

- **Amazon Polly console**, region **US East (N. Virginia)** (`us-east-1`, full voice list).
- Engine **Neural**. Child voices ([voice list](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html)):
  - **Ivy**: en-US, girl
  - **Justin**: en-US, boy
  - **Kevin**: en-US, boy
- Paste real lines from the app. Switch input to SSML to try slower speech and pauses:
  ```xml
  <speak><prosody rate="85%">Tap the red apple!</prosody><break time="300ms"/>Well done!</speak>
  ```
- SSML on Neural ([supported tags](https://docs.aws.amazon.com/polly/latest/dg/supportedtags.html)): `<break>`, `<s>`, `<p>` work; `<prosody>` is partial; `<emphasis>` is not supported.
- Download a few MP3s and play them to 2-3 children. Record the chosen voice and rate(s) here:
  - Voice: **Justin**  Toddler rate: **80%**  Normal rate: **90%**

## 3. Restricted access key

- **IAM → Users → Create user**, e.g. `polly-builder`, with only this inline policy:
  ```json
  {
    "Version": "2012-10-17",
    "Statement": [{ "Effect": "Allow", "Action": "polly:SynthesizeSpeech", "Resource": "*" }]
  }
  ```
- Create an access key for that user.
- Install the AWS CLI if needed (`brew install awscli`, or AWS's `AWSCLIV2.pkg` installer if Homebrew complains about Xcode), then run `aws configure --profile polly` yourself and paste the key there.
- The key stays in `~/.aws/` on the dev machine. Never commit it, never put it in `wrangler.jsonc` or the deployed app.

## 4. AI-content opt-out (optional)

AWS Service Terms §50 let AWS use AI-service content to improve its services. AWS Organizations has an "AI services opt-out policy" for this. `VOICE_RESEARCH.md` did not verify the exact steps; check the AWS docs before relying on it. The text sent is only the app's own fixed lines, never anything a child types.

## 5. Clip-generation script

`scripts/voice-clips.mjs`, run when spoken wording changes. It uses the AWS CLI (no SDK dependency).

```sh
npm run voice -- --dry-run   # count sentences and characters, call nothing
npm run voice                # make missing clips, delete unused ones
```

- Reads the source with the TypeScript compiler: strings passed to `speak*`, spoken data fields (`say`, `fact`, `title`, …), whole sentences elsewhere, plus numbers 0-144 and the letter lines.
- One clip per **sentence** per speed: `public/voice/<80|90>/<hash>.mp3`, listed in `src/lib/audio/clip-manifest.json`. Commit both.
- Voice and speeds are set in `src/lib/audio/clips.ts`.
- Uses the `polly` AWS profile (override with `AWS_PROFILE`). Builds and deploys need no AWS access.

## 6. App playback

- `AudioManager.speak` plays clips when **every** sentence of a line has one; otherwise the device voice says the whole line.
- Speed: "Extra slow" uses 80%, "Normal" 90%, and "Slow" (the default) uses 80% under `/toddler` and in the books (`/early-learning/books`), and 90% elsewhere.
- Picking a device voice or a style other than "Natural" on the parent page uses the device voice.
- A clip that fails to load falls back to the device voice.
- Offline: clips are not downloaded up front (35 MB). `public/sw.js` saves each one the first time it plays, in a cache that survives app updates. A line not heard yet uses the device voice when offline.
- If clips are re-recorded without their words changing, delete the old files first and rename `VOICE_CACHE` in `public/sw.js`; browsers also keep `/voice/*` for a year, so changing the file names is safer.
- In development, lines without a clip are logged in the browser console as `[voice] no clip for:`.

## 7. Parent note

Added to the Voice card in `src/app/parent/page.tsx`.

## Not covered yet

Lines built from templates (names, scores, sums, for example `` `You crossed safely to ${place.name}!` ``) still use the device voice, so some screens mix the two voices between lines. To cover one, add its possible sentences to the "small fixed sets" part of the script; use the dev console log to find the most common ones.
