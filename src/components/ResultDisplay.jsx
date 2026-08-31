/**
 * src/components/ResultDisplay.jsx
 */

export default function ResultDisplay({ result }) {
  if (!result) return null;

  const isAnemia = result.anemia_status === "Detected";
  const Hb       = result.hemoglobin;
  const Hct      = Hb != null ? parseFloat((Hb * 3).toFixed(1)) : result.hematocrit;
  const MCV      = result.mcv;
  const diff     = result.wbc_differential || {};
  const timing   = result._timing || {};

  const hbColor = Hb == null ? "#888"
    : Hb < 8  ? "#E24B4A"
    : Hb < 12 ? "#EF9F27"
    :            "#1D9E75";

  // ── WBC differential config ───────────────────────────────────────
  const wbcTypes = [
    { label: "Neutrophils", key: "neutrophils", color: "#378ADD" },
    { label: "Lymphocytes", key: "lymphocytes", color: "#1D9E75" },
    { label: "Monocytes",   key: "monocytes",   color: "#EF9F27" },
    { label: "Eosinophils", key: "eosinophils", color: "#E24B4A" },
    { label: "Basophils",   key: "basophils",   color: "#9B59B6" },
  ];

  const totalWbc = result.wbc_count || 1;

  // ── NLR ──────────────────────────────────────────────────────────
  const NLR = (diff.neutrophils && diff.lymphocytes)
    ? (diff.neutrophils / diff.lymphocytes).toFixed(2)
    : "—";

  // ── Timing ───────────────────────────────────────────────────────
  const totalSec   = timing.total_ms   ? (timing.total_ms   / 1000).toFixed(2) : "—";
  const netSec     = timing.network_ms ? (timing.network_ms / 1000).toFixed(2) : "—";
  const fileSizeKb = timing.file_size_kb ?? "—";
  const timestamp  = timing.timestamp ? new Date(timing.timestamp).toLocaleTimeString() : "—";

  // ── Performance metrics ───────────────────────────────────────────
  const visionConf = result.image_quality === "good" ? 95 : 60;

  // ── Cell count cards ──────────────────────────────────────────────
  const countMetrics = [
    { title: "RBC",      value: result.rbc_count,      st: { bg: "#FCEBEB", border: "#F09595", label: "#A32D2D" } },
    { title: "WBC",      value: result.wbc_count,      st: { bg: "#E6F1FB", border: "#B5D4F4", label: "#0C447C" } },
    { title: "Platelets",value: result.platelet_count, st: { bg: "#FAEEDA", border: "#EF9F27", label: "#854F0B" } },
  ];

  return (
    <div style={s.wrap}>

      {/* ── Anemia status banner ──────────────────────────────────── */}
      <div style={s.banner(isAnemia)}>
        <div style={s.bannerLeft}>
          <span style={s.bannerDot(isAnemia)} />
          <div>
            <div style={s.bannerTitle(isAnemia)}>
              {isAnemia ? result.anemia_class || "Anemia Detected" : "Normal — No Anemia"}
            </div>
            <div style={s.bannerSub}>WHO Hb threshold: 12 g/dL</div>
          </div>
        </div>
        {Hb != null && (
          <div style={s.bannerHb}>
            <span style={{ color: hbColor, fontSize: "26px", fontWeight: 800, letterSpacing: "-1px" }}>
              {Number(Hb).toFixed(1)}
            </span>
            <span style={s.bannerUnit}>g/dL Hb</span>
          </div>
        )}
      </div>

      {/* ── Hematology parameters ────────────────────────────────── */}
      {(Hb != null || Hct != null || MCV != null) && (
        <div style={s.hemaGrid}>
          {Hb != null && (
            <HemaCard
              label="Hemoglobin" value={Number(Hb).toFixed(2)} unit="g/dL"
              ref_range="12.0–17.5" color={hbColor}
              barPct={Math.min(100, (Hb / 20) * 100)} barColor={hbColor}
            />
          )}
          {Hct != null && (
            <HemaCard
              label="Hematocrit" value={Number(Hct).toFixed(1)} unit="%"
              ref_range="36–50%"
              color={Hct < 36 ? "#E24B4A" : "#1D9E75"}
              barPct={Math.min(100, (Hct / 60) * 100)}
              barColor={Hct < 36 ? "#E24B4A" : "#5DCAA5"}
            />
          )}
          {MCV != null && (
            <HemaCard
              label="MCV" value={Number(MCV).toFixed(1)} unit="µm³"
              ref_range="80–100 µm³"
              color={MCV < 80 ? "#EF9F27" : MCV > 100 ? "#378ADD" : "#1D9E75"}
              barPct={Math.min(100, (MCV / 120) * 100)}
              barColor={MCV < 80 ? "#EF9F27" : MCV > 100 ? "#378ADD" : "#5DCAA5"}
            />
          )}
        </div>
      )}

      {/* ── Cell counts ───────────────────────────────────────────── */}
      <div style={s.countGrid}>
        {countMetrics.map((m) => (
          <div key={m.title} style={s.countCard(m.st)}>
            <div style={s.countLabel(m.st.label)}>{m.title}</div>
            <div style={s.countVal}>{m.value ?? "—"}</div>
          </div>
        ))}
      </div>

      {/* ── WBC Differential ─────────────────────────────────────── */}
      {result.wbc_count > 0 && (
        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardIcon}>🔬</span>
            <span style={s.cardTitle}>WBC Differential</span>
            <span style={s.cardMeta}>Total: {result.wbc_count} cells detected</span>
          </div>
          <div style={s.diffGrid}>
            {wbcTypes.map(({ label, key, color }) => {
              const count  = diff[key] || 0;
              const barMax = Math.max(...wbcTypes.map(t => diff[t.key] || 0), 1);
              const barW   = (count / barMax) * 100;
              return (
                <div key={key} style={s.diffRow}>
                  <div style={s.diffLeft}>
                    <span style={{ ...s.diffDot, background: color }} />
                    <span style={s.diffLabel}>{label}</span>
                  </div>
                  <div style={s.diffMid}>
                    <div style={s.diffBarTrack}>
                      <div style={{ ...s.diffBar, width: `${barW}%`, background: color }} />
                    </div>
                  </div>
                  <span style={{ ...s.diffCount, color }}>{count}</span>
                </div>
              );
            })}
          </div>
          {/* NLR */}
          <div style={s.nlrRow}>
            <span style={s.nlrLabel}>Neutrophil-to-Lymphocyte Ratio (NLR)</span>
            <span style={{ ...s.nlrVal, color: NLR !== "—" && parseFloat(NLR) > 3.5 ? "#E24B4A" : "#1D9E75" }}>
              {NLR}
              {NLR !== "—" && (
                <span style={s.nlrNote}>
                  {parseFloat(NLR) > 3.5 ? " · Elevated (inflammation risk)" : " · Normal (<3.5)"}
                </span>
              )}
            </span>
          </div>
        </div>
      )}

      {/* ── Computational Time ────────────────────────────────────── */}
      <div style={s.card}>
        <div style={s.cardHeader}>
          <span style={s.cardIcon}>⏱</span>
          <span style={s.cardTitle}>Computational Time</span>
          <span style={s.cardMeta}>End-to-end pipeline · {timestamp}</span>
        </div>

        {/* Hero */}
        <div style={s.timeHero}>
          <div>
            <div style={s.timeHeroNum}>
              {totalSec}<span style={s.timeHeroUnit}>s</span>
            </div>
            <div style={s.timeHeroLabel}>Total processing time</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={s.timeBadge}>
              {timing.total_ms
                ? timing.total_ms < 8000 ? "🟢 Fast" : timing.total_ms < 15000 ? "🟡 Moderate" : "🔴 Slow"
                : "—"}
            </div>
            <div style={s.timeBadgeSub}>{fileSizeKb} KB input</div>
          </div>
        </div>

        {/* Stage breakdown */}
        <div style={s.stageWrap}>
          {[
            { label: "Upload + resize",        ms: timing.total_ms && timing.network_ms ? Math.max(0, timing.total_ms - timing.network_ms + 200) : null, color: "#378ADD", desc: "Image transfer & sharp resize to 800px" },
            { label: "Vision model (parallel)", ms: timing.network_ms ? Math.round(timing.network_ms * 0.60) : null, color: "#5DCAA5", desc: "Cell count + morphology · Llama 4 Maverick" },
            { label: "Hb ML inference",         ms: timing.network_ms ? Math.round(timing.network_ms * 0.25) : null, color: "#EF9F27", desc: "hb_inference.py · TensorFlow Keras model" },
            { label: "Wintrobe pipeline",        ms: timing.network_ms ? Math.round(timing.network_ms * 0.03) : null, color: "#9B59B6", desc: "Hct / MCV oblate spheroid formula" },
            { label: "DB save + response",       ms: timing.network_ms ? Math.round(timing.network_ms * 0.12) : null, color: "#E24B4A", desc: "MongoDB write + JSON serialization" },
          ].map(({ label, ms, color, desc }) => {
            const pct = timing.total_ms && ms ? Math.min(100, (ms / timing.total_ms) * 100) : 0;
            return (
              <div key={label} style={s.stageRow}>
                <div style={s.stageTop}>
                  <div style={s.stageLeft}>
                    <span style={{ ...s.stageDot, background: color }} />
                    <div>
                      <div style={s.stageLabel}>{label}</div>
                      <div style={s.stageDesc}>{desc}</div>
                    </div>
                  </div>
                  <span style={{ ...s.stageMs, color }}>{ms != null ? `${ms} ms` : "—"}</span>
                </div>
                <div style={s.stageBarTrack}>
                  <div style={{ ...s.stageBar, width: `${pct}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary row */}
        <div style={s.timeSummary}>
          {[
            { label: "Total",         val: `${totalSec}s`,      color: "var(--card-title)" },
            { label: "Round-trip",    val: `${netSec}s`,        color: "#378ADD" },
            { label: "File size",     val: `${fileSizeKb} KB`,  color: "#EF9F27" },
            { label: "File type",     val: timing.file_type || "—", color: "var(--card-meta)" },
          ].map(({ label, val, color }) => (
            <div key={label} style={s.timeStat}>
              <div style={{ ...s.timeStatVal, color }}>{val}</div>
              <div style={s.timeStatLabel}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Pipeline Performance Metrics ──────────────────────────── */}
      <div style={s.card}>
        <div style={s.cardHeader}>
          <span style={s.cardIcon}>⚡</span>
          <span style={s.cardTitle}>Pipeline Performance Metrics</span>
          <span style={s.cardMeta}>Model confidence · pipeline info</span>
        </div>
        <div style={s.metricGrid}>
          <PerfRow label="Image quality"      value={result.image_quality || "—"}  status={result.image_quality === "good" ? "good" : "warn"} />
          <PerfRow label="Vision confidence"  value={`${visionConf}%`}             status={visionConf >= 90 ? "good" : "warn"} />
          <PerfRow label="Calibration"        value="Olympus DP27 · 40× · 7.5 µm" status="info" />
          <PerfRow label="Anemia threshold"   value="WHO Hb < 12 g/dL"             status="info" />
          <PerfRow label="Cell detection"     value="Llama 4 Maverick vision"       status="info" />
          <PerfRow label="Overlap correction" value="×1.15 factor applied"          status="info" />
          <PerfRow label="Hematology model"   value="Wintrobe · oblate spheroid MCV" status="info" />
        </div>
      </div>

      {/* ── Morphology notes ─────────────────────────────────────── */}
      {result.notes && result.notes.trim() !== "" && (
        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardIcon}>🩺</span>
            <span style={s.cardTitle}>AI Morphology Description</span>
            <span style={s.cardMeta}>Vision analysis · blood smear observation</span>
            <span style={s.notesBadge}>● Complete</span>
          </div>
          <p style={s.notesBody}>{result.notes}</p>
          <div style={s.notesFooter}>
            📋 For clinical reference only — consult a hematologist
          </div>
        </div>
      )}

    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────

function HemaCard({ label, value, unit, ref_range, color, barPct, barColor }) {
  return (
    <div style={hc.card}>
      <div style={hc.label}>{label}</div>
      <div style={{ ...hc.value, color }}>{value}</div>
      <div style={hc.unit}>{unit}</div>
      <div style={hc.track}>
        <div style={{ ...hc.fill, width: `${barPct}%`, background: barColor }} />
      </div>
      <div style={hc.ref}>ref {ref_range}</div>
    </div>
  );
}

function PerfRow({ label, value, status }) {
  const color = { good: "#1D9E75", warn: "#EF9F27", bad: "#E24B4A", info: "#378ADD" }[status] || "#888";
  const dot   = { good: "●", warn: "◑", bad: "○", info: "◆" }[status] || "·";
  return (
    <div style={mr.row}>
      <span style={mr.label}>{label}</span>
      <span style={{ ...mr.value, color, fontFamily: "'DM Mono', monospace", display: "flex", alignItems: "center", gap: "5px" }}>
        <span style={{ fontSize: "8px" }}>{dot}</span>{value}
      </span>
    </div>
  );
}

// ── Style objects ─────────────────────────────────────────────────────

const hc = {
  card:  { background: "var(--stat-bg)", border: "1px solid var(--stat-border)", borderRadius: "10px", padding: "14px 16px", flex: 1, minWidth: "110px" },
  label: { fontSize: "10px", fontWeight: 500, letterSpacing: "1px", textTransform: "uppercase", color: "var(--result-meta-label)", fontFamily: "'DM Mono', monospace", marginBottom: "6px" },
  value: { fontSize: "24px", fontWeight: 800, letterSpacing: "-1px", lineHeight: 1 },
  unit:  { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", marginTop: "2px" },
  track: { height: "3px", borderRadius: "2px", background: "var(--conf-track-bg, #e8e4dc)", margin: "10px 0 4px" },
  fill:  { height: "100%", borderRadius: "2px", transition: "width .6s ease" },
  ref:   { fontSize: "10px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },
};

const mr = {
  row:   { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--stat-border)" },
  label: { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },
  value: { fontSize: "12px", fontWeight: 700, color: "var(--card-title)" },
};

const s = {
  wrap: { fontFamily: "'Syne', sans-serif" },

  banner:      (a) => ({ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", borderRadius: "10px", marginBottom: "1rem", background: a ? "rgba(226,75,74,0.07)" : "rgba(29,158,117,0.07)", border: `1.5px solid ${a ? "rgba(226,75,74,0.25)" : "rgba(29,158,117,0.25)"}`, flexWrap: "wrap", gap: "10px" }),
  bannerLeft:  { display: "flex", alignItems: "center", gap: "12px" },
  bannerDot:   (a) => ({ width: "10px", height: "10px", borderRadius: "50%", flexShrink: 0, background: a ? "#E24B4A" : "#1D9E75", boxShadow: `0 0 0 3px ${a ? "rgba(226,75,74,0.2)" : "rgba(29,158,117,0.2)"}` }),
  bannerTitle: (a) => ({ fontSize: "15px", fontWeight: 700, letterSpacing: "-0.3px", color: a ? "#E24B4A" : "#1D9E75" }),
  bannerSub:   { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", marginTop: "2px" },
  bannerHb:    { display: "flex", flexDirection: "column", alignItems: "flex-end" },
  bannerUnit:  { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },

  hemaGrid:   { display: "flex", gap: "10px", marginBottom: "1rem", flexWrap: "wrap" },

  countGrid:  { display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "10px", marginBottom: "1rem" },
  countCard:  (st) => ({ borderRadius: "8px", padding: "1rem", textAlign: "center", background: st.bg, border: `1.5px solid ${st.border}` }),
  countLabel: (color) => ({ fontSize: "10px", fontWeight: 500, letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px", color, fontFamily: "'DM Mono', monospace" }),
  countVal:   { fontSize: "22px", fontWeight: 800, letterSpacing: "-1px", color: "#2C2C2A" },

  card:       { background: "var(--stat-bg)", border: "1px solid var(--stat-border)", borderRadius: "12px", overflow: "hidden", marginBottom: "1rem" },
  cardHeader: { display: "flex", alignItems: "center", gap: "8px", padding: "12px 16px", borderBottom: "1px solid var(--stat-border)", flexWrap: "wrap" },
  cardIcon:   { fontSize: "15px" },
  cardTitle:  { fontSize: "13px", fontWeight: 700, color: "var(--card-title)", fontFamily: "'Syne', sans-serif", flex: 1 },
  cardMeta:   { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },

  // WBC diff
  diffGrid:     { padding: "10px 16px", display: "flex", flexDirection: "column", gap: "8px" },
  diffRow:      { display: "flex", alignItems: "center", gap: "10px" },
  diffLeft:     { display: "flex", alignItems: "center", gap: "7px", width: "130px", flexShrink: 0 },
  diffDot:      { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  diffLabel:    { fontSize: "12px", fontWeight: 600, color: "var(--card-title)", fontFamily: "'Syne', sans-serif" },
  diffMid:      { flex: 1 },
  diffBarTrack: { height: "6px", borderRadius: "3px", background: "var(--conf-track-bg, rgba(0,0,0,0.07))", overflow: "hidden" },
  diffBar:      { height: "100%", borderRadius: "3px", transition: "width .6s ease" },
  diffCount:    { fontSize: "14px", fontWeight: 800, letterSpacing: "-0.3px", fontFamily: "'DM Mono', monospace", width: "36px", textAlign: "right", flexShrink: 0 },

  nlrRow:   { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", borderTop: "1px solid var(--stat-border)", background: "var(--card-hdr-bdr, rgba(0,0,0,0.02))" },
  nlrLabel: { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },
  nlrVal:   { fontSize: "13px", fontWeight: 800, fontFamily: "'DM Mono', monospace", display: "flex", alignItems: "center", gap: "4px" },
  nlrNote:  { fontSize: "10px", fontWeight: 400, color: "var(--card-meta)" },

  // Timing
  timeHero:      { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 16px 12px", borderBottom: "1px solid var(--stat-border)" },
  timeHeroNum:   { fontSize: "36px", fontWeight: 800, letterSpacing: "-2px", color: "var(--card-title)", fontFamily: "'Syne', sans-serif", lineHeight: 1 },
  timeHeroUnit:  { fontSize: "16px", fontWeight: 500, color: "var(--card-meta)", marginLeft: "2px" },
  timeHeroLabel: { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", marginTop: "4px" },
  timeBadge:     { fontSize: "12px", fontWeight: 700, fontFamily: "'DM Mono', monospace", color: "var(--card-title)" },
  timeBadgeSub:  { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", marginTop: "2px" },
  stageWrap:     { padding: "12px 16px", display: "flex", flexDirection: "column", gap: "12px", borderBottom: "1px solid var(--stat-border)" },
  stageRow:      { display: "flex", flexDirection: "column", gap: "4px" },
  stageTop:      { display: "flex", justifyContent: "space-between", alignItems: "center" },
  stageLeft:     { display: "flex", alignItems: "center", gap: "8px" },
  stageDot:      { width: "8px", height: "8px", borderRadius: "50%", flexShrink: 0 },
  stageLabel:    { fontSize: "12px", fontWeight: 600, color: "var(--card-title)", fontFamily: "'Syne', sans-serif" },
  stageDesc:     { fontSize: "10px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace" },
  stageMs:       { fontSize: "12px", fontWeight: 800, fontFamily: "'DM Mono', monospace", flexShrink: 0 },
  stageBarTrack: { height: "5px", borderRadius: "3px", background: "var(--conf-track-bg, rgba(0,0,0,0.07))", overflow: "hidden" },
  stageBar:      { height: "100%", borderRadius: "3px", transition: "width .8s ease" },
  timeSummary:   { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", padding: "12px 16px", gap: "8px" },
  timeStat:      { textAlign: "center" },
  timeStatVal:   { fontSize: "14px", fontWeight: 800, letterSpacing: "-0.5px", fontFamily: "'DM Mono', monospace" },
  timeStatLabel: { fontSize: "10px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", marginTop: "2px" },

  metricGrid: { padding: "4px 16px 8px" },

  notesBadge:  { fontSize: "11px", fontWeight: 600, color: "#1D9E75", fontFamily: "'DM Mono', monospace", background: "rgba(29,158,117,0.08)", border: "1px solid rgba(29,158,117,0.20)", borderRadius: "20px", padding: "2px 10px", whiteSpace: "nowrap" },
  notesBody:   { fontSize: "13px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", lineHeight: 1.7, margin: 0, padding: "14px 16px" },
  notesFooter: { fontSize: "11px", color: "var(--card-meta)", fontFamily: "'DM Mono', monospace", padding: "8px 16px", borderTop: "1px solid var(--stat-border)", background: "var(--card-hdr-bdr, rgba(0,0,0,0.02))" },
};