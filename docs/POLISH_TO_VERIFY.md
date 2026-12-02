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
- [~] 2. Per-game error boundary with "Try again" and home (IMPLEMENTED, verify: covered by the root `error.tsx` (no separate per-game boundary))
- [~] 3. Privacy policy page linked in-app, plus "Delete all data" (IMPLEMENTED, verify: `/privacy` page and parent-area "Delete all data" (two taps); privacy contact and region still to decide)
- [~] 4. Real parent gate: no default PIN (IMPLEMENTED, verify: first-run PIN creation (twice) replaces the 1234 default on the unlock page; change-PIN asks twice; lockout now persists in localStorage. The play-timer screen still accepts 1234 until a PIN is created)
- [~] 5. Open Graph and Twitter cards, `metadataBase`, `opengraph-image` (IMPLEMENTED, verify: `metadataBase`, Open Graph, Twitter, `opengraph-image.tsx`; check a link preview)
- [~] 6. Manifest `description`, `categories`, `lang`, `screenshots` (IMPLEMENTED, verify: description, categories, lang, shortcuts added; `screenshots` still missing)
- [~] 7. `.open-next/**` in ESLint and git ignores (IMPLEMENTED, verify: `.open-next` ignored by ESLint and git; README rewritten)

## P1

- [ ] 8. Parent first-run setup (PIN, limit, privacy line, install tip)
- [~] 9. Defer service-worker reload (IMPLEMENTED, verify: update now applies only on the home screen or when the app is hidden; test an update while in a game)
- [~] 10. Security headers and CSP in `public/_headers` (IMPLEMENTED, verify: nosniff, referrer, permissions-policy and `frame-ancestors 'none'` only; a full CSP is not added (inline scripts, untested against the relay))
- [ ] 11. Parent-only install card (Chromium prompt, iOS steps)
- [~] 12. Tap-to-place alternative to dragging in toddler games (WCAG 2.5.7) (IMPLEMENTED, verify on a touch device: shapes and Big/Small sort already accepted a tap; balance scale now has tap a block, then tap the left or right half; tap a placed block to remove it. Not covered: Color Blocks, Color Connect, Magna Tiles, Block Tower, Dress-up)
- [~] 13. Contrast audit of pastel token pairs (IMPLEMENTED, verify: white on green/red buttons switched to dark text; kid-blue darkened to #3b82f6. Toddler-dark/early-dark/advanced-dark text on the page background measure 3.3-3.8:1 and are still to check)
- [~] 14. Canvas games: `role="img"`, `aria-label`, visible instruction (IMPLEMENTED, verify: most canvases already had labels (checked: road-runner, colouring, fruit merge, rangoli, globe, tracer))
- [~] 15. Pause speech and music when hidden and on navigation (IMPLEMENTED, verify: speech stops and music pauses when the app is hidden; resumes on return)
- [~] 16. Per-game titles and descriptions, `robots.ts`, `sitemap.ts`, `noindex` for `/parent` (IMPLEMENTED, verify: `robots.ts`, `sitemap.ts` (home and privacy only), `noindex` on `/parent`; per-game titles not done)
- [ ] 17. Playwright smoke + axe + offline test in CI; Lighthouse CI
- [ ] 18. Real-device pass (iPhone, older iPad, low-end Android tablet)
- [ ] 19. Outbound-link gate (hold + sum)
- [ ] 20. Landscape layout and holder sizing for the puzzles

## P2

- [~] 21. Manifest `shortcuts`, monochrome icon, dark splash colour (IMPLEMENTED, verify: manifest shortcuts only (Privacy, Parent area); monochrome icon not done)
- [ ] 22. Visual gallery route and token clean-up
- [ ] 23. Local-only vitals readout in parent "About" panel
- [ ] 24. Staged precache and stated download size (first visit precaches about 7.4 MB; `out/` is 53 MB, 43 MB of it `public/voice`)
- [~] 25. `lang`/`dir` on Hindi and Arabic text; `aria-live` on toasts (IMPLEMENTED, verify: `lang` on Hindi/Arabic letters and grid; BadgeToast already `role=status`)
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

## Not implemented (need a person, a device or a decision)

8 (parent setup beyond the PIN step), 11, 12, 17-20, 22-24, 26-30. Items 18, 28, 29 need real devices, children or a store decision.
