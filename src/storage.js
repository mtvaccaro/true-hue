// storage.js — daily completion + day-streak persistence (localStorage).
//
// One key holds everything: per-day results (keyed by local YYYY-MM-DD) and a
// running day streak. Storing per-day (not just "last result") means refreshing
// or revisiting never re-offers a finished puzzle, and history is there for a
// future stats screen.

const KEY = "truehue.v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function persist(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full / private mode — the game still works, it just won't remember
  }
}

// Result for a given local date key, or null if that day wasn't completed.
export function getDayResult(dateKey) {
  return load().days?.[dateKey] || null;
}

export function getDayStreak() {
  return load().streak || { count: 0, lastDate: null };
}

// Record a completed daily run. `prevDateKey` is yesterday's key — the streak
// continues only if that was the last completed day. Idempotent per day: a
// second save on the same date won't double-bump the streak.
export function saveDayResult(dateKey, prevDateKey, result) {
  const s = load();
  s.days = s.days || {};
  if (!s.days[dateKey]) {
    const st = s.streak || { count: 0, lastDate: null };
    st.count = st.lastDate === prevDateKey ? st.count + 1 : 1;
    st.lastDate = dateKey;
    s.streak = st;
  }
  s.days[dateKey] = result;
  persist(s);
  return s.streak.count;
}
