# Kids Learning Hub

Offline-first learning games for children aged 2-8 (toddler, early learning, advanced and "others"), built as a static Next.js PWA and served from a Cloudflare Worker.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm test
```

This project uses a newer Next.js than most training data covers. Read `node_modules/next/dist/docs/` before changing framework-level code (see `AGENTS.md`).

## Build and deploy

```bash
npm run build      # static export to out/, then stamps sw.js with a build id
npm run preview    # build + wrangler dev
npm run deploy     # build + wrangler deploy
```

Wrangler needs Node 22 or newer (`nvm use 22`). The optional two-device relay lives in `relay/` with its own Worker config.

## Privacy

Everything a child does (progress, stars, settings, the parent PIN hash) stays in the browser's own storage on that device. There are no accounts, ads or third-party analytics. The in-app policy is at `/privacy`.

## Docs

`docs/` holds design notes, reviews and research. Start with `docs/ROADMAP.md`; the polish checklist is `docs/POLISH_TO_VERIFY.md`.
