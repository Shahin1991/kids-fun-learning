# Two-device relay

Lets two children play the Play Together board games (Tic Tac Toe, Connect 4, Snakes & Ladders, Ludo, Uno) on two devices. A Cloudflare Worker gives each room (a game plus a four-picture code, or a ten-character invite for a friend far away) its own Durable Object, which holds at most two WebSockets and passes every message from one to the other. It stores nothing and never logs message contents.

## Deploy

1. `npm install` in this folder, then `npx wrangler login` (a free Cloudflare account is enough).
2. In `wrangler.toml`, set `ALLOWED_ORIGINS` to the site's address, e.g. `https://kids-learning-hub.pages.dev`.
3. `npx wrangler deploy`, and note the address it prints (`https://kids-relay.<your-subdomain>.workers.dev`).
4. In the Cloudflare Pages project for the app, add the build variable `NEXT_PUBLIC_RELAY_URL=wss://kids-relay.<your-subdomain>.workers.dev`, then redeploy the site.
5. In the app's parent dashboard, turn on **Play with another device**.

Without `NEXT_PUBLIC_RELAY_URL` the app hides two-device play entirely.

## Develop

`npm run dev` starts the relay on `http://localhost:8787`. Run the app with `NEXT_PUBLIC_RELAY_URL=ws://localhost:8787 npm run dev`, turn the parent switch on, and open a game in two browser tabs. The join rules in `src/rules.ts` are tested with the app's tests (`npm test` in the root).
