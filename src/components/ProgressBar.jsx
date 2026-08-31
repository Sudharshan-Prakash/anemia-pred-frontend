/**
 * src/components/ProgressBar.jsx
 * Animated step-by-step progress indicator shown during image analysis.
 */

import { useState, useEffect } from "react";

const STEPS = [
  "Preprocessing image",
  "Detecting cells",
  "Classifying types",
  "Analyzing anemia",
];

export default function ProgressBar() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= STEPS.length) return;
    const timer = setTimeout(() => setStep((p) => p + 1), 700);
    return () => clearTimeout(timer);
  }, [step]);

  const percent = Math.round((step / STEPS.length) * 100);

  return (
    <div style={s.wrap}>
      <div style={s.labelRow}>
        <span style={s.stepText}>
          {step < STEPS.length ? `${STEPS[step]}…` : "✓ Complete"}
        </span>
        <span style={s.pct}>{percent}%</span>
      </div>
      <div style={s.track}>
        <div style={s.fill(percent)} />
      </div>
      {/* Step dots */}
      <div style={s.dots}>
        {STEPS.map((_, i) => (
          <div key={i} style={s.dot(i < step)} />
        ))}
      </div>
    </div>
  );
}

const s = {
  wrap: {
    marginTop:  "1.25rem",
    fontFamily: "'DM Mono', monospace",
  },
  labelRow: {
    display:        "flex",
    justifyContent: "space-between",
    alignItems:     "center",
    marginBottom:   "8px",
  },
  stepText: {
    fontSize: "12px",
    color:    "var(--card-meta)",
  },
  pct: {
    fontSize:   "12px",
    fontWeight: 700,
    color:      "#5DCAA5",
  },
  track: {
    height:       "4px",
    background:   "var(--conf-track-bg, #e8e4dc)",
    borderRadius: "2px",
    overflow:     "hidden",
  },
  fill: (pct) => ({
    height:     "100%",
    width:      `${pct}%`,
    background: "linear-gradient(90deg, #5DCAA5, #378ADD)",
    transition: "width .4s ease",
  }),
  dots: {
    display:        "flex",
    gap:            "6px",
    marginTop:      "10px",
    justifyContent: "center",
  },
  dot: (done) => ({
    width:        "6px",
    height:       "6px",
    borderRadius: "50%",
    background:   done ? "#5DCAA5" : "var(--conf-track-bg, #e8e4dc)",
    transition:   "background .3s",
  }),
};