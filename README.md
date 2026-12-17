# True Hue

A daily color game for designers. You see a famous logo in greyscale and pick its exact brand color. The closer your guess, the higher your score, measured the way the eye sees color difference (CIEDE2000), not by raw RGB distance.

![True Hue landing screen](docs/landing.jpg)

<p align="center">
  <img src="docs/guess.jpg" width="300" alt="Guessing Chevrolet's color with the HSV picker">
  &nbsp;&nbsp;
  <img src="docs/reveal.jpg" width="300" alt="Reveal: your color next to the real one, with the score dial">
</p>

## How a round plays

1. A logo appears in greyscale with the question "What's Chevrolet's exact color?"
2. You drag through a saturation/brightness field and a hue rail. The hex updates as you move.
3. On submit, your color and the real one sit side by side, a dial counts up your score, and a line of copy reacts to how close you were.
4. Five logos make a day, and the last one is always a multi-color logo that needs two or three picks. Everyone gets the same five, you can share your result, and a day streak builds as you come back.

## Design decisions

- **Score on perception, not math.** Two colors can be far apart in RGB and look nearly identical, or the reverse. Scoring with ΔE2000 means the points match what a designer's eye says. Points fall off exponentially (`100 · e^(−ΔE/12)`), so near-misses still feel rewarding and wild guesses drop fast.
- **A streak multiplier for consistency.** Each round scoring 80+ adds 0.5× to the next round (capped at 3×). A perfect day totals exactly 1,000.
- **The same puzzle for everyone, with no server.** The day's five logos come from a seeded shuffle of the date (FNV-1a hash into a mulberry32 PRNG), so every player gets the same set without a backend.
- **Real brand colors from an open source.** The logo pool (100+ brands) is generated from [Simple Icons](https://simpleicons.org), which ships each mark with its official hex. Marks that are only black or white are skipped because they're no fun to guess. A second script pulls the palette out of full-color SVGs for the multi-color logos that end each day.
- **Progress that survives a refresh.** Results are stored per day in localStorage, so a finished puzzle is never offered again and history is ready for a stats screen.

## Stack

React 18, Vite, no backend. Color math (HSV ↔ RGB ↔ LAB, ΔE2000) is hand-written in `src/color.js`.

## Run it

```bash
npm install
npm run dev
```

## Project map

| Path | What it does |
|---|---|
| `src/color.js` | Color conversions, CIEDE2000, scoring |
| `src/daily.js` | Deterministic daily set and puzzle number |
| `src/storage.js` | Per-day results and streak in localStorage |
| `src/components/ColorPicker.jsx` | Saturation/value field and hue rail, touch and mouse |
| `src/components/ScoreDial.jsx` | Animated count-up score dial |
| `src/App.jsx` | Game state machine, reveal, summary and share |
| `scripts/generate-logos.mjs` | Builds the logo pool from Simple Icons |
| `scripts/generate-multicolor.mjs` | Extracts palettes from full-color SVGs |

## Next

More multi-color logos, a typography mode, a stats screen, and sound on lock and reveal.

---

Designed and built by [Matt Vaccaro](https://github.com/mtvaccaro). Logos are trademarks of their owners, shown for a guessing game.
