import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../App";

const LINKS = [
  { to: "/",          label: "Home"      },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/history",   label: "History"   },
  { to: "/about",     label: "About"     },
];

const THEME_OPTIONS = [
  { id: "light", label: "Light",        icon: "☀",  dot: "#E24B4A", dotAnim: "pulse 2s ease-in-out infinite" },
  { id: "dark",  label: "Dark",         icon: "☾",  dot: "#E24B4A", dotAnim: "pulse 2s ease-in-out infinite" },
  { id: "bio",   label: "Bio",          icon: "🧫", dot: "#a3e635", dotAnim: "bioPulse 2s ease-in-out infinite" },
  { id: "lab",   label: "Lab ",   icon: "🧬", dot: "#dc2626", dotAnim: "labPulse 2s ease-in-out infinite" },
];

const NAV_STYLES = {
  light: { bg: "#ffffff", border: "#e8e4dc", text: "#2C2C2A", muted: "#5F5E5A", activeBg: "#F1EFE8", accent: "#2C2C2A" },
  dark:  { bg: "#1a1a18", border: "#2a2a27", text: "#f0ede8", muted: "#555550", activeBg: "#2a2a27", accent: "#f0ede8" },
  bio:   { bg: "#060e06", border: "rgba(74,180,74,0.30)", text: "#d4f5c8", muted: "#3a6040", activeBg: "rgba(74,180,74,0.15)", accent: "#a3e635" },
  lab:   { bg: "rgba(255,255,255,0.92)", border: "rgba(124,58,237,0.22)", text: "#1e0a3c", muted: "#8b7faa", activeBg: "rgba(124,58,237,0.10)", accent: "#7c3aed" },
};

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef   = useRef(null);
  const location  = useLocation();
  const ns        = NAV_STYLES[theme] || NAV_STYLES.dark;
  const current   = THEME_OPTIONS.find(t => t.id === theme) || THEME_OPTIONS[1];

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <nav style={{ position:"sticky", top:0, zIndex:200, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 1.5rem", height:"60px", background:ns.bg, borderBottom:`1.5px solid ${ns.border}`, fontFamily:"'Syne',sans-serif", backdropFilter:"blur(12px)", transition:"background .3s,border-color .3s" }}>

      {/* Brand */}
      <div style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:"16px", fontWeight:800, letterSpacing:"-0.5px", color:ns.text }}>
        <span style={{ width:"9px", height:"9px", borderRadius:"50%", background:current.dot, animation:current.dotAnim, flexShrink:0, display:"inline-block" }} />
        Smart Blood AI
        {theme === "lab" && (
          <span style={{ display:"flex", gap:"4px", marginLeft:"4px" }}>
            {["#dc2626","#7c3aed","#f59e0b","#059669"].map(c => (
              <span key={c} style={{ width:"6px", height:"6px", borderRadius:"50%", background:c, opacity:.85 }} />
            ))}
          </span>
        )}
      </div>

      {/* Links + dropdown */}
      <div style={{ display:"flex", alignItems:"center", gap:"2px" }}>
        {LINKS.map(({ to, label }) => {
          const active = location.pathname === to;
          return (
            <Link key={to} to={to} style={{ fontSize:"13px", fontWeight:500, padding:"6px 13px", borderRadius:"20px", textDecoration:"none", transition:"all .2s", color: active ? ns.accent : ns.muted, background: active ? ns.activeBg : "transparent" }}>
              {label}
            </Link>
          );
        })}

        {/* Theme dropdown */}
        <div ref={dropRef} style={{ position:"relative", marginLeft:"8px" }}>
          <button
            onClick={() => setDropOpen(o => !o)}
            style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", fontWeight:600, padding:"6px 13px", borderRadius:"20px", border:`1.5px solid ${ns.accent}`, background:"none", color:ns.accent, cursor:"pointer", fontFamily:"'Syne',sans-serif", transition:"all .2s" }}
          >
            <span>{current.icon}</span>
            <span>{current.label}</span>
            <span style={{ fontSize:"9px", opacity:.7, marginLeft:"2px" }}>{dropOpen ? "▲" : "▼"}</span>
          </button>

          {dropOpen && (
            <div style={{ position:"absolute", top:"calc(100% + 8px)", right:0, minWidth:"170px", background: theme === "dark" ? "#1e1e1c" : theme === "bio" ? "#0a1a0a" : "#fff", border:`1px solid ${ns.border}`, borderRadius:"12px", overflow:"hidden", boxShadow:"0 8px 32px rgba(0,0,0,0.18)", zIndex:300 }}>
              {THEME_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => { setTheme(opt.id); setDropOpen(false); }}
                  style={{ width:"100%", display:"flex", alignItems:"center", gap:"10px", padding:"10px 14px", border:"none", background: opt.id === theme ? (theme === "dark" ? "#2a2a27" : theme === "bio" ? "rgba(74,180,74,0.15)" : theme === "lab" ? "rgba(124,58,237,0.08)" : "#F1EFE8") : "none", cursor:"pointer", fontFamily:"'Syne',sans-serif", transition:"background .15s" }}
                >
                  <span style={{ width:"8px", height:"8px", borderRadius:"50%", background:opt.dot, flexShrink:0 }} />
                  <span style={{ fontSize:"13px", fontWeight: opt.id === theme ? 700 : 500, color:ns.text }}>
                    {opt.icon} {opt.label}
                  </span>
                  {opt.id === theme && <span style={{ marginLeft:"auto", fontSize:"11px", color:ns.accent }}>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}