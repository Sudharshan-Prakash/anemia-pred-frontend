import { useState, useEffect, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar    from "./components/Navbar";
import Home      from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import About     from "./pages/About";
import History   from "./pages/History";

export const ThemeContext = createContext({ theme: "dark", setTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

function WithNav({ children }) {
  return <><Navbar />{children}</>;
}

export default function App() {
  const [theme, setTheme] = useState("lab");

  useEffect(() => {
    if (document.getElementById("smartblood-globals")) return;
    const tag = document.createElement("style");
    tag.id = "smartblood-globals";
    tag.textContent = GLOBAL_CSS;
    document.head.appendChild(tag);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.removeAttribute("data-theme");
    if (theme !== "light") root.setAttribute("data-theme", theme);
    const bodyBg = {
      light: "background:#F1EFE8;color:#2C2C2A",
      dark:  "background:#0f0f0e;color:#f0ede8",
      bio:   "background:#060e06;color:#d4f5c8",
      lab:   "background:#faf8ff;color:#1e0a3c",
    };
    document.body.style.cssText = bodyBg[theme] || bodyBg.dark;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <BrowserRouter>
        <Routes>
          <Route path="/"          element={<WithNav><Home /></WithNav>} />
          <Route path="/dashboard" element={<WithNav><Dashboard /></WithNav>} />
          <Route path="/history"   element={<WithNav><History /></WithNav>} />
          <Route path="/about"     element={<WithNav><About /></WithNav>} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeContext.Provider>
  );
}

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;700;800&family=DM+Mono:wght@400;500&display=swap');

:root {
  --title-primary:#1a1a18;--title-dim:#888780;--subtitle-color:#5F5E5A;
  --badge-bg:rgba(15,110,86,0.08);--badge-border:rgba(15,110,86,0.20);--badge-color:#0F6E56;
  --stat-val:#1a1a18;--stat-label:#888780;
  --stat-bg:rgba(0,0,0,0.03);--stat-border:rgba(0,0,0,0.08);
  --stat-divider:rgba(0,0,0,0.08);--divider-line:rgba(0,0,0,0.10);--divider-label:#c4c0b8;
  --card-bg:rgba(255,255,255,0.82);--card-border:rgba(0,0,0,0.07);
  --card-shadow:0 4px 32px rgba(0,0,0,0.07),0 1px 0 rgba(255,255,255,0.95) inset;
  --card-title:#1a1a18;--card-meta:#b4b0a8;--card-hdr-bdr:rgba(0,0,0,0.06);
  --icon-bg:rgba(93,202,165,0.10);--icon-border:rgba(93,202,165,0.25);
  --drop-bg:rgba(93,202,165,0.03);--drop-border:rgba(93,202,165,0.25);--drop-border-active:rgba(93,202,165,0.60);
  --btn-secondary-bg:rgba(0,0,0,0.04);--btn-secondary-border:rgba(0,0,0,0.10);--btn-secondary-color:#5F5E5A;
  --error-bg:rgba(224,92,92,0.07);--error-border:rgba(224,92,92,0.20);
  --result-title:#1a1a18;--result-meta-label:#b4b0a8;
  --result-card-bg:rgba(255,255,255,0.82);--result-class-color:#1a1a18;
  --conf-track-bg:rgba(0,0,0,0.06);--count-val-color:#1a1a18;--footnote-color:#c4c0b8;
  --grid-color:rgba(0,0,0,0.045);--glow-teal:rgba(93,202,165,0.12);--glow-blue:rgba(55,138,221,0.09);
  --footer-color:#c4c0b8;--page-bg:#F1EFE8;--text-primary:#2C2C2A;
}
[data-theme="dark"] {
  --title-primary:#f0ede8;--title-dim:#9e9b94;--subtitle-color:#9e9b94;
  --badge-bg:rgba(93,202,165,0.08);--badge-border:rgba(93,202,165,0.22);--badge-color:#5DCAA5;
  --stat-val:#f0ede8;--stat-label:#5e5d58;
  --stat-bg:rgba(255,255,255,0.03);--stat-border:rgba(255,255,255,0.07);
  --stat-divider:rgba(255,255,255,0.07);--divider-line:rgba(255,255,255,0.07);--divider-label:#3d3c38;
  --card-bg:rgba(18,18,16,0.88);--card-border:rgba(255,255,255,0.07);
  --card-shadow:0 20px 60px rgba(0,0,0,0.4),0 1px 0 rgba(255,255,255,0.04) inset;
  --card-title:#f0ede8;--card-meta:#4a4944;--card-hdr-bdr:rgba(255,255,255,0.05);
  --icon-bg:rgba(93,202,165,0.10);--icon-border:rgba(93,202,165,0.20);
  --drop-bg:rgba(93,202,165,0.04);--drop-border:rgba(93,202,165,0.18);--drop-border-active:rgba(93,202,165,0.50);
  --btn-secondary-bg:rgba(255,255,255,0.05);--btn-secondary-border:rgba(255,255,255,0.10);--btn-secondary-color:#9e9b94;
  --error-bg:rgba(224,92,92,0.09);--error-border:rgba(224,92,92,0.25);
  --result-title:#f0ede8;--result-meta-label:#4a4944;
  --result-card-bg:rgba(18,18,16,0.88);--result-class-color:#f0ede8;
  --conf-track-bg:rgba(255,255,255,0.07);--count-val-color:#f0ede8;--footnote-color:#3d3c38;
  --grid-color:rgba(93,202,165,0.035);--glow-teal:rgba(93,202,165,0.12);--glow-blue:rgba(55,138,221,0.10);
  --footer-color:#3d3c38;--page-bg:#0f0f0e;--text-primary:#f0ede8;
}
[data-theme="bio"] {
  --title-primary:#d4f5c8;--title-dim:#6a8f6a;--subtitle-color:#8ab88a;
  --badge-bg:rgba(163,230,53,0.10);--badge-border:rgba(163,230,53,0.28);--badge-color:#a3e635;
  --stat-val:#d4f5c8;--stat-label:#4a6e4a;
  --stat-bg:rgba(34,80,34,0.25);--stat-border:rgba(74,180,74,0.18);
  --stat-divider:rgba(74,180,74,0.12);--divider-line:rgba(74,180,74,0.14);--divider-label:#2d5c2d;
  --card-bg:rgba(8,22,8,0.90);--card-border:rgba(74,180,74,0.18);
  --card-shadow:0 0 0 1px rgba(74,180,74,0.08),0 20px 60px rgba(0,0,0,0.55);
  --card-title:#d4f5c8;--card-meta:#3a6040;--card-hdr-bdr:rgba(74,180,74,0.10);
  --icon-bg:rgba(163,230,53,0.10);--icon-border:rgba(163,230,53,0.25);
  --drop-bg:rgba(163,230,53,0.04);--drop-border:rgba(163,230,53,0.20);--drop-border-active:rgba(163,230,53,0.55);
  --btn-secondary-bg:rgba(163,230,53,0.06);--btn-secondary-border:rgba(163,230,53,0.18);--btn-secondary-color:#8ab88a;
  --error-bg:rgba(251,191,36,0.08);--error-border:rgba(251,191,36,0.28);
  --result-title:#d4f5c8;--result-meta-label:#3a6040;
  --result-card-bg:rgba(8,22,8,0.90);--result-class-color:#d4f5c8;
  --conf-track-bg:rgba(74,180,74,0.12);--count-val-color:#d4f5c8;--footnote-color:#2d5c2d;
  --grid-color:rgba(74,180,74,0.06);--glow-teal:rgba(74,180,74,0.18);--glow-blue:rgba(163,230,53,0.10);
  --footer-color:#2d5c2d;--page-bg:#060e06;--text-primary:#d4f5c8;
}
[data-theme="bio"] .glow-teal{background:radial-gradient(circle,rgba(74,180,74,0.22) 0%,transparent 65%)}
[data-theme="bio"] .glow-blue{background:radial-gradient(circle,rgba(251,191,36,0.14) 0%,transparent 65%)}
[data-theme="bio"] .grid-overlay{
  background-image:linear-gradient(rgba(74,180,74,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(74,180,74,0.07) 1px,transparent 1px),linear-gradient(rgba(163,230,53,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(163,230,53,0.03) 1px,transparent 1px);
  background-size:40px 40px,40px 40px,8px 8px,8px 8px;
}
[data-theme="bio"] .title-accent{background:linear-gradient(135deg,#a3e635 0%,#4ade80 50%,#fbbf24 100%);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear infinite}
[data-theme="bio"] .conf-bar{background:linear-gradient(90deg,#4ade80,#a3e635)}
[data-theme="bio"] .spinner{border-color:rgba(163,230,53,0.25);border-top-color:#a3e635}

[data-theme="lab"] {
  --title-primary:#1e0a3c;--title-dim:#8b7faa;--subtitle-color:#6b5f8a;
  --badge-bg:rgba(220,38,38,0.08);--badge-border:rgba(220,38,38,0.28);--badge-color:#b91c1c;
  --stat-val:#1e0a3c;--stat-label:#8b7faa;
  --stat-bg:rgba(220,38,38,0.05);--stat-border:rgba(124,58,237,0.14);
  --stat-divider:rgba(124,58,237,0.10);--divider-line:rgba(124,58,237,0.12);--divider-label:#c9b8e8;
  --card-bg:rgba(255,255,255,0.88);--card-border:rgba(124,58,237,0.16);
  --card-shadow:0 4px 28px rgba(124,58,237,0.12),0 1px 0 rgba(255,255,255,1) inset;
  --card-title:#1e0a3c;--card-meta:#b0a0cc;--card-hdr-bdr:rgba(124,58,237,0.09);
  --icon-bg:rgba(220,38,38,0.08);--icon-border:rgba(220,38,38,0.24);
  --drop-bg:rgba(220,38,38,0.03);--drop-border:rgba(220,38,38,0.22);--drop-border-active:rgba(220,38,38,0.55);
  --btn-secondary-bg:rgba(124,58,237,0.07);--btn-secondary-border:rgba(124,58,237,0.20);--btn-secondary-color:#6b5f8a;
  --error-bg:rgba(220,38,38,0.07);--error-border:rgba(220,38,38,0.22);
  --result-title:#1e0a3c;--result-meta-label:#b0a0cc;
  --result-card-bg:rgba(255,255,255,0.88);--result-class-color:#1e0a3c;
  --conf-track-bg:rgba(124,58,237,0.09);--count-val-color:#1e0a3c;--footnote-color:#c9b8e8;
  --grid-color:transparent;--glow-teal:transparent;--glow-blue:transparent;
  --footer-color:#c9b8e8;--page-bg:#faf8ff;--text-primary:#1e0a3c;
}
[data-theme="lab"] .title-accent{background:linear-gradient(135deg,#dc2626 0%,#7c3aed 48%,#f59e0b 100%);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 5s linear infinite}
[data-theme="lab"] .spinner{border-color:rgba(220,38,38,0.22);border-top-color:#dc2626}
[data-theme="lab"] .conf-bar{background:linear-gradient(90deg,#dc2626 0%,#7c3aed 50%,#f59e0b 85%,#059669 100%)}
[data-theme="lab"] .glow-teal,[data-theme="lab"] .glow-blue,[data-theme="lab"] .grid-overlay{display:none}

@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes glowPulse{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:.85;transform:scale(1.05)}}
@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes confFill{from{width:0}to{width:var(--conf)}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(226,75,74,0.4)}50%{box-shadow:0 0 0 5px rgba(226,75,74,0)}}
@keyframes bioPulse{0%,100%{box-shadow:0 0 0 0 rgba(163,230,53,0.5)}50%{box-shadow:0 0 0 6px rgba(163,230,53,0)}}
@keyframes labPulse{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,0.5)}50%{box-shadow:0 0 0 6px rgba(220,38,38,0)}}

.fade-up{animation:fadeUp .55s cubic-bezier(.22,1,.36,1) both}
.title-accent{background:linear-gradient(135deg,#5DCAA5 0%,#378ADD 100%);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear infinite}
.title-dim{color:var(--title-dim)}
.spinner{display:inline-block;width:12px;height:12px;border:2px solid rgba(255,255,255,0.35);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite}
.conf-bar{height:100%;border-radius:4px;background:linear-gradient(90deg,#5DCAA5,#378ADD);width:0;animation:confFill .8s cubic-bezier(.22,1,.36,1) forwards}
.grid-overlay{position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(var(--grid-color) 1px,transparent 1px),linear-gradient(90deg,var(--grid-color) 1px,transparent 1px);background-size:40px 40px}
.glow-teal{position:fixed;width:520px;height:520px;pointer-events:none;z-index:0;top:-180px;left:-180px;background:radial-gradient(circle,var(--glow-teal) 0%,transparent 65%);animation:glowPulse 6s ease-in-out infinite}
.glow-blue{position:fixed;width:460px;height:460px;pointer-events:none;z-index:0;bottom:-160px;right:-160px;background:radial-gradient(circle,var(--glow-blue) 0%,transparent 65%);animation:glowPulse 8s ease-in-out infinite reverse}
`;