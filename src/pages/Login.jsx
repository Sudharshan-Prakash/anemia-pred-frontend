import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

export default function Login() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div className="grid-overlay" />
      <div className="glow-teal" />
      <div className="glow-blue" />

      <div style={s.card} className="fade-up">
        <div style={s.logoRow}>
          <div style={s.logoDot} />
          <span style={s.logoText}>Smart Blood AI</span>
        </div>

        <h1 style={s.title}>Welcome back</h1>
        <p style={s.subtitle}>Sign in to your account to continue</p>

        <div style={s.field}>
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" placeholder="you@example.com"
            value={email} onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>

        <div style={s.field}>
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>

        {error && <div style={s.error}>⚠ {error}</div>}

        <button style={{ ...s.btn, ...(loading ? s.btnDisabled : {}) }}
          onClick={handleLogin} disabled={loading}>
          {loading ? <><span className="spinner" /> Signing in…</> : "Sign in"}
        </button>

        <p style={s.footer}>
          Don't have an account?{" "}
          <Link to="/register" style={s.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
    fontFamily:"'Syne', sans-serif", background:"var(--page-bg,#F1EFE8)",
    padding:"1.5rem", position:"relative",
  },
  card: {
    position:"relative", zIndex:1, width:"100%", maxWidth:"420px",
    background:"var(--card-bg)", border:"1px solid var(--card-border)",
    borderRadius:"20px", padding:"2.5rem",
    backdropFilter:"blur(20px)", boxShadow:"var(--card-shadow)",
  },
  logoRow: { display:"flex", alignItems:"center", gap:"8px", marginBottom:"2rem" },
  logoDot: { width:"9px", height:"9px", borderRadius:"50%", background:"#E24B4A", animation:"pulse 2s ease-in-out infinite" },
  logoText: { fontSize:"15px", fontWeight:800, letterSpacing:"-0.4px", color:"var(--card-title)" },
  title: { fontSize:"26px", fontWeight:800, letterSpacing:"-1px", color:"var(--card-title)", margin:"0 0 6px" },
  subtitle: { fontSize:"13px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", margin:"0 0 2rem" },
  field: { marginBottom:"1rem" },
  label: {
    display:"block", fontSize:"11px", fontWeight:600, color:"var(--card-meta)",
    fontFamily:"'DM Mono',monospace", textTransform:"uppercase", letterSpacing:".5px", marginBottom:"6px",
  },
  input: {
    width:"100%", boxSizing:"border-box", padding:"10px 14px", borderRadius:"9px",
    border:"1px solid var(--card-border)", background:"var(--stat-bg)",
    color:"var(--card-title)", fontSize:"14px", fontFamily:"'Syne',sans-serif", outline:"none",
  },
  error: {
    marginBottom:"1rem", padding:"10px 14px", borderRadius:"8px",
    background:"var(--error-bg)", border:"1px solid var(--error-border)",
    fontSize:"12px", color:"#e05c5c", fontFamily:"'DM Mono',monospace",
  },
  btn: {
    width:"100%", padding:"12px",
    background:"linear-gradient(135deg,#5DCAA5,#378ADD)",
    border:"none", borderRadius:"10px", color:"#fff",
    fontSize:"14px", fontWeight:700, fontFamily:"'Syne',sans-serif",
    cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
    marginTop:"0.5rem",
  },
  btnDisabled: { opacity:0.5, cursor:"not-allowed" },
  footer: { textAlign:"center", marginTop:"1.5rem", fontSize:"13px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace" },
  link: { color:"#5DCAA5", textDecoration:"none", fontWeight:600 },
};