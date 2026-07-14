import { useRef, useCallback } from "react";
import { motion } from "motion/react";
import { hsvToHex } from "../color.js";

// A tactile HSV picker: drag on the saturation/value field, drag the hue rail.
// State (h, s, v) is owned by the parent so the whole app can react live.
export default function ColorPicker({ hsv, onChange, disabled }) {
  const [h, s, v] = hsv;
  const fieldRef = useRef(null);
  const hueRef = useRef(null);

  const hueColor = hsvToHex(h, 1, 1);
  const current = hsvToHex(h, s, v);

  const handleField = useCallback(
    (clientX, clientY) => {
      const el = fieldRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const ns = clamp((clientX - r.left) / r.width);
      const nv = clamp(1 - (clientY - r.top) / r.height);
      onChange([h, ns, nv]);
    },
    [h, onChange]
  );

  const handleHue = useCallback(
    (clientX) => {
      const el = hueRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nh = clamp((clientX - r.left) / r.width) * 360;
      onChange([nh, s, v]);
    },
    [s, v, onChange]
  );

  const drag = (handler) => (e) => {
    if (disabled) return;
    e.preventDefault();
    const move = (ev) => {
      const p = ev.touches ? ev.touches[0] : ev;
      handler(p.clientX, p.clientY);
    };
    move(e.nativeEvent);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="picker" data-disabled={disabled ? "" : undefined}>
      <div
        ref={fieldRef}
        className="sv-field"
        style={{ background: hueColor }}
        onPointerDown={drag((x, y) => handleField(x, y))}
      >
        <div className="sv-white" />
        <div className="sv-black" />
        <motion.div
          className="sv-thumb"
          style={{ background: current }}
          animate={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%` }}
          transition={{ type: "spring", stiffness: 700, damping: 40 }}
        />
      </div>

      <div
        ref={hueRef}
        className="hue-rail"
        onPointerDown={drag((x) => handleHue(x))}
      >
        <motion.div
          className="hue-thumb"
          style={{ background: hueColor }}
          animate={{ left: `${(h / 360) * 100}%` }}
          transition={{ type: "spring", stiffness: 700, damping: 40 }}
        />
      </div>

      <div className="readout">
        <span className="swatch-chip" style={{ background: current }} />
        <span className="hex-text">{current}</span>
      </div>
    </div>
  );
}

function clamp(n) {
  return Math.min(1, Math.max(0, n));
}
