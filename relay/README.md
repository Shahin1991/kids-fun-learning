# Two-device relay

Lets two children play the Play Together board games (Tic Tac Toe, Connect 4, Snakes & Ladders, Ludo, Uno) on two devices. A Cloudflare Worker gives each room (a game plus a four-picture code, or a ten-character invite for a friend far away) its own Durable Object, which holds at most two WebSockets and passes every message from one to the other. It stores nothing and never logs message contents.

## Deploy

1. Deploy the app first (`npm run deploy` in the root, which builds the static site and serves `out/` from a Worker), and note its address, e.g. `https://kids-learning-hub.<your-subdomain>.workers.dev`.
2. In this folder: `npm install`, then `npx wrangler login` (a free Cloudflare account is enough).
3. In `wrangler.jsonc`, set `ALLOWED_ORIGINS` to the app's address exactly, with no trailing slash.
4. `npx wrangler deploy`, and note the address it prints (`https://kids-relay.<your-subdomain>.workers.dev`).
5. In the root, put `NEXT_PUBLIC_RELAY_URL=wss://kids-relay.<your-subdomain>.workers.dev` in `.env.production.local` (it is read at build time), then `npm run deploy` again.
6. In the app's parent dashboard, turn on **Play with another device**.

Wrangler 4.156 (the root) needs Node.js 22 or newer.

Without `NEXT_PUBLIC_RELAY_URL` the app hides two-device play entirely.

## Develop

`npm run dev` starts the relay on `http://localhost:8787`. Run the app with `NEXT_PUBLIC_RELAY_URL=ws://localhost:8787 npm run dev`, turn the parent switch on, and open a game in two browser tabs. The join rules in `src/rules.ts` are tested with the app's tests (`npm test` in the root).
