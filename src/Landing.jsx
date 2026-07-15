// Landing.jsx — the intro screen shown before the game.
//
// Background: rows of the game's own logo marks, rendered flat grey and dimmed,
// drifting slowly in alternating directions — a hint at the game itself (you
// know the shape; guess the color). Foreground: the TrueHue wordmark, tagline,
// and the Play Now button.
import { useMemo } from "react";
import { LOGOS } from "./logos.jsx";
import wordmarkUrl from "./assets/truehue.svg";
import "./landing.css";

const ROWS = 6;
const PER_ROW = 22;
const GREY = "#6a707e"; // one flat grey for every region of every mark
const BG = "#0f1117"; // landing background — passed as `cut` so knockout holes read

// Only the single-color Simple Icons marks. The hand-built multi-color logos
// (pepsi, burger king, mastercard…) are drawn as several regions distinguished
// only by color; flattening them all to one grey collapses them into blobs (and
// pepsi keeps a hardcoded-white swoosh), so they're excluded from the carousel.
const MARKS = LOGOS.filter((l) => l.colors.length === 1);

// Deterministic shuffle (LCG) so each row gets its own stable mix of brands.
function shuffle(list, seed) {
  const a = list.slice();
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One drifting row. The track holds two copies of the same set so the CSS
// translateX(0 → -50%) loop is seamless.
function Row({ logos, index }) {
  return (
    <div
      className="marquee"
      style={{
        "--dur": `${70 + index * 14}s`,
        "--dir": index % 2 === 0 ? "normal" : "reverse",
        animationDelay: `${-index * 9}s`,
      }}
    >
      {[...logos, ...logos].map((logo, i) => (
        <span key={`${logo.id}-${i}`} className="logo-cell">
          <logo.Mark colors={logo.colors.map(() => GREY)} cut={BG} />
        </span>
      ))}
    </div>
  );
}

export default function Landing({ onPlay }) {
  // a different shuffled subset of the puzzle pool per row
  const rows = useMemo(
    () =>
      Array.from({ length: ROWS }, (_, i) =>
        shuffle(MARKS, (i + 1) * 7919).slice(0, PER_ROW)
      ),
    []
  );

  return (
    <div className="landing">
      <div className="carousel" aria-hidden="true">
        {rows.map((logos, i) => (
          <Row key={i} logos={logos} index={i} />
        ))}
      </div>
      <div className="scrim" aria-hidden="true" />

      <div className="landing-hero">
        <img className="wordmark" src={wordmarkUrl} alt="TrueHue" />
        <p className="landing-tagline">
          a daily puzzle game that tests your knowledge of iconic logos
        </p>
        <button className="play-btn" onClick={onPlay}>
          Play Now
        </button>
      </div>
    </div>
  );
}
