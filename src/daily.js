// daily.js — deterministic daily puzzle selection.
//
// Everyone who plays on the same date gets the same 5 logos in the same order.
// We seed a small PRNG from the date string, shuffle the pool, take 5, then
// sort by difficulty (number of colors) so each day ramps easy -> hard.

// FNV-1a string hash -> 32-bit seed
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 PRNG — tiny, deterministic, good enough for shuffling
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// local YYYY-MM-DD (so the puzzle rolls over at the player's local midnight)
export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Daily puzzle number, counting from a fixed launch date.
export function dailyNumber(d = new Date()) {
  const launch = Date.UTC(2026, 0, 1); // Jan 1, 2026
  const today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.floor((today - launch) / 86400000) + 1;
}

// seeded Fisher–Yates (returns a new array)
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Deterministic pick of `count` logos for a given date.
// Guarantees at least one multi-color logo so the difficulty ramp always
// finishes on a harder, multi-pick puzzle when the pool has them.
export function getDailySet(pool, count = 5, d = new Date()) {
  const rng = mulberry32(hashSeed(dateKey(d)));

  const multis = pool.filter((l) => l.colors.length > 1);
  const singles = pool.filter((l) => l.colors.length === 1);

  const picked = [];
  if (multis.length && count > 0) {
    picked.push(shuffle(multis, rng)[0]); // one guaranteed multi
  }

  // fill the rest from everything not already picked
  const rest = shuffle(
    pool.filter((l) => !picked.includes(l)),
    rng
  );
  for (const l of rest) {
    if (picked.length >= count) break;
    picked.push(l);
  }

  // ramp easy -> hard by color count
  return picked.sort((a, b) => a.colors.length - b.colors.length);
}
