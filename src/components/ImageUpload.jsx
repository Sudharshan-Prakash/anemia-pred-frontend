import { useState, useRef } from "react";
import { analyzeImage } from "../services/api";
import ProgressBar from "./ProgressBar";

const MAX_SIZE = 10 * 1024 * 1024;

export default function ImageUpload({ setResult }) {
  const [image,    setImage]    = useState(null);
  const [preview,  setPreview]  = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const accept = (file) => {
    if (!file) return;
    if (file.size > MAX_SIZE) { setError("File exceeds 10 MB limit."); return; }
    const ok = ["image/jpeg","image/png","image/tiff","image/jpg"].includes(file.type)
              || /\.(jpe?g|png|tif{1,2})$/i.test(file.name);
    if (!ok) { setError("Please upload a JPG, PNG or TIFF image."); return; }
    setError("");
    setImage(file);
    setFileName(`${file.name}  (${Math.round(file.size/1024)} KB)`);
    setPreview(URL.createObjectURL(file));
  };

  const clear = () => {
    setImage(null); setPreview(null); setFileName(""); setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const analyze = async () => {
    if (!image) return;
    setLoading(true);
    setError("");
    const t0 = performance.now();
    try {
      const fd = new FormData();
      fd.append("image", image);
      const tUploadStart = performance.now();
      const res = await analyzeImage(fd);
      const tDone = performance.now();
      setResult({
        ...res.data,
        _timing: {
          total_ms:     Math.round(tDone - t0),
          network_ms:   Math.round(tDone - tUploadStart),
          file_size_kb: Math.round(image.size / 1024),
          file_name:    image.name,
          file_type:    image.type || "image/jpeg",
          timestamp:    new Date().toISOString(),
        },
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Image could not be processed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily:"'Syne',sans-serif" }}>
      <input
        ref={fileRef} type="file" accept="image/*"
        style={{ display:"none" }}
        onChange={e => accept(e.target.files[0])}
      />

      {/* Drop zone */}
      <div
        style={{ border:`2px dashed ${dragging ? "#1D9E75" : "var(--drop-border,#d0ccc3)"}`, borderRadius:"10px", padding:"2.2rem 2rem", textAlign:"center", cursor:"pointer", background: dragging ? "rgba(29,158,117,0.06)" : "var(--drop-bg,#F1EFE8)", transition:"all .2s", overflow:"hidden" }}
        onClick={() => !preview && fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files[0]); }}
      >
        {preview ? (
          <div style={{ position:"relative", margin:"-2.2rem -2rem", marginBottom:"-2.2rem" }}>
            <img src={preview} alt="preview" style={{ width:"100%", maxHeight:"260px", objectFit:"cover", display:"block", borderRadius:"8px" }} />
            <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"8px 12px", background:"linear-gradient(transparent,rgba(0,0,0,0.55))", borderRadius:"0 0 8px 8px" }}>
              <span style={{ fontSize:"11px", color:"rgba(255,255,255,0.88)", fontFamily:"'DM Mono',monospace" }}>{fileName}</span>
            </div>
          </div>
        ) : (
          <>
            <div style={{ fontSize:"28px", marginBottom:"10px" }}>🔬</div>
            <div style={{ fontSize:"15px", fontWeight:700, color:"var(--card-title)" }}>
              {dragging ? "Release to upload" : "Drop blood smear image"}
            </div>
            <div style={{ fontSize:"12px", color:"var(--card-meta)", marginTop:"4px", fontFamily:"'DM Mono',monospace" }}>
              JPG · PNG · TIFF — max 10 MB
            </div>
            <button
              onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
              style={{ marginTop:"14px", padding:"7px 20px", borderRadius:"20px", border:"1px solid var(--card-border)", background:"var(--stat-bg)", color:"var(--card-title)", fontSize:"12px", fontWeight:600, cursor:"pointer", fontFamily:"'Syne',sans-serif" }}
            >
              Browse files
            </button>
          </>
        )}
      </div>

      {/* Image quality tip */}
      <div style={tip.wrap}>
        <div style={tip.row}>
          <span style={tip.icon}>💡</span>
          <span style={tip.title}>For best results</span>
        </div>
        <div style={tip.items}>
          {[
            { icon: "🔬", text: "Use a 40× objective microscope slide with Giemsa or Wright stain" },
            { icon: "🎯", text: "Cells should be individually distinguishable — not clumped or overlapping" },
            { icon: "💡", text: "Image must be well-lit, in focus, and free from blur or glare" },
            { icon: "🩸", text: "RBCs should appear as uniform pale-centered discs across the field" },
            { icon: "📐", text: "Avoid slide edges — use the monolayer region where cells spread evenly" },
          ].map(({ icon, text }) => (
            <div key={text} style={tip.item}>
              <span style={tip.itemIcon}>{icon}</span>
              <span style={tip.itemText}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div style={{ marginTop:"10px", background:"var(--error-bg)", borderLeft:"3px solid #E24B4A", borderRadius:"0 6px 6px 0", padding:"10px 12px", fontSize:"13px", color:"#e05c5c", fontFamily:"'DM Mono',monospace" }}>
          ⚠ {error}
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display:"flex", gap:"10px", marginTop:"1.2rem" }}>
        {preview && (
          <button onClick={clear} style={{ flex:1, padding:"12px", background:"var(--btn-secondary-bg)", border:"1px solid var(--btn-secondary-border)", borderRadius:"8px", cursor:"pointer", fontWeight:600, color:"var(--btn-secondary-color)", fontFamily:"'Syne',sans-serif", fontSize:"13px" }}>
            Clear
          </button>
        )}
        <button
          disabled={!image || loading}
          onClick={analyze}
          style={{ flex:2, padding:"12px", background: !image||loading ? "var(--btn-secondary-bg,rgba(0,0,0,0.06))" : "linear-gradient(135deg,#5DCAA5,#378ADD)", color: !image||loading ? "var(--card-meta)" : "#fff", border:"none", borderRadius:"8px", cursor: !image||loading ? "not-allowed":"pointer", fontWeight:700, fontFamily:"'Syne',sans-serif", fontSize:"13px", display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", transition:"all .2s" }}
        >
          {loading ? <><span className="spinner" /> Analyzing…</> : "Analyze Image"}
        </button>
      </div>

      {loading && <ProgressBar />}
    </div>
  );
}

const tip = {
  wrap: {
    marginTop: "12px",
    borderRadius: "10px",
    border: "1px solid var(--card-border)",
    background: "var(--stat-bg)",
    padding: "12px 14px",
    fontFamily: "'DM Mono', monospace",
  },
  row: {
    display: "flex", alignItems: "center", gap: "6px",
    marginBottom: "8px",
  },
  icon:  { fontSize: "13px" },
  title: { fontSize: "11px", fontWeight: 700, color: "var(--card-title)", textTransform: "uppercase", letterSpacing: "0.5px" },
  items: { display: "flex", flexDirection: "column", gap: "5px" },
  item:  { display: "flex", alignItems: "flex-start", gap: "7px" },
  itemIcon: { fontSize: "12px", flexShrink: 0, marginTop: "1px" },
  itemText: { fontSize: "11px", color: "var(--card-meta)", lineHeight: 1.5 },
};