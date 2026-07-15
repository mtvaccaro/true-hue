# Brief — TrueHue landing / intro screen

Implement a **landing/intro screen** that shows before the game, in this existing
app. Read this whole brief before starting.

## Context
- Existing **React 18 + Vite** app. The game UI lives in `src/App.jsx`, rendered
  by `src/main.jsx`. Dark theme; global styles/tokens in `src/index.css`
  (bg `#0f1117`, text `#eef0f6`, font Inter/system stack).
- Add a landing screen that shows **first**. **"Play Now"** transitions into the
  existing game. **Do not restructure or restyle the game itself.**

## Wiring (keep the game untouched)
- Create `src/Root.jsx` that owns a `screen` state: `"landing" | "game"`, default
  `"landing"`.
- `Root` renders `<Landing onPlay={() => setScreen("game")} />` when `landing`,
  otherwise the existing game (`<App />` from `src/App.jsx`).
- Update `src/main.jsx` to render `<Root />` instead of `<App />`. That is the
  only change to an existing file.
- New files: `src/Root.jsx`, `src/Landing.jsx`, `src/landing.css` (or scoped
  styles). Don't touch `App.jsx`, `color.js`, `daily.js`, `logos*`.

## Layout (single hero, full viewport)
Three layers, back to front:
1. **Background:** full-bleed (100vw) scrolling logo carousels (see below).
2. **Scrim (optional):** a subtle dark vignette/gradient so the center content
   stays legible over the logos.
3. **Centered content column** (~max 460px): the TrueHue wordmark, a one-line
   tagline, and the Play Now button. Centered vertically + horizontally.

## Logo carousels (the key piece)
- **Source the logos from the game's own data:** `import { LOGOS } from "./logos.jsx"`.
  Each item is `{ id, name, colors: string[], Mark, story }`. `Mark` is a React
  component taking props `{ colors, cut }`.
- Render each logo as **just its mark — no plate, container, border, background.**
  Render **greyscale**:
  `<logo.Mark colors={logo.colors.map(() => GREY)} cut={BG} />`
  where `GREY` is one flat grey and `BG` is the landing background color. (Some
  marks use `cut` to knock holes out of the shape — pass the bg so holes read.)
- **Dimmed, low-contrast** — this is a textured background wall, not the focus.
  Target: readable as greyscale logos (like the greyscale state players see
  in-game) but muted enough that the wordmark + tagline + button clearly
  dominate. Tune grey value + layer opacity to taste.
- **4–6 rows** stacked to fill screen height. Each row scrolls horizontally,
  **slowly**, in **alternating directions** (row 1 →, row 2 ←, row 3 →, …).
  Continuous **seamless** loop: duplicate each row's contents back-to-back and
  animate `transform: translateX(0 → -50%)` on an infinite linear loop.
- Each row uses a **different shuffled subset** of `LOGOS` so rows aren't
  identical. Each logo sits in a fixed **square cell** (~48–64px) with even gaps.
- Use **CSS transform animation** (not JS per-frame) for performance;
  `will-change: transform`.
- **Respect `prefers-reduced-motion`:** pause/stop the scroll. Mark the whole
  carousel layer `aria-hidden="true"` (decorative).

## Wordmark
- A final **SVG** lockup will be provided (white-fill "hue" + holographic aura +
  tilted "true" sticker, tuned for dark backgrounds). Import it from
  `src/assets/truehue.svg` and render as an `<img alt="TrueHue">` (or inline
  SVG), responsive width `min(80vw, 420px)`, centered.
- Until the asset lands, use a bold text placeholder reading `true hue`.

## Copy (final — use verbatim)
- Tagline: **a daily puzzle game that tests your knowledge of iconic logos**
- Button: **Play Now**

## Button
- **Plain white** pill: white background, dark bold text, radius ~14px, tall tap
  target (≥48px). Subtle hover/press (slight brightness/scale). `onClick={onPlay}`.
  No spectrum/holo accent.

## Responsive
- Mobile-first; works on phone and desktop. Carousels span the full viewport
  width at both sizes; the content column stays centered and readable. No
  horizontal scrollbars, no layout shift.

## Definition of done
- Landing shows on load; **Play Now** switches to the existing game with **no
  reload**; the game is visually unchanged.
- Logo rows scroll slowly in alternating directions, loop seamlessly, are
  greyscale, container-less, and dimmed behind the content.
- `prefers-reduced-motion` pauses motion; carousels are `aria-hidden`.
- `npm run build` passes; no console errors.
