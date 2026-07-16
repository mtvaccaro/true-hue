# True Hue — Logo Color Guesser

A daily puzzle game that tests your knowledge of iconic logos. Players see a brand's logo in greyscale
and pick its exact color from an HSV picker. Your score is based on how close
your guess is — measured with **CIEDE2000 (Delta E 2000)**, the perceptual color
difference model, not naive RGB distance.

This is the core-loop prototype: greyscale mark → pick a color → satisfying
flood-fill on lock → ΔE reveal with an animated score dial → the story behind
the logo → repeat for 5 logos → share card + a deck of one-pagers.

## Run it

```bash
npm install
npm run dev
```

Then open the printed local URL.

Build for production:

```bash
npm run build && npm run preview
```

## How scoring works

`src/color.js` converts colors to CIELAB and computes ΔE2000 between your guess
and the answer. That distance maps to 0–100 points via exponential decay
(`100 * exp(-ΔE / 12)`) so near-perfect guesses stay high and bad ones fall off
fast. Each consecutive round scoring 80+ adds +0.5× to a streak multiplier
(cap 3×) that applies to the *next* round's points. A perfect daily — five
100s with the streak never broken — totals exactly **1000**.

ΔE reference: <1 imperceptible, 2–10 noticeable at a glance, >50 clearly wrong.

## Structure

- `src/color.js` — HSV/RGB/HEX/LAB conversions, CIEDE2000, scoring
- `src/logos.js` — the puzzle set: brand, hex, an SVG mark, and a story one-pager
- `src/components/ColorPicker.jsx` — draggable saturation/value field + hue rail
- `src/components/ScoreDial.jsx` — animated count-up score dial
- `src/App.jsx` — game state machine, flood-fill, reveal, summary

## Swapping in real logos

The marks in `logos.js` are simplified hand-drawn SVGs so the prototype is
self-contained. Each `Mark` is just a component taking a `color` prop — drop in
official brand SVGs (single-color, using the `cut` prop for holes) and the game
logic is unchanged.

## Ideas parked for next

- Multi-color logos (2–3 hex picks) as the difficulty ramp
- Real daily seed so everyone gets the same 5
- Typography sibling mode
- The full end-of-run one-pager deck (data model is already in place)
- Sound design on lock / reveal
