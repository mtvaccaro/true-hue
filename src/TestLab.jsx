// TestLab.jsx — QC mode, reached with ?test in the URL.
//
// Browse the entire logo pool in full color, filter by category / search /
// multi-only, and see how the pool is distributed. Then play any hand-picked
// selection — or everything shown — as one run: no 5-logo daily limit, no
// persistence, no replay lockout (App's practice mode).
import { useMemo, useState } from "react";
import { LOGOS } from "./logos.jsx";
import { CATEGORIES } from "./logo-categories.js";
import wordmarkUrl from "./assets/truehue.svg";

export default function TestLab({ onPlay }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [multisOnly, setMultisOnly] = useState(false);
  const [sel, setSel] = useState(() => new Set());

  const counts = useMemo(() => {
    const m = { All: LOGOS.length };
    for (const c of CATEGORIES)
      m[c] = LOGOS.filter((l) => l.category === c || l.tags.includes(c)).length;
    return m;
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return LOGOS.filter((l) => {
      if (cat !== "All" && l.category !== cat && !l.tags.includes(cat)) return false;
      if (multisOnly && l.colors.length < 2) return false;
      if (needle && !l.name.toLowerCase().includes(needle) && !l.id.includes(needle))
        return false;
      return true;
    });
  }, [q, cat, multisOnly]);

  function toggle(id) {
    setSel((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  const selected = LOGOS.filter((l) => sel.has(l.id));

  return (
    <div className="lab">
      <header className="topbar">
        <div className="brand">
          <img className="brand-logo" src={wordmarkUrl} alt="True Hue" />
          <span className="daily-no">Test Lab</span>
        </div>
        <div className="meta">
          <span className="lab-count">
            {shown.length} shown · {LOGOS.length} total
          </span>
        </div>
      </header>

      <div className="lab-controls">
        <input
          className="lab-search"
          type="search"
          placeholder="Search logos…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <label className="lab-multi">
          <input
            type="checkbox"
            checked={multisOnly}
            onChange={(e) => setMultisOnly(e.target.checked)}
          />
          multi-color only
        </label>
      </div>

      <div className="lab-cats">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            className="lab-cat"
            data-active={c === cat ? "" : undefined}
            onClick={() => setCat(c)}
          >
            {c} <span className="lab-cat-n">{counts[c]}</span>
          </button>
        ))}
      </div>

      <div className="lab-grid">
        {shown.map((l) => (
          <button
            key={l.id}
            className="lab-card"
            data-selected={sel.has(l.id) ? "" : undefined}
            onClick={() => toggle(l.id)}
            title={`${l.name} · ${l.category} · ${l.colors.join(" ")}`}
          >
            <span className="lab-mark">
              <l.Mark colors={l.colors} cut="#ffffff" />
            </span>
            <span className="lab-name">{l.name}</span>
            <span className="lab-meta">
              {l.category}
              {l.colors.length > 1 && ` · ${l.colors.length}c`}
              {l.story && " · 📖"}
            </span>
          </button>
        ))}
        {shown.length === 0 && <div className="lab-empty">No logos match.</div>}
      </div>

      <div className="lab-bar">
        <button
          className="btn primary"
          disabled={selected.length === 0}
          onClick={() => onPlay(selected)}
        >
          Play Selected ({selected.length})
        </button>
        <button
          className="btn ghost"
          disabled={shown.length === 0}
          onClick={() => onPlay(shown)}
        >
          Play All Shown ({shown.length})
        </button>
        <button
          className="btn ghost"
          disabled={selected.length === 0}
          onClick={() => setSel(new Set())}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
