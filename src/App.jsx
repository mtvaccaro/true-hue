import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import ColorPicker from "./components/ColorPicker.jsx";
import ScoreDial from "./components/ScoreDial.jsx";
import { LOGOS } from "./logos.jsx";
import { getDailySet, dailyNumber, dateKey } from "./daily.js";
import { hsvToHex, deltaE, scoreFromDeltaE, verdict } from "./color.js";
import { getDayResult, getDayStreak, saveDayResult } from "./storage.js";
import wordmarkUrl from "./assets/truehue.svg";

const STAGE_BG = "#0f1117"; // used to "cut" holes out of filled regions
const GREY = "#8b8f9a";        // an unset region, on the white plate
const GREY_ACTIVE = "#4b5563"; // the region you're currently setting (darker)
const DEFAULT_HSV = [210, 0.5, 0.85];
const CARD_SPRING = { type: "spring", stiffness: 260, damping: 24 };

// streak multiplier: each consecutive round scoring >=80 adds 0.5x (cap 3x).
// The bonus is earned on a good round and applied to the NEXT round's points.
// Tuned so a perfect daily (five 100s, streak never broken) is exactly 1000:
// 100 × (1 + 1.5 + 2 + 2.5 + 3).
const STREAK_MIN = 80;
const mult = (streak) => Math.min(3, 1 + 0.5 * streak);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// Rebuild the in-memory results array from a saved day. Returns null if any
// saved logo id is no longer in the pool (pool changed since) — the day then
// just plays fresh rather than rendering a broken summary.
function rehydrate(saved) {
  if (!saved) return null;
  const byId = new Map(LOGOS.map((l) => [l.id, l]));
  const results = [];
  for (const r of saved.rounds) {
    const logo = byId.get(r.id);
    if (!logo) return null;
    results.push({ ...r, logo });
  }
  return results;
}

// `pool` (from the test lab) switches App into practice mode: play exactly
// these logos, no persistence, no replay lockout. Without it, App is the daily.
export default function App({ pool = null, onExit = null }) {
  const practice = !!pool;
  // today's fixed 5 — same for everyone, ramped easy -> hard
  const daily = useMemo(() => pool ?? getDailySet(LOGOS, 5), [pool]);
  const puzzleNo = useMemo(() => dailyNumber(), []);
  const todayKey = useMemo(() => dateKey(), []);
  // if today was already completed, boot straight into the summary (locked out)
  const restored = useMemo(
    () => (practice ? null : rehydrate(getDayResult(todayKey))),
    [practice, todayKey]
  );

  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState(restored ? "summary" : "guess"); // guess | reveal | summary
  const [guesses, setGuesses] = useState(() =>
    daily[0].colors.map(() => DEFAULT_HSV)
  );
  const [activeSlot, setActiveSlot] = useState(0);
  const [locked, setLocked] = useState(false);
  const [results, setResults] = useState(() => restored || []);
  const [dayStreak, setDayStreak] = useState(() => getDayStreak().count);
  const [streak, setStreak] = useState(0);
  const [showStory, setShowStory] = useState(false);
  // per-slot "has the player chosen this color yet". Drives the fill-in
  // feedback and prevents locking a multi-color logo before every slot is set.
  const [setSlots, setSetSlots] = useState(() => daily[0].colors.map(() => false));

  const logo = daily[round];
  const multi = logo.colors.length > 1;
  const touched = setSlots.some(Boolean);
  const allSet = setSlots.every(Boolean);
  const setCount = setSlots.filter(Boolean).length;
  // unset slots stay grey so the logo fills in one color at a time
  const displayColors = guesses.map((hsv, i) =>
    setSlots[i]
      ? hsvToHex(...hsv)
      : i === activeSlot
      ? GREY_ACTIVE // highlight the region you're about to paint
      : GREY
  );
  const guessColors = guesses.map((hsv) => hsvToHex(...hsv));
  const total = results.reduce((a, r) => a + r.points, 0);

  // persist the daily as soon as the last round is locked in (not at the
  // summary screen) so a refresh during the final reveal can't lose the run
  const complete = results.length === daily.length;
  useEffect(() => {
    if (practice || restored || !complete) return;
    const rounds = results.map(({ logo, ...r }) => ({ ...r, id: logo.id }));
    const yesterday = dateKey(new Date(Date.now() - 86400000));
    setDayStreak(
      saveDayResult(todayKey, yesterday, { puzzleNo, total, rounds })
    );
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  function setActiveHsv(hsv) {
    setSetSlots((s) => s.map((v, i) => (i === activeSlot ? true : v)));
    setGuesses((g) => g.map((v, i) => (i === activeSlot ? hsv : v)));
  }

  function lockIn() {
    setLocked(true);
    const perSlot = logo.colors.map((actual, i) => {
      const guess = hsvToHex(...guesses[i]);
      const dE = deltaE(guess, actual);
      return { guess, actual, dE, score: scoreFromDeltaE(dE) };
    });
    const base = Math.round(mean(perSlot.map((s) => s.score)));
    const avgDE = mean(perSlot.map((s) => s.dE));
    const m = mult(streak);
    const points = Math.round(base * m);
    // the multiplier the NEXT round will get — stored so the reveal can
    // narrate "activated / extended / lost" without knowing streak state
    const nextM = mult(base >= STREAK_MIN ? streak + 1 : 0);
    // pick the verdict line ONCE here so it doesn't re-roll on every re-render
    const verdictText = verdict(avgDE);
    setResults((r) => [...r, { logo, perSlot, base, avgDE, m, nextM, points, verdictText }]);
    setStreak((s) => (base >= STREAK_MIN ? s + 1 : 0));
    setTimeout(() => setPhase("reveal"), 720);
  }

  function next() {
    setShowStory(false);
    if (round + 1 >= daily.length) {
      setPhase("summary");
      return;
    }
    const nextRound = round + 1;
    setRound(nextRound);
    setGuesses(daily[nextRound].colors.map(() => DEFAULT_HSV));
    setSetSlots(daily[nextRound].colors.map(() => false));
    setActiveSlot(0);
    setLocked(false);
    setPhase("guess");
  }

  function restart() {
    setRound(0);
    setPhase("guess");
    setGuesses(daily[0].colors.map(() => DEFAULT_HSV));
    setSetSlots(daily[0].colors.map(() => false));
    setActiveSlot(0);
    setLocked(false);
    setResults([]);
    setStreak(0);
    setShowStory(false);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img className="brand-logo" src={wordmarkUrl} alt="True Hue" />
          <span className="daily-no">{practice ? "Test Lab" : `No. ${puzzleNo}`}</span>
        </div>
        {phase !== "summary" && (
          <div className="meta">
            {daily.length <= 8 ? (
              <span className="pips">
                {daily.map((_, i) => (
                  <span
                    key={i}
                    className="pip"
                    data-state={
                      i < results.length ? "done" : i === round ? "active" : "todo"
                    }
                  />
                ))}
              </span>
            ) : (
              <span className="round-count">
                {round + 1} / {daily.length}
              </span>
            )}
            {streak > 0 && <span className="streak">🔥 ×{mult(streak).toFixed(2)}</span>}
            <span className="total">{total} pts</span>
          </div>
        )}
      </header>

      <main className="stage">
        <AnimatePresence mode="wait">
          {phase !== "summary" ? (
            <motion.div
              key={logo.id}
              className="round"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="prompt">
                {phase === "guess" ? (
                  <>
                    {multi ? (
                      <>Match all <b>{logo.colors.length}</b> of <b>{logo.name}</b>'s colors</>
                    ) : (
                      <>What's <b>{logo.name}</b>'s exact color?</>
                    )}
                  </>
                ) : (
                  <span style={{ color: revealTint(results.at(-1)) }}>
                    {results.at(-1).verdictText}
                  </span>
                )}
              </div>

              <LogoStage
                logo={logo}
                guessColors={displayColors}
                locked={locked}
                phase={phase}
              />

              {phase === "guess" && (
                <>
                  {multi && (
                    <SlotChips
                      guessColors={guessColors}
                      setSlots={setSlots}
                      activeSlot={activeSlot}
                      onSelect={setActiveSlot}
                    />
                  )}
                  <ColorPicker
                    hsv={guesses[activeSlot]}
                    onChange={setActiveHsv}
                    disabled={locked}
                  />
                  <motion.button
                    className="btn primary"
                    style={{
                      background: allSet ? btnBg(guessColors) : undefined,
                      color: allSet ? readableOnAll(guessColors) : undefined,
                    }}
                    onClick={lockIn}
                    disabled={locked || !allSet}
                    whileTap={{ scale: 0.96 }}
                  >
                    {!allSet
                      ? multi
                        ? `Pick All ${logo.colors.length} Colors · ${setCount}/${logo.colors.length}`
                        : "Pick a Color First"
                      : "Submit Guess"}
                  </motion.button>
                </>
              )}

              {phase === "reveal" && (
                <Reveal
                  result={results.at(-1)}
                  onNext={next}
                  isLast={round + 1 >= daily.length}
                  showStory={showStory}
                  setShowStory={setShowStory}
                />
              )}
            </motion.div>
          ) : (
            <Summary
              key="summary"
              results={results}
              total={total}
              puzzleNo={puzzleNo}
              practice={practice}
              dayStreak={dayStreak}
              onRestart={practice ? restart : null}
              onExit={onExit}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// ---------- multi-color slot selector ----------

function SlotChips({ guessColors, setSlots, activeSlot, onSelect }) {
  const remaining = setSlots.filter((s) => !s).length;
  return (
    <div className="slots-wrap">
      <div className="slots-hint">
        {remaining > 0
          ? `Setting color ${activeSlot + 1} of ${setSlots.length} — tap a chip to switch`
          : `all ${setSlots.length} colors set`}
      </div>
      <div className="slots">
        {guessColors.map((hex, i) => (
          <button
            key={i}
            className="slot"
            data-active={i === activeSlot ? "" : undefined}
            data-set={setSlots[i] ? "" : undefined}
            onClick={() => onSelect(i)}
          >
            <span
              className="slot-sw"
              style={setSlots[i] ? { background: hex } : undefined}
            />
            <span className="slot-n">{setSlots[i] ? i + 1 : "?"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- logo stage: one persistent card that fans open on reveal ----------

function LogoStage({ logo, guessColors, locked, phase }) {
  const { Mark } = logo;
  const reveal = phase === "reveal";

  // Two stacked cards. The FRONT card is the one you interact with (it wears
  // your colors live) and never unmounts — so the guess→reveal transition is
  // continuous, not a swap. The REAL card sits directly behind it, hidden,
  // and slides out from behind as they fan open on reveal.
  return (
    <div className="stack">
      {/* your card — the one you interact with; hidden UNDER the real card on
          reveal, and it's the persistent element so there's no swap/jump */}
      <motion.div
        className="plate"
        style={{ zIndex: reveal ? 1 : 2 }}
        initial={false}
        animate={
          reveal
            ? { x: -62, rotate: -7, scale: 1 }
            : { x: 0, rotate: 0, scale: locked ? [1, 0.97, 1] : 1 }
        }
        transition={CARD_SPRING}
      >
        <div className="plate-inner">
          <Mark colors={guessColors} cut={STAGE_BG} />
        </div>
        {reveal && <span className="card-label">Yours</span>}
      </motion.div>

      {/* real card — hidden directly behind during guessing, then slides out
          and lands ON TOP as the pair fans open */}
      <motion.div
        className="plate"
        style={{ zIndex: reveal ? 2 : 1 }}
        initial={false}
        animate={reveal ? { x: 62, rotate: 7 } : { x: 0, rotate: 0 }}
        transition={CARD_SPRING}
      >
        <div className="plate-inner">
          <Mark colors={logo.colors} cut={STAGE_BG} />
        </div>
        {reveal && <span className="card-label">Real</span>}
      </motion.div>
    </div>
  );
}

// ---------- reveal ----------

function Reveal({ result, onNext, isLast, showStory, setShowStory }) {
  const { logo, perSlot, base, m, points } = result;
  return (
    <motion.div
      className="reveal"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="reveal-top">
        {/* the dial always shows the guess score before any streak bonus —
            streak math never inflates it, so the big number is comparable
            across rounds. No unit while a bonus is in play: the real payout
            is the badge under the compare stack. */}
        <ScoreDial score={base} color={logo.colors[0]} unit={m > 1 ? "" : "pts"} />
        <div className="compare">
          {perSlot.map((s, i) => (
            <div className="compare-row" key={i}>
              <Chip label="You" hex={s.guess} />
              <span className="vs">→</span>
              <Chip label="Real" hex={s.actual} />
              <span className="row-de">ΔE {s.dE.toFixed(1)}</span>
            </div>
          ))}
          {m > 1 && (
            <span className="mult-badge">
              ×{m.toFixed(2)} streak → <b>{points} pts</b>
            </span>
          )}
        </div>
      </div>

      <StreakStatus result={result} isLast={isLast} />

      {logo.story && (
        <>
          <button className="btn ghost story-toggle" onClick={() => setShowStory((v) => !v)}>
            {showStory ? "Hide" : "About the Logo ↓"}
          </button>

          <AnimatePresence>
            {showStory && (
              <motion.div
                className="story"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <StoryBody logo={logo} />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      <motion.button
        className="btn primary"
        style={{ background: btnBg(logo.colors), color: readableOnAll(logo.colors) }}
        onClick={onNext}
        whileTap={{ scale: 0.96 }}
      >
        {isLast ? "See Results" : "Next Logo →"}
      </motion.button>
    </motion.div>
  );
}

// Narrates the streak state change this round caused, so the player always
// knows whether a bonus is active, what it does, and when it's gone.
function StreakStatus({ result, isLast }) {
  const { base, m, nextM } = result;
  const kept = base >= STREAK_MIN;

  // no streak in play and none earned — stay quiet
  if (m === 1 && !kept) return null;
  // last round: no next round to promise a bonus for, and streaks don't
  // carry over to the next day, so "lost" is meaningless too
  if (isLast) return null;

  let cls, text;
  if (kept && m === 1) {
    cls = "activated";
    text = (
      <>
        🔥 <b>Streak bonus activated!</b> Your next round is worth{" "}
        <b>×{nextM.toFixed(2)}</b> — keep scoring {STREAK_MIN}+ to build it
      </>
    );
  } else if (kept) {
    cls = "activated";
    text =
      nextM === m ? (
        <>
          🔥 <b>Streak maxed</b> — ×{m.toFixed(2)} again next round
        </>
      ) : (
        <>
          🔥 <b>Streak extended!</b> Next round is worth <b>×{nextM.toFixed(2)}</b>
        </>
      );
  } else {
    cls = "lost";
    text = (
      <>
        💔 <b>Streak lost</b> — this guess scored <b>{base}</b>, and it takes{" "}
        {STREAK_MIN}+ to keep a streak alive
      </>
    );
  }

  return (
    <motion.p
      className={`streak-status ${cls}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.35 }}
    >
      {text}
    </motion.p>
  );
}

function StoryBody({ logo }) {
  const s = logo.story;
  // logos without a written story (most Simple Icons entries) still show a
  // tidy header with the name and the real color(s).
  if (!s) {
    return (
      <div className="story-body">
        <div className="story-head">
          <span className="story-name">{logo.name}</span>
          <span className="story-meta">{logo.colors.join(" · ")}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="story-body">
      <div className="story-head">
        <span className="story-name">{logo.name}</span>
        <span className="story-meta">{s.designer} · {s.year}</span>
      </div>
      <p>{s.history}</p>
      {s.colorNote && (
        <p className="color-note">
          <span className="note-swatch" style={{ background: logo.colors[0] }} />
          {s.colorNote}
        </p>
      )}
      {s.source && (
        <a className="story-source" href={s.source.url} target="_blank" rel="noreferrer">
          Source: {s.source.label} ↗
        </a>
      )}
    </div>
  );
}

// ---------- summary ----------

function Summary({ results, total, puzzleNo, practice, dayStreak, onRestart, onExit }) {
  const [page, setPage] = useState(0);
  const [copied, setCopied] = useState(false);
  const grid = results.map((r) => bucketEmoji(r.base)).join("");
  const best = Math.max(...results.map((r) => r.base));

  function share() {
    // practice pools are any size, so "/1000" only holds for the daily five
    const text = practice
      ? `True Hue practice — ${total} pts\n${grid}`
      : `True Hue No. ${puzzleNo} — ${total}/1000\n${grid}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  }

  const result = results[page];
  const logo = result.logo;

  return (
    <motion.div
      className="summary"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="final">
        <div className="final-total">{total}</div>
        <div className="final-label">{practice ? "points" : "of 1000"}</div>
        <div className="final-grid">{grid}</div>
        <div className="final-sub">Best guess: {best}/100</div>
        {!practice && dayStreak > 1 && (
          <div className="final-sub day-streak">🔥 {dayStreak}-day streak</div>
        )}
      </div>

      <div className="share-row">
        <button className="btn primary wide" onClick={share}>
          Share My Results
        </button>
        {onRestart && (
          <button className="btn ghost" onClick={onRestart}>
            Play Again
          </button>
        )}
        {onExit && (
          <button className="btn ghost" onClick={onExit}>
            Back to Lab
          </button>
        )}
      </div>

      <AnimatePresence>
        {copied && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            ✓ Copied to your clipboard
          </motion.div>
        )}
      </AnimatePresence>

      {!practice && (
        <div className="come-back">New puzzle at midnight — come back tomorrow.</div>
      )}

      <div className="deck">
        <div className="deck-head">Today's Recap</div>
        <AnimatePresence mode="wait">
          <motion.div
            key={logo.id}
            className="deck-card"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
          >
            <div className="deck-stack">
              <div className="deck-plate deck-yours">
                <logo.Mark colors={result.perSlot.map((s) => s.guess)} cut={STAGE_BG} />
                <span className="deck-plate-label">Yours</span>
              </div>
              <div className="deck-plate deck-real">
                <logo.Mark colors={logo.colors} cut={STAGE_BG} />
                <span className="deck-plate-label">Real</span>
              </div>
            </div>
            <StoryBody logo={logo} />
          </motion.div>
        </AnimatePresence>
        <div className="deck-nav">
          <button
            className="btn ghost"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            ←
          </button>
          <span className="deck-count">
            {page + 1} / {results.length}
          </span>
          <button
            className="btn ghost"
            onClick={() => setPage((p) => Math.min(results.length - 1, p + 1))}
            disabled={page === results.length - 1}
          >
            →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ---------- helpers ----------

function Chip({ label, hex }) {
  return (
    <div className="chip">
      <span className="chip-sw" style={{ background: hex }} />
      <span className="chip-txt">
        <span className="chip-label">{label}</span>
        <span className="chip-hex">{hex}</span>
      </span>
    </div>
  );
}

function bucketEmoji(base) {
  if (base >= 90) return "🟩";
  if (base >= 70) return "🟨";
  if (base >= 40) return "🟧";
  return "🟥";
}

function revealTint(result) {
  return result.base >= 70 ? "#7CE7A6" : result.base >= 40 ? "#F5C451" : "#F58585";
}

function luminance(hex) {
  const cc = hex.replace("#", "");
  const r = parseInt(cc.slice(0, 2), 16);
  const g = parseInt(cc.slice(2, 4), 16);
  const b = parseInt(cc.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

// Button tinting for a logo's palette: one color paints, several fan out as a
// left→right gradient (never blend them — that just makes mud). Text contrast
// is judged against the average luminance across the palette.
function btnBg(cols) {
  return cols.length > 1 ? `linear-gradient(90deg, ${cols.join(", ")})` : cols[0];
}
function readableOnAll(cols) {
  const avg = cols.reduce((a, c) => a + luminance(c), 0) / cols.length;
  return avg > 0.6 ? "#101216" : "#ffffff";
}
