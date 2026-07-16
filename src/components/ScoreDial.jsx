import { useEffect, useState } from "react";
import { motion, useMotionValue, animate } from "motion/react";

// Circular dial that sweeps + counts up to `score` (0..100).
export default function ScoreDial({ score, color, unit = "pts" }) {
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  const pct = Math.max(0, Math.min(100, score)) / 100;

  const [display, setDisplay] = useState(0);
  const count = useMotionValue(0);

  useEffect(() => {
    const controls = animate(count, score, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return controls.stop;
  }, [score, count]);

  return (
    <div className="dial">
      <svg viewBox="0 0 128 128" width="128" height="128">
        <circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          transform="rotate(-90 64 64)"
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: CIRC * (1 - pct) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="dial-label">
        <span className="dial-number">{display}</span>
        {unit && <span className="dial-unit">{unit}</span>}
      </div>
    </div>
  );
}
