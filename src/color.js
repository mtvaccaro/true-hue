// color.js — all the color math for the game.
// The scoring metric is CIEDE2000 (Delta E 2000), the industry-standard model
// for perceived color difference. Implemented from scratch (Sharma et al. 2005)
// so the scoring is transparent and dependency-free — a nice portfolio detail.

// ---------- HSV <-> RGB <-> HEX ----------

export function hsvToRgb(h, s, v) {
  // h in [0,360), s,v in [0,1]
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

export function rgbToHex([r, g, b]) {
  const h = (n) => n.toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

export function hsvToHex(h, s, v) {
  return rgbToHex(hsvToRgb(h, s, v));
}

export function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

export function rgbToHsv([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export function hexToHsv(hex) {
  return rgbToHsv(hexToRgb(hex));
}

// ---------- RGB -> LAB (sRGB, D65) ----------

function srgbToLinear(c) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToLab([r, g, b]) {
  const R = srgbToLinear(r);
  const G = srgbToLinear(g);
  const B = srgbToLinear(b);

  // linear sRGB -> XYZ (D65)
  let x = R * 0.4124564 + G * 0.3575761 + B * 0.1804375;
  let y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
  let z = R * 0.0193339 + G * 0.119192 + B * 0.9503041;

  // reference white D65
  x /= 0.95047;
  y /= 1.0;
  z /= 1.08883;

  const f = (t) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

// ---------- CIEDE2000 ----------

const deg2rad = (d) => (d * Math.PI) / 180;
const rad2deg = (r) => (r * 180) / Math.PI;

export function ciede2000(lab1, lab2) {
  const [L1, a1, b1] = lab1;
  const [L2, a2, b2] = lab2;

  const kL = 1, kC = 1, kH = 1;

  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const Cbar = (C1 + C2) / 2;

  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));

  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;

  const C1p = Math.sqrt(a1p * a1p + b1 * b1);
  const C2p = Math.sqrt(a2p * a2p + b2 * b2);

  const h1p = hp(b1, a1p);
  const h2p = hp(b2, a2p);

  const dLp = L2 - L1;
  const dCp = C2p - C1p;

  let dhp;
  if (C1p * C2p === 0) dhp = 0;
  else {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    else if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(deg2rad(dhp) / 2);

  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;

  let hbarp;
  if (C1p * C2p === 0) hbarp = h1p + h2p;
  else {
    if (Math.abs(h1p - h2p) > 180) hbarp = (h1p + h2p + 360) / 2;
    else hbarp = (h1p + h2p) / 2;
  }

  const T =
    1 -
    0.17 * Math.cos(deg2rad(hbarp - 30)) +
    0.24 * Math.cos(deg2rad(2 * hbarp)) +
    0.32 * Math.cos(deg2rad(3 * hbarp + 6)) -
    0.2 * Math.cos(deg2rad(4 * hbarp - 63));

  const dTheta = 30 * Math.exp(-Math.pow((hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const Rc = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));
  const Sl =
    1 + (0.015 * Math.pow(Lbarp - 50, 2)) / Math.sqrt(20 + Math.pow(Lbarp - 50, 2));
  const Sc = 1 + 0.045 * Cbarp;
  const Sh = 1 + 0.015 * Cbarp * T;
  const Rt = -Math.sin(deg2rad(2 * dTheta)) * Rc;

  return Math.sqrt(
    Math.pow(dLp / (kL * Sl), 2) +
      Math.pow(dCp / (kC * Sc), 2) +
      Math.pow(dHp / (kH * Sh), 2) +
      Rt * (dCp / (kC * Sc)) * (dHp / (kH * Sh))
  );
}

function hp(b, ap) {
  if (b === 0 && ap === 0) return 0;
  let h = rad2deg(Math.atan2(b, ap));
  if (h < 0) h += 360;
  return h;
}

// ---------- Public helpers ----------

export function deltaE(hexA, hexB) {
  return ciede2000(rgbToLab(hexToRgb(hexA)), rgbToLab(hexToRgb(hexB)));
}

// Map a Delta E to 0..100 points. Exponential decay: near-perfect guesses
// stay high, bad guesses fall off fast. Lower SCALE = less forgiving.
// At SCALE 12: 90+ requires ΔE<=1.3, 80+ requires ΔE<=2.75. Tune to taste.
const SCALE = 12;
export function scoreFromDeltaE(dE) {
  return Math.round(100 * Math.exp(-dE / SCALE));
}

// Verdict copy for the reveal. Tiers are keyed to ΔE (tightened to match the
// SCALE-12 curve). Each tier has a batch of lines that rotate so the reveal
// doesn't get repetitive. Call verdict() ONCE per round (at lock-in) and store
// the result — don't call it during render, or it'll re-roll on every repaint.
export const VERDICT_TIERS = [
  {
    // ΔE < 1  ·  ~92-100 pts  ·  THE ONLY tier that gets to claim success
    max: 1,
    lines: [
      "Nailed it.",
      "Pixel perfect.",
      "The Pantone gods are pleased.",
      "Are you the brand guidelines?",
      "Flawless. Screenshot that.",
    ],
  },
  {
    // ΔE < 3  ·  ~78-92 pts  ·  excellent, but say "close" not "perfect"
    max: 3,
    lines: [
      "So close I can taste it.",
      "A hair off exact.",
      "That's a trained eye.",
      "Razor sharp.",
      "Almost the source file.",
    ],
  },
  {
    // ΔE < 6  ·  ~63-78 pts
    max: 6,
    lines: [
      "Really close.",
      "You know your swatches.",
      "Within striking distance.",
      "Respectable guess.",
      "Nearly there.",
    ],
  },
  {
    // ΔE < 12  ·  ~37-63 pts  ·  neutral, in the vicinity
    max: 12,
    lines: [
      "In the ballpark.",
      "Right neighborhood, wrong house.",
      "The vibe is there.",
      "You'd fool a casual observer.",
      "Close-ish. Keep tuning.",
    ],
  },
  {
    // ΔE < 22  ·  ~16-37 pts  ·  warm, starting to sting
    max: 22,
    lines: [
      "Getting warmer.",
      "Same color family, distant cousin.",
      "You saw it from across the room.",
      "Rough sketch of the answer.",
      "Partial credit, at best.",
    ],
  },
  {
    // ΔE < 40  ·  single digits  ·  tongue-in-cheek negative
    max: 40,
    lines: [
      "Cold.",
      "That's a different logo entirely.",
      "The brand team is concerned.",
      "Rebrand, unsanctioned.",
      "Bold reinterpretation.",
    ],
  },
  {
    // ΔE >= 40  ·  way off  ·  gloves off
    max: Infinity,
    lines: [
      "Way off.",
      "That's... a choice.",
      "Were your eyes closed?",
      "Did the monitor glare get you?",
      "Chaos. Pure chaos.",
    ],
  },
];

// remembers the last line shown per tier so we don't repeat back-to-back
const _lastPick = {};

export function verdict(dE) {
  let ti = VERDICT_TIERS.findIndex((t) => dE < t.max);
  if (ti < 0) ti = VERDICT_TIERS.length - 1;
  const lines = VERDICT_TIERS[ti].lines;
  let i = Math.floor(Math.random() * lines.length);
  if (lines.length > 1 && i === _lastPick[ti]) {
    i = (i + 1) % lines.length; // nudge off an immediate repeat
  }
  _lastPick[ti] = i;
  return lines[i];
}
