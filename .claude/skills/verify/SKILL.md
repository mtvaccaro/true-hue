# Verify — True Hue (React 18 + Vite)

How to build, run, and observe this app for verification.

## Build & serve

```bash
npm run build                      # vite build → dist/
npx vite preview --port 4189 --strictPort   # serve dist/ (run in background)
# or: npx vite --port 4189        # dev server, same URLs
```

## Drive (headless Chromium via Playwright)

No Playwright in this repo — install it in a scratch dir, then
`npx playwright install chromium` (the cache at ~/Library/Caches/ms-playwright
may be for an older version; the install is ~90MB and quick).

Key surfaces / selectors:
- Landing screen: `.landing`, rows `.marquee`, marks `.logo-cell`,
  wordmark `img.wordmark`, CTA `.play-btn` ("Play Now")
- Game screen: `.app` (appears after clicking `.play-btn`; screen switch is
  React state in `src/Root.jsx` — no navigation, so a `window.__marker` set
  before the click should survive it)
- Marquee motion: read `new DOMMatrix(getComputedStyle(el).transform).m41`
  twice ~1.5s apart; deltas alternate sign per row. With
  `reducedMotion: "reduce"` context option, deltas must be 0.
- Capture `console`/`pageerror` events — definition of done includes no
  console errors.

## Gotchas

- The game picks a daily puzzle by date; the first puzzle shown varies by day.
- Multi-color marks render via dangerouslySetInnerHTML templates
  (`src/logos.multi.data.js`); id-collision bugs would show as visual glitches
  when the same logo appears twice on screen.
