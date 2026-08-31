/**
 * src/pages/History.jsx
 */

import { useEffect, useState } from "react";
import { getHistory, deleteAnalysis } from "../services/api";

export default function History() {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    getHistory()
      .then(res => setData(res.data.data))
      .catch(() => setError("Could not load history."))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteAnalysis(id);
      setData(prev => prev.filter(d => d.id !== id));
    } catch {
      alert("Could not delete.");
    }
  };

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>Analysis History</h1>
        <span style={s.count}>{data.length} result{data.length !== 1 ? "s" : ""}</span>
      </div>

      {loading && (
        <div style={s.stateBox}>
          <span className="spinner" style={{ borderTopColor:"#5DCAA5", borderColor:"rgba(93,202,165,0.2)" }} />
          <span style={s.stateText}>Loading history…</span>
        </div>
      )}

      {error && <div style={s.errorBox}>⚠ {error}</div>}

      {!loading && !error && data.length === 0 && (
        <div style={s.emptyBox}>
          <div style={s.emptyIcon}>📋</div>
          <div style={s.emptyTitle}>No history yet</div>
          <div style={s.emptyBody}>Upload a blood smear on the home page to get started.</div>
        </div>
      )}

      {!loading && data.map((item, i) => {
        const isAnemia = item.anemia_status === "Detected";
        const Hb       = item.hemoglobin;
        const hbColor  = Hb == null ? "var(--count-val-color)"
          : Hb < 8  ? "#E24B4A"
          : Hb < 12 ? "#EF9F27"
          :            "#1D9E75";

        const metrics = [
          { label: "Classification", value: item.anemia_class || item.class, wide: true },
          { label: "RBC count",      value: item.rbc_count },
          { label: "WBC count",      value: item.wbc_count },
          { label: "Platelets",      value: item.platelet_count },
          { label: "Hemoglobin",     value: Hb != null ? `${Hb} g/dL` : null, color: hbColor },
          { label: "Hematocrit",     value: item.hematocrit != null ? `${item.hematocrit}%` : null },
          { label: "MCV",            value: item.mcv != null ? `${item.mcv} µm³` : null },
          { label: "Anemia status",  value: item.anemia_status, color: isAnemia ? "#E24B4A" : "#1D9E75" },
        ].filter(m => m.value != null);

        return (
          <div key={item.id} style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.rowNum}>{String(data.length - i).padStart(2, "0")}</div>
              <span style={s.timestamp}>{new Date(item.created_at).toLocaleString()}</span>
              <button style={s.delBtn} onClick={() => handleDelete(item.id)} title="Delete">×</button>
            </div>

            <div style={s.grid}>
              {metrics.map(m => (
                <div key={m.label} style={{ ...s.metric, ...(m.wide ? s.metricWide : {}) }}>
                  <div style={s.metricLabel}>{m.label}</div>
                  <div style={{ ...s.metricVal, ...(m.color ? { color: m.color } : {}) }}>{m.value}</div>
                </div>
              ))}
            </div>

            {item.notes && (
              <div style={s.notes}>
                <span style={s.notesLabel}>Notes · </span>{item.notes}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const s = {
  page: { maxWidth:"860px", margin:"0 auto", padding:"2.5rem 1.5rem 4rem", fontFamily:"'Syne',sans-serif" },
  pageHeader: { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"2rem" },
  pageTitle: { fontSize:"24px", fontWeight:800, letterSpacing:"-0.8px", margin:0, color:"var(--card-title)" },
  count: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", letterSpacing:".5px", textTransform:"uppercase" },
  stateBox: { display:"flex", alignItems:"center", justifyContent:"center", gap:"12px", padding:"3rem" },
  stateText: { color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", fontSize:"13px" },
  errorBox: { padding:"12px 16px", borderRadius:"10px", background:"var(--error-bg)", border:"1px solid var(--error-border)", fontSize:"13px", color:"#e05c5c", fontFamily:"'DM Mono',monospace", marginBottom:"1rem" },
  emptyBox: { textAlign:"center", padding:"4rem 1rem", color:"var(--card-meta)" },
  emptyIcon: { fontSize:"40px", marginBottom:"1rem" },
  emptyTitle: { fontSize:"16px", fontWeight:700, color:"var(--card-title)", marginBottom:"6px" },
  emptyBody: { fontSize:"13px", fontFamily:"'DM Mono',monospace" },
  card: { background:"var(--card-bg)", border:"1px solid var(--card-border)", borderRadius:"16px", padding:"1.5rem", backdropFilter:"blur(20px)", boxShadow:"var(--card-shadow)", marginBottom:"1rem" },
  cardHeader: { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.25rem", paddingBottom:"1rem", borderBottom:"1px solid var(--card-hdr-bdr)" },
  rowNum: { width:"32px", height:"32px", borderRadius:"50%", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:700, color:"var(--card-meta)", fontFamily:"'DM Mono',monospace" },
  timestamp: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", flex:1, textAlign:"center" },
  delBtn: { width:"28px", height:"28px", borderRadius:"50%", border:"1px solid var(--card-border)", background:"none", cursor:"pointer", color:"#e05c5c", fontSize:"18px", lineHeight:1, display:"flex", alignItems:"center", justifyContent:"center" },
  grid: { display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(130px,1fr))", gap:"10px" },
  metric: { background:"var(--stat-bg)", border:"1px solid var(--stat-border)", borderRadius:"10px", padding:"10px 12px" },
  metricWide: { gridColumn:"span 2" },
  metricLabel: { fontSize:"10px", color:"var(--result-meta-label)", fontFamily:"'DM Mono',monospace", textTransform:"uppercase", letterSpacing:".5px", marginBottom:"4px" },
  metricVal: { fontSize:"15px", fontWeight:800, letterSpacing:"-0.3px", color:"var(--count-val-color)" },
  notes: { marginTop:"1rem", fontSize:"12px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", padding:"8px 12px", borderRadius:"8px", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", lineHeight:1.6 },
  notesLabel: { fontWeight:700, color:"var(--result-meta-label)" },
};
