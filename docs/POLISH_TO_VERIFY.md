# Polish recommendations: to verify (December 2026)

Source: `docs/POLISH_RESEARCH.md` (written by a research agent from reading files only). **Nothing here has been confirmed in the running app.** The agent did not run the app, Lighthouse or a screen reader. Check each item before acting on it, then tick it off or delete it.

Status key: `[ ]` not verified · `[~]` implemented, still to verify in a browser · `[x]` verified

## Sources the agent could not read (claims depending on them are unverified)

- [ ] COPPA rule text and the 2025 amendments (ecfr.gov, federalregister.gov redirected)
- [ ] ICO Children's Code (403)
- [ ] Apple HIG pages (no body text)
- [ ] Material guidelines (no body text)
- [ ] Google Play "Designed for Families" page (404)
- [ ] What Cloudflare logs for static assets (`wrangler.jsonc` has observability on): confirm before writing privacy text

## P0

- [~] 1. `not-found.tsx` and `global-error.tsx` (added with `error.tsx` and `FriendlyScreen`; verify a real 404 on the deployed site, and force a crash in a game to see the error page; spoken line not added)
- [ ] 2. Per-game error boundary with "Try again" and home
- [ ] 3. Privacy policy page linked in-app, plus "Delete all data"
- [ ] 4. Real parent gate: no default PIN (currently 1234 in `src/lib/storage/pin.ts`), confirm PIN twice, persistent lockout
- [ ] 5. Open Graph and Twitter cards, `metadataBase`, `opengraph-image`
- [ ] 6. Manifest `description`, `categories`, `lang`, `screenshots`
- [ ] 7. `.open-next/**` in ESLint and git ignores (claimed to break lint); replace boilerplate `README.md`

## P1

- [ ] 8. Parent first-run setup (PIN, limit, privacy line, install tip)
- [ ] 9. Defer service-worker reload (it reloads mid-play per APP_REVIEW O1); keep old cache until new install completes (O2)
- [ ] 10. Security headers and CSP in `public/_headers` (`headers()` unsupported in static export)
- [ ] 11. Parent-only install card (Chromium prompt, iOS steps)
- [ ] 12. Tap-to-place alternative to dragging in toddler games (WCAG 2.5.7)
- [ ] 13. Contrast audit of pastel token pairs (WCAG 1.4.3, 1.4.11)
- [ ] 14. Canvas games: `role="img"`, `aria-label`, visible instruction
- [ ] 15. Pause speech and music when hidden and on navigation (A1, A2)
- [ ] 16. Per-game titles and descriptions, `robots.ts`, `sitemap.ts`, `noindex` for `/parent`
- [ ] 17. Playwright smoke + axe + offline test in CI; Lighthouse CI
- [ ] 18. Real-device pass (iPhone, older iPad, low-end Android tablet)
- [ ] 19. Outbound-link gate (hold + sum)
- [ ] 20. Landscape layout and holder sizing for the puzzles

## P2

- [ ] 21. Manifest `shortcuts`, monochrome icon, dark splash colour
- [ ] 22. Visual gallery route and token clean-up
- [ ] 23. Local-only vitals readout in parent "About" panel
- [ ] 24. Staged precache and stated download size (first visit precaches about 7.4 MB; `out/` is 53 MB, 43 MB of it `public/voice`)
- [ ] 25. `lang`/`dir` on Hindi and Arabic text; `aria-live` on toasts
- [ ] 26. One-tap calm mode (WCAG 2.2.2)
- [ ] 27. Skeleton loading states, "not saved for offline" badge
- [ ] 28. Playtest with children
- [ ] 29. Store-channel decision and assets (only if stores are wanted; Apple 4.2 / Play repackaged-website risk)
- [ ] 30. Data map; re-check COPPA 2025 and ICO code against primary text

## Open questions for the owner

- [ ] Are app stores a goal, or is the Cloudflare PWA the only channel?
- [ ] Should game pages be indexable, or only home and privacy?
- [ ] Privacy contact, and which region's law applies?
- [ ] Is the relay (two-device play) in scope for launch?
