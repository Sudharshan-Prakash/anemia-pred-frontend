/**
 * src/pages/About.jsx
 */

const SPECS = [
  { k: "Analysis engine",    v: "Llama 4 Maverick (via OpenRouter)" },
  { k: "Hb model",          v: "TensorFlow Keras (hb_inference.py)" },
  { k: "RBC detection",     v: "OpenCV Hough circles + vision" },
  { k: "Hb estimation",     v: "ML model + Wintrobe formula" },
  { k: "MCV model",         v: "Oblate spheroid (40x calibration)" },
  { k: "Input formats",     v: "JPG, PNG, TIFF" },
  { k: "Max file size",     v: "10 MB" },
  { k: "Processing time",   v: "~5–12 seconds" },
  { k: "Anemia threshold",  v: "Hb < 12 g/dL (WHO standard)" },
];

const TAGS = [
  "🩸 Red blood cell counting",
  "🧫 White blood cell counting",
  "🧬 Platelet estimation",
  "📐 MCV computation",
  "💉 Hematocrit estimation",
  "🩺 Hemoglobin estimation",
  "🩺 Iron-deficiency anemia",
  "🩺 Severity classification",
];

const COMPUTE = [
  {
    label: "Llama 4 Maverick API",
    sub: "vision · cell counting",
    time: "~2–5s",
    energy: "~0.5 Wh",
    pct: 60,
    color: "#378ADD",
    note: "Remote GPU (OpenRouter)",
  },
  {
    label: "TF Keras Hb model",
    sub: "hb_inference.py",
    time: "~1–3s",
    energy: "~0.02 Wh",
    pct: 25,
    color: "#1D9E75",
    note: "Local CPU inference",
  },
  {
    label: "OpenCV Hough",
    sub: "circle detection",
    time: "<0.5s",
    energy: "<0.01 Wh",
    pct: 10,
    color: "#EF9F27",
    note: "Lightweight CPU math",
  },
  {
    label: "Express + MongoDB",
    sub: "routing · storage",
    time: "<0.2s",
    energy: "~0 Wh",
    pct: 5,
    color: "#888780",
    note: "Mostly idle I/O",
  },
];

export default function About() {
  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.logo}>🔬</div>
        <div>
          <div style={s.h1}>Smart Blood AI</div>
          <div style={s.tagline}>v3.0.0 — vision-based hematology analysis</div>
        </div>
      </div>

      <Card title="What is Smart Blood AI?">
        <p style={s.body}>
          Smart Blood AI analyzes microscopic blood smear images to count RBCs, WBCs,
          and platelets, then applies a hybrid pipeline — a TensorFlow Keras model for
          hemoglobin estimation combined with the clinical Wintrobe hematology formula —
          to compute Hemoglobin, Hematocrit, and MCV. Cell detection is powered by
          Llama 4 Maverick via OpenRouter for robust vision-based analysis across image types.
        </p>
      </Card>

      <Card title="How hemoglobin is estimated">
        <p style={s.body}>
          The pipeline uses two stages: first, a trained Keras model (hb_inference.py)
          predicts hemoglobin directly from image features including cell density, red
          channel intensity, optical density, and pallor fraction. Second, the Wintrobe
          formula cross-validates: RBC radii are calibrated to real-world µm using the
          Olympus DP27 40× scale factor (7.5 µm normocyte diameter), each cell volume
          is modelled as an oblate spheroid (V = 4/3 π a² b) to compute MCV, and
          Hematocrit = (RBC count × MCV / image volume) × 100, clamped to 15–70%.
          Anemia is classified by WHO thresholds (Hb &lt; 12 g/dL).
        </p>
      </Card>

      <Card title="Technical specifications">
        {SPECS.map((sp, i) => (
          <div key={sp.k} style={s.specRow(i === SPECS.length - 1)}>
            <span style={s.specKey}>{sp.k}</span>
            <span style={s.specVal}>{sp.v}</span>
          </div>
        ))}
      </Card>

      {/* ── Compute & Energy Breakdown ──────────────────────────── */}
      <Card title="Compute & energy — per analysis request">
        <div style={s.computeStatRow}>
          {[
            { label: "Total wall time", val: "5–12s", color: "var(--card-title)" },
            { label: "Local energy",    val: "~0.03 Wh", color: "#1D9E75" },
            { label: "Remote energy",   val: "~0.5 Wh",  color: "#378ADD" },
            { label: "Dominant cost",   val: "Vision API", color: "#EF9F27" },
          ].map(st => (
            <div key={st.label} style={s.computeStat}>
              <div style={{ ...s.computeStatVal, color: st.color }}>{st.val}</div>
              <div style={s.computeStatLabel}>{st.label}</div>
            </div>
          ))}
        </div>

        <div style={s.computeDivider} />

        <div style={s.computeLabel}>time &amp; energy split</div>
        {COMPUTE.map((c) => (
          <div key={c.label} style={s.computeRow}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"3px" }}>
              <div style={s.computeRowTitle}>{c.label}</div>
              <div style={{ display:"flex", gap:"10px", alignItems:"baseline" }}>
                <span style={s.computeRowTime}>{c.time}</span>
                <span style={s.computeRowEnergy}>{c.energy}</span>
              </div>
            </div>
            <div style={s.computeRowSub}>{c.sub} · {c.note}</div>
            <div style={{ ...s.barWrap, marginTop:"6px" }}>
              <div style={{ ...s.barFill, width: `${c.pct}%`, background: c.color }} />
            </div>
          </div>
        ))}

        <div style={s.computeNote}>
          <span style={s.computeNoteIcon}>⚡</span>
          The Llama 4 Maverick call is the largest cost — a 32B-parameter vision model running
          on remote multi-GPU hardware. The local TF Keras model and OpenCV detector are
          comparatively lightweight. Keeping the Python process warm (FastAPI instead of
          per-request spawn) would cut local inference time by ~50%.
        </div>
      </Card>

      <Card title="What it detects">
        <div style={s.tagWrap}>
          {TAGS.map(t => <span key={t} style={s.tag}>{t}</span>)}
        </div>
      </Card>

      <div style={s.disclaimer}>
        <h3 style={s.disclaimerTitle}>⚠ Important disclaimer</h3>
        <p style={s.disclaimerBody}>
          Smart Blood AI is intended for clinical research and educational purposes only.
          Hemoglobin and Hematocrit values are computed estimates, not laboratory-grade measurements.
          Always confirm results with a certified CBC report from a qualified hematologist or healthcare provider.
        </p>
      </div>

      <footer style={s.footer}>
        smart blood ai · llama 4 maverick · research use only
      </footer>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div style={s.card}>
      <h3 style={s.cardTitle}>{title}</h3>
      {children}
    </div>
  );
}

const s = {
  page: { maxWidth:"860px", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", fontFamily:"'Syne', sans-serif" },
  header: { display:"flex", alignItems:"center", gap:"1.5rem", marginBottom:"2rem", flexWrap:"wrap" },
  logo: { width:"72px", height:"72px", background:"var(--card-title)", borderRadius:"12px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"28px", flexShrink:0 },
  h1: { fontSize:"28px", fontWeight:800, letterSpacing:"-1px", color:"var(--card-title)" },
  tagline: { fontSize:"13px", color:"var(--card-meta)", fontFamily:"'DM Mono', monospace", marginTop:"4px" },
  card: { background:"var(--card-bg)", border:"1px solid var(--card-border)", borderRadius:"14px", padding:"1.5rem", marginBottom:"1rem", backdropFilter:"blur(20px)", boxShadow:"var(--card-shadow)" },
  cardTitle: { fontSize:"15px", fontWeight:700, letterSpacing:"-.3px", color:"var(--card-title)", margin:"0 0 12px" },
  body: { fontSize:"13px", color:"var(--subtitle-color)", lineHeight:1.7, fontFamily:"'DM Mono', monospace", margin:0 },
  specRow: (last) => ({ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom: last ? "none" : "1px solid var(--card-hdr-bdr)", fontSize:"13px" }),
  specKey: { color:"var(--card-meta)", fontFamily:"'DM Mono', monospace" },
  specVal: { fontWeight:700, color:"var(--card-title)" },
  tagWrap: { display:"flex", flexWrap:"wrap", gap:"6px" },
  tag: { fontSize:"11px", padding:"4px 12px", borderRadius:"12px", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", color:"var(--subtitle-color)", fontFamily:"'DM Mono', monospace" },
  disclaimer: { background:"rgba(224,92,92,0.07)", border:"1px solid rgba(224,92,92,0.2)", borderLeft:"3px solid #E24B4A", borderRadius:"14px", padding:"1.5rem", marginBottom:"1rem" },
  disclaimerTitle: { fontSize:"15px", fontWeight:700, color:"#c0392b", margin:"0 0 10px", letterSpacing:"-.3px" },
  disclaimerBody: { fontSize:"13px", color:"#c0392b", lineHeight:1.7, fontFamily:"'DM Mono', monospace", margin:0, opacity:0.85 },
  footer: { textAlign:"center", padding:"2rem", fontSize:"12px", color:"var(--footer-color)", fontFamily:"'DM Mono', monospace", marginTop:"2rem", borderTop:"1px solid var(--divider-line)" },

  // ── Compute section styles ────────────────────────────────────────
  computeStatRow: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"8px", marginBottom:"1.25rem" },
  computeStat: { background:"var(--stat-bg)", border:"1px solid var(--stat-border)", borderRadius:"10px", padding:"10px 12px", textAlign:"center" },
  computeStatVal: { fontSize:"16px", fontWeight:800, letterSpacing:"-0.5px", marginBottom:"2px" },
  computeStatLabel: { fontSize:"10px", color:"var(--card-meta)", fontFamily:"'DM Mono', monospace", textTransform:"uppercase", letterSpacing:".4px" },
  computeDivider: { borderBottom:"1px solid var(--card-hdr-bdr)", marginBottom:"1rem" },
  computeLabel: { fontSize:"10px", color:"var(--card-meta)", fontFamily:"'DM Mono', monospace", textTransform:"uppercase", letterSpacing:".5px", marginBottom:"10px" },
  computeRow: { marginBottom:"14px" },
  computeRowLeft: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"4px" },
  computeRowTitle: { fontSize:"13px", fontWeight:700, color:"var(--card-title)" },
  computeRowSub: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono', monospace" },
  computeRowRight: { display:"none" },   // times/energy shown inline in sub
  computeRowTime: { fontSize:"12px", fontWeight:700, color:"var(--card-title)", fontFamily:"'DM Mono', monospace" },
  computeRowEnergy: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono', monospace" },
  barWrap: { height:"6px", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", borderRadius:"3px", overflow:"hidden" },
  barFill: { height:"100%", borderRadius:"3px", transition:"width .4s ease" },
  computeNote: { marginTop:"1rem", padding:"12px 14px", borderRadius:"10px", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", fontSize:"12px", color:"var(--subtitle-color)", fontFamily:"'DM Mono', monospace", lineHeight:1.7 },
  computeNoteIcon: { marginRight:"6px" },
};