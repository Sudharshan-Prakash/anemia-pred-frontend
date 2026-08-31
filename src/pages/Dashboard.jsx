/**
 * src/pages/Dashboard.jsx
 */

import { useState, useEffect } from "react";
import { getHistory, deleteAnalysis } from "../services/api";

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory(1, 50)
      .then(res => setHistory(res.data.data))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  const deleteItem = async (id) => {
    try {
      await deleteAnalysis(id);
      setHistory(prev => prev.filter(h => h.id !== id));
    } catch {
      alert("Could not delete.");
    }
  };

  const anemiaCount = history.filter(h => h.anemia_status === "Detected").length;
  const normalCount = history.filter(h => h.anemia_status === "Normal").length;
  const avgHb = history.filter(h => h.hemoglobin != null).length > 0
    ? (history.reduce((sum, h) => sum + (h.hemoglobin || 0), 0) / history.filter(h => h.hemoglobin != null).length).toFixed(1)
    : "—";

  const stats = [
    { label: "Total scans",     value: history.length, color: "var(--card-title)" },
    { label: "Anemia detected", value: anemiaCount,    color: "#E24B4A" },
    { label: "Normal results",  value: normalCount,    color: "#1D9E75" },
    { label: "Avg Hb (g/dL)",  value: avgHb,          color: "#378ADD" },
  ];

  return (
    <div style={s.page}>
      {/* Stat boxes */}
      <div style={s.statGrid}>
        {stats.map(st => (
          <div key={st.label} style={s.statBox}>
            <div style={{ ...s.statNum, color: st.color }}>{st.value}</div>
            <div style={s.statLabel}>{st.label}</div>
          </div>
        ))}
      </div>

      {/* History card */}
      <div style={s.card}>
        <div style={s.sectionTitle}>
          <span style={s.badge}>H</span>
          Analysis history
        </div>

        {loading ? (
          <div style={s.empty}>
            <span className="spinner" style={{ borderTopColor:"#5DCAA5", borderColor:"rgba(93,202,165,0.2)", width:"20px", height:"20px", borderWidth:"3px" }} />
          </div>
        ) : history.length === 0 ? (
          <div style={s.empty}>
            <div style={{ fontSize:"36px", marginBottom:"1rem" }}>📋</div>
            <div style={{ fontSize:"15px", fontWeight:500, marginBottom:"6px", color:"var(--card-title)" }}>No analyses yet</div>
            <div style={{ fontSize:"13px", fontFamily:"'DM Mono',monospace", color:"var(--card-meta)" }}>
              Upload a blood smear on the home page to get started
            </div>
          </div>
        ) : (
          history.map((item, i) => (
            <div key={item.id} style={s.row}>
              <div style={s.rowNum}>{String(history.length - i).padStart(2, "0")}</div>

              <div style={s.rowData}>
                {[
                  { label: "Class",  val: item.anemia_class || item.class },
                  { label: "RBC",    val: item.rbc_count },
                  { label: "WBC",    val: item.wbc_count },
                  { label: "Hb",     val: item.hemoglobin != null ? `${item.hemoglobin} g/dL` : "—" },
                  { label: "Hct",    val: item.hematocrit != null ? `${item.hematocrit}%` : "—" },
                ].map(c => (
                  <div key={c.label}>
                    <div style={s.cellLabel}>{c.label}</div>
                    <div style={s.cellVal}>{c.val ?? "—"}</div>
                  </div>
                ))}
                <div>
                  <div style={s.cellLabel}>Anemia</div>
                  <div style={{
                    ...s.cellVal,
                    color: item.anemia_status === "Detected" ? "#E24B4A" : "#1D9E75"
                  }}>
                    {item.anemia_status ?? "—"}
                  </div>
                </div>
              </div>

              <div style={s.rowTime}>
                {item.created_at ? new Date(item.created_at).toLocaleDateString() : ""}
              </div>

              <button style={s.delBtn} onClick={() => deleteItem(item.id)} title="Delete">×</button>
            </div>
          ))
        )}
      </div>

      <footer style={s.footer}>dashboard — smart blood ai</footer>
    </div>
  );
}

const s = {
  page: { maxWidth:"860px", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", fontFamily:"'Syne', sans-serif" },
  statGrid: { display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:"12px", marginBottom:"2rem" },
  statBox: {
    background:"var(--card-bg)", border:"1px solid var(--card-border)",
    borderRadius:"12px", padding:"1.25rem", textAlign:"center",
    backdropFilter:"blur(20px)",
  },
  statNum: { fontSize:"28px", fontWeight:800, letterSpacing:"-1px" },
  statLabel: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", textTransform:"uppercase", letterSpacing:".5px", marginTop:"4px" },
  card: { background:"var(--card-bg)", border:"1px solid var(--card-border)", borderRadius:"16px", padding:"2rem", backdropFilter:"blur(20px)", boxShadow:"var(--card-shadow)" },
  sectionTitle: { fontSize:"18px", fontWeight:700, letterSpacing:"-0.5px", marginBottom:"1.5rem", display:"flex", alignItems:"center", gap:"10px", color:"var(--card-title)" },
  badge: { width:"28px", height:"28px", borderRadius:"50%", background:"var(--icon-bg)", border:"1px solid var(--icon-border)", color:"var(--card-title)", fontSize:"12px", fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  empty: { textAlign:"center", padding:"3rem 1rem", color:"var(--card-meta)", display:"flex", flexDirection:"column", alignItems:"center", gap:"8px" },
  row: { display:"flex", alignItems:"center", gap:"1rem", background:"var(--stat-bg)", border:"1px solid var(--stat-border)", borderRadius:"10px", padding:"1rem 1.25rem", marginBottom:"10px" },
  rowNum: { width:"36px", height:"36px", borderRadius:"50%", background:"var(--icon-bg)", border:"1px solid var(--icon-border)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:700, color:"var(--card-meta)", flexShrink:0, fontFamily:"'DM Mono',monospace" },
  rowData: { flex:1, display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:"8px" },
  cellLabel: { fontSize:"10px", color:"var(--result-meta-label)", fontFamily:"'DM Mono',monospace", textTransform:"uppercase", letterSpacing:".5px", marginBottom:"2px" },
  cellVal: { fontSize:"13px", fontWeight:700, fontFamily:"'DM Mono',monospace", color:"var(--count-val-color)" },
  rowTime: { fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", flexShrink:0 },
  delBtn: { width:"30px", height:"30px", borderRadius:"50%", border:"1px solid var(--card-border)", background:"none", cursor:"pointer", color:"#e05c5c", fontSize:"18px", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" },
  footer: { textAlign:"center", padding:"2rem", fontSize:"12px", color:"var(--footer-color)", fontFamily:"'DM Mono',monospace", marginTop:"2rem", borderTop:"1px solid var(--divider-line)" },
};
