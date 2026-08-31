import { useState, useEffect, useRef } from "react";
import ImageUpload   from "../components/ImageUpload";
import ResultDisplay from "../components/ResultDisplay";
import { useTheme }  from "../App";

/* ═══════════════════════════════════════════════════════════════════
   LabCanvas — live animated hematology background
   Cells drawn with real morphology:
     RBC        — biconcave disc, central pallor
     Neutrophil — tri-lobed nucleus, granular cytoplasm
     Monocyte   — kidney/horseshoe nucleus, abundant cytoplasm
     Platelet   — spiky irregular disc
   Plus: DNA helices, Erlenmeyer flasks, microscope, blood drops,
         syringes, and 3 bold ECG traces scrolling continuously.
════════════════════════════════════════════════════════════════════ */
function LabCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf, T = 0, ecgOff = 0;

    /* ── Resize ─────────────────────────────────────────────────── */
    function resize() {
      const parent = canvas.parentElement;
      canvas.width  = parent ? parent.offsetWidth  : window.innerWidth;
      canvas.height = parent ? parent.offsetHeight : window.innerHeight;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    const W = () => canvas.width;
    const H = () => canvas.height;

    /* ── ECG waveform definition ─────────────────────────────────── */
    const ECG_PTS = [
      [0,0],[0.06,0],[0.08,-0.05],[0.10,0],[0.13,0],
      [0.15,1],[0.17,-0.55],[0.20,0.15],[0.22,0.18],[0.25,0.10],[0.28,0],
      [0.38,0],[0.40,0.22],[0.44,0.22],[0.47,0],
      [0.60,0],[0.64,0.06],[0.68,0],[1.0,0],
    ];
    function ecgY(p, amp) {
      p = ((p % 1) + 1) % 1;
      for (let i = 0; i < ECG_PTS.length - 1; i++) {
        const [t0,y0] = ECG_PTS[i], [t1,y1] = ECG_PTS[i+1];
        if (p >= t0 && p <= t1) return (y0 + (y1-y0)*((p-t0)/(t1-t0))) * amp;
      }
      return 0;
    }

    /* ── Helpers ────────────────────────────────────────────────── */
    const rnd  = (a, b) => a + Math.random() * (b - a);
    const arr  = (n, f) => Array.from({ length: n }, f);

    /* ── Cell populations ───────────────────────────────────────── */
    const RBCs  = arr(20, () => ({ x:rnd(.02,.98), y:rnd(.03,.95), r:rnd(14,20), ph:rnd(0,6.28), sp:rnd(.25,.50) }));
    const NEUTs = arr(7,  () => ({ x:rnd(.03,.97), y:rnd(.04,.94), r:rnd(16,24), ph:rnd(0,6.28), sp:rnd(.15,.30) }));
    const MONOs = arr(4,  () => ({ x:rnd(.04,.96), y:rnd(.05,.93), r:rnd(22,32), ph:rnd(0,6.28), sp:rnd(.10,.22) }));
    const PLTs  = arr(30, () => ({ x:rnd(0,1),     y:rnd(0,1),     s:rnd(4,7),   ph:rnd(0,6.28), sp:rnd(.6,1.2) }));
    const DNAs  = arr(5,  () => ({ x:rnd(.04,.96), y:rnd(.08,.90), sc:rnd(.7,1.1), ph:rnd(0,6.28), sp:rnd(.18,.35) }));
    const FLASKs  = [{ x:.06,y:.26 },{ x:.92,y:.68 },{ x:.04,y:.74 }];
    const SCOPEs  = [{ x:.90,y:.80 }];
    const DROPS   = [{ x:.18,y:.88 },{ x:.82,y:.14 },{ x:.50,y:.46 }];
    const SYRs    = [{ x:.94,y:.30 },{ x:.06,y:.55 }];

    /* ── Grid ───────────────────────────────────────────────────── */
    function drawGrid() {
      ctx.strokeStyle = "rgba(124,58,237,0.07)"; ctx.lineWidth = 0.6;
      for (let x=0;x<W();x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H());ctx.stroke()}
      for (let y=0;y<H();y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W(),y);ctx.stroke()}
      ctx.strokeStyle = "rgba(220,38,38,0.04)"; ctx.lineWidth = 0.4;
      for (let x=0;x<W();x+=12){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H());ctx.stroke()}
      for (let y=0;y<H();y+=12){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W(),y);ctx.stroke()}
    }

    /* ── ECG trace ──────────────────────────────────────────────── */
    function drawECG(yBase, color, amp, speed, lw) {
      ctx.strokeStyle = color; ctx.lineWidth = lw;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i <= 400; i++) {
        const p  = i / 400;
        const px = p * W();
        const et = ((p + ecgOff * speed) % 1 + 1) % 1;
        const py = yBase + ecgY(et, amp);
        i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py);
      }
      ctx.stroke();
    }

    /* ── RBC — biconcave disc with central pallor ───────────────── */
    function drawRBC(x, y, r, t) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t*.4)*.25);
      /* membrane */
      ctx.beginPath(); ctx.ellipse(0, 0, r, r*.80, 0, 0, Math.PI*2);
      ctx.strokeStyle = "rgba(185,28,28,0.72)"; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle   = "rgba(220,38,38,0.10)"; ctx.fill();
      /* central pallor */
      ctx.beginPath(); ctx.ellipse(0, 0, r*.42, r*.34, 0, 0, Math.PI*2);
      ctx.fillStyle   = "rgba(255,255,255,0.60)"; ctx.fill();
      ctx.strokeStyle = "rgba(185,28,28,0.30)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }

    /* ── Neutrophil — multi-lobed nucleus, granules ─────────────── */
    function drawNeutrophil(x, y, r, t) {
      ctx.save(); ctx.translate(x, y);
      /* cytoplasm */
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2);
      ctx.strokeStyle = "rgba(99,58,200,0.60)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle   = "rgba(124,58,237,0.08)"; ctx.fill();
      /* cytoplasmic granules */
      for (let i = 0; i < 8; i++) {
        const a = (i/8)*Math.PI*2 + t*.2;
        const gx = Math.cos(a)*r*.55, gy = Math.sin(a)*r*.55;
        ctx.beginPath(); ctx.arc(gx, gy, r*.09, 0, Math.PI*2);
        ctx.fillStyle = "rgba(99,58,200,0.28)"; ctx.fill();
      }
      /* 3-lobed nucleus */
      const lobes = [
        { dx:-r*.30, dy:-r*.15, rx:r*.22, ry:r*.18 },
        { dx:  0,    dy:-r*.28, rx:r*.18, ry:r*.15 },
        { dx: r*.30, dy:-r*.12, rx:r*.20, ry:r*.16 },
      ];
      ctx.fillStyle = "rgba(79,38,180,0.55)"; ctx.strokeStyle = "rgba(79,38,180,0.75)"; ctx.lineWidth = 1.2;
      lobes.forEach(l => {
        ctx.beginPath();
        ctx.ellipse(l.dx+Math.sin(t*.3)*1.5, l.dy+Math.cos(t*.2)*1, l.rx, l.ry, 0, 0, Math.PI*2);
        ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    }

    /* ── Monocyte — kidney nucleus, abundant pale cytoplasm ─────── */
    function drawMonocyte(x, y, r, t) {
      ctx.save(); ctx.translate(x, y);
      /* cytoplasm */
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2);
      ctx.strokeStyle = "rgba(5,120,100,0.55)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle   = "rgba(5,150,105,0.07)"; ctx.fill();
      /* vacuoles */
      for (let i = 0; i < 5; i++) {
        const a  = (i/5)*Math.PI*2 + t*.15;
        const vx = Math.cos(a)*r*.6, vy = Math.sin(a)*r*.6;
        ctx.beginPath(); ctx.arc(vx, vy, r*.12, 0, Math.PI*2);
        ctx.strokeStyle = "rgba(5,120,100,0.25)"; ctx.lineWidth = 1; ctx.stroke();
      }
      /* kidney/horseshoe nucleus */
      ctx.save(); ctx.translate(Math.sin(t*.2)*2, Math.cos(t*.15)*1.5);
      ctx.beginPath(); ctx.ellipse(0,0,r*.55,r*.40,0,0,Math.PI*2);
      ctx.fillStyle = "rgba(5,120,100,0.40)"; ctx.fill();
      /* nucleus indentation */
      ctx.beginPath(); ctx.ellipse(0, r*.12, r*.30, r*.23, 0, 0, Math.PI*2);
      ctx.fillStyle = "rgba(255,255,255,0.38)"; ctx.fill();
      ctx.strokeStyle = "rgba(5,100,80,0.75)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0,0,r*.55,r*.40,0,Math.PI*.18,Math.PI*1.82); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    /* ── Platelet — spiky irregular disc ────────────────────────── */
    function drawPlatelet(x, y, s, t) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t*.5);
      ctx.beginPath();
      const spikes = 7;
      for (let i = 0; i < spikes; i++) {
        const a  = (i/spikes)*Math.PI*2;
        const r1 = s, r2 = s*.55 + Math.sin(t*2+i)*.5;
        const ax = Math.cos(a)*r1,             ay = Math.sin(a)*r1;
        const bx = Math.cos(a+Math.PI/spikes)*r2, by = Math.sin(a+Math.PI/spikes)*r2;
        i===0 ? ctx.moveTo(ax,ay) : ctx.lineTo(ax,ay);
        ctx.lineTo(bx,by);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(180,117,23,0.72)"; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle   = "rgba(245,158,11,0.18)"; ctx.fill();
      ctx.restore();
    }

    /* ── DNA double helix ───────────────────────────────────────── */
    function drawDNA(x, y, sc, t) {
      ctx.save(); ctx.translate(x, y);
      const h=50*sc, turns=3, pts=70;
      [0, Math.PI].forEach((off, si) => {
        ctx.strokeStyle = si===0 ? "rgba(5,120,100,0.45)" : "rgba(5,150,105,0.55)";
        ctx.lineWidth = 1.8; ctx.beginPath();
        for (let i=0;i<=pts;i++) {
          const f  = i/pts;
          const px = Math.sin(f*turns*Math.PI*2+t+off)*13*sc;
          const py = (f-.5)*h;
          i===0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py);
        } ctx.stroke();
      });
      for (let i=0;i<turns*2+1;i++) {
        const f   = i/(turns*2);
        const px1 = Math.sin(f*turns*Math.PI*2+t)*13*sc;
        const px2 = Math.sin(f*turns*Math.PI*2+t+Math.PI)*13*sc;
        const py  = (f-.5)*h;
        ctx.beginPath(); ctx.moveTo(px1,py); ctx.lineTo(px2,py);
        ctx.strokeStyle = "rgba(5,120,100,0.35)"; ctx.lineWidth=1; ctx.stroke();
        [px1,px2].forEach(px=>{ctx.beginPath();ctx.arc(px,py,2,0,Math.PI*2);ctx.fillStyle="rgba(5,140,100,0.50)";ctx.fill()});
      }
      ctx.restore();
    }

    /* ── Erlenmeyer flask ───────────────────────────────────────── */
    function drawFlask(x, y) {
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = "rgba(5,120,100,0.50)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6,-26); ctx.lineTo(-6,-10); ctx.lineTo(-22,18); ctx.lineTo(22,18); ctx.lineTo(6,-10); ctx.lineTo(6,-26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8,-26); ctx.lineTo(8,-26); ctx.stroke();
      ctx.fillStyle = "rgba(5,150,105,0.14)";
      ctx.beginPath(); ctx.moveTo(-6,-10); ctx.lineTo(-22,18); ctx.lineTo(22,18); ctx.lineTo(6,-10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(5,150,105,0.35)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-14,8); ctx.lineTo(14,8); ctx.stroke();
      ctx.restore();
    }

    /* ── Microscope ─────────────────────────────────────────────── */
    function drawScope(x, y) {
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = "rgba(99,58,200,0.48)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0,-28,10,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle = "rgba(99,58,200,0.12)";
      ctx.beginPath(); ctx.arc(0,-28,10,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0,-18); ctx.lineTo(0,-4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14,-4); ctx.lineTo(14,-4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7,-4); ctx.lineTo(-12,20); ctx.moveTo(7,-4); ctx.lineTo(12,20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16,20); ctx.lineTo(16,20); ctx.stroke();
      ctx.restore();
    }

    /* ── Blood drop ─────────────────────────────────────────────── */
    function drawDrop(x, y, t) {
      const p = 1 + Math.sin(t*1.8)*.07;
      ctx.save(); ctx.translate(x,y); ctx.scale(p,p);
      ctx.beginPath(); ctx.moveTo(0,-18);
      ctx.bezierCurveTo(13,-7,15,6,0,18); ctx.bezierCurveTo(-15,6,-13,-7,0,-18);
      ctx.strokeStyle = "rgba(185,28,28,0.55)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle   = "rgba(220,38,38,0.14)"; ctx.fill();
      ctx.restore();
    }

    /* ── Syringe ────────────────────────────────────────────────── */
    function drawSyringe(x, y) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(-Math.PI/6);
      ctx.strokeStyle = "rgba(99,58,200,0.45)"; ctx.lineWidth = 1.8;
      ctx.strokeRect(-5,-24,10,36);
      ctx.beginPath(); ctx.moveTo(0,12); ctx.lineTo(0,26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5,-16); ctx.lineTo(-10,-16); ctx.moveTo(-5,-6); ctx.lineTo(-10,-6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5,-24); ctx.lineTo(-5,-30); ctx.lineTo(5,-30); ctx.lineTo(5,-24); ctx.stroke();
      ctx.restore();
    }

    /* ── Animation loop ─────────────────────────────────────────── */
    function frame() {
      ctx.clearRect(0, 0, W(), H());
      drawGrid();

      /* 3 ECG traces — bold and clearly visible */
      drawECG(H()*.15, "rgba(200,30,30,0.55)",  34, .30, 2.2);
      drawECG(H()*.50, "rgba(100,50,210,0.42)", 26, .22, 1.8);
      drawECG(H()*.83, "rgba(200,30,30,0.45)",  22, .18, 1.8);

      /* Blood cells */
      RBCs.forEach(c  => { const ft=T*c.sp+c.ph;  drawRBC(        (c.x+Math.sin(ft*.7)*.04)*W(), (c.y+Math.cos(ft*.5)*.04)*H(), c.r, ft); });
      NEUTs.forEach(c => { const ft=T*c.sp+c.ph;  drawNeutrophil( (c.x+Math.sin(ft*.5)*.03)*W(), (c.y+Math.cos(ft*.4)*.03)*H(), c.r, ft); });
      MONOs.forEach(c => { const ft=T*c.sp+c.ph;  drawMonocyte(   (c.x+Math.sin(ft*.4)*.03)*W(), (c.y+Math.cos(ft*.3)*.03)*H(), c.r, ft); });
      PLTs.forEach(c  => { const ft=T*c.sp+c.ph;  drawPlatelet(   c.x*W(), (c.y+Math.sin(ft)*.05)*H(), c.s, ft); });

      /* Medical / biology elements */
      DNAs.forEach(d  => { const ft=T*d.sp+d.ph; drawDNA(d.x*W(), (d.y+Math.sin(ft)*.04)*H(), d.sc, ft); });
      FLASKs.forEach(f => drawFlask(f.x*W(), f.y*H()));
      SCOPEs.forEach(s => drawScope(s.x*W(), s.y*H()));
      SYRs.forEach(s   => drawSyringe(s.x*W(), s.y*H()));
      DROPS.forEach((d,i) => drawDrop(d.x*W(), d.y*H(), T+i*2));

      T += .012; ecgOff += .0025;
      raf = requestAnimationFrame(frame);
    }
    frame();

    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:0 }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Home Page
════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const [result, setResult] = useState(null);
  const { theme } = useTheme();
  const isLab = theme === "lab";

  return (
    <div style={{ minHeight:"calc(100vh - 60px)", position:"relative", overflow:"hidden", padding:"3rem 1.5rem 4rem", background: isLab ? "#faf8ff" : "transparent" }}>

      {isLab ? <LabCanvas /> : (
        <>
          <div className="glow-teal" />
          <div className="glow-blue" />
          <div className="grid-overlay" />
        </>
      )}

      <div style={{ maxWidth:"640px", margin:"0 auto", position:"relative", zIndex:1 }}>

        {/* Hero */}
        <div style={{ textAlign:"center", marginBottom:"2.5rem" }} className="fade-up">
          <div style={{ display:"inline-flex", alignItems:"center", gap:"7px", fontSize:"12px", fontWeight:600, fontFamily:"'DM Mono',monospace", padding:"5px 14px", borderRadius:"20px", background:"var(--badge-bg)", border:"1px solid var(--badge-border)", color:"var(--badge-color)", marginBottom:"1.5rem" }}>
            <span style={{ width:"6px", height:"6px", borderRadius:"50%", background: isLab?"#dc2626":"#5DCAA5", display:"inline-block" }} />
            {isLab ? "AI-powered" : "AI-powered"}
          </div>
          <h1 style={{ fontSize:"clamp(32px,6vw,52px)", fontWeight:800, letterSpacing:"-2px", lineHeight:1.1, margin:"0 0 1rem", color:"var(--title-primary)", fontFamily:"'Syne',sans-serif" }}>
             <br /><span className="title-accent">SMART BLOOD AI</span>
          </h1>
          <p style={{ fontSize:"14px", color:"var(--subtitle-color)", fontFamily:"'DM Mono',monospace", lineHeight:1.7, maxWidth:"480px", margin:"0 auto" }}>
            Upload a microscopic blood smear image. Counts your RBCs, then computes Hemoglobin, Hematocrit, and MCV using the clinical pipeline.
          </p>
        </div>

        {/* Upload card */}
        <div style={{ background:"var(--card-bg)", border:"1px solid var(--card-border)", borderRadius:"16px", padding:"2rem", backdropFilter:"blur(20px)", boxShadow:"var(--card-shadow)" }} className="fade-up">
          <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"1.5rem", paddingBottom:"1.25rem", borderBottom:"1px solid var(--card-hdr-bdr)" }}>
            <span style={{ fontSize:"24px" }}>🩸</span>
            <div>
              <div style={{ fontSize:"16px", fontWeight:700, letterSpacing:"-0.3px", color:"var(--card-title)" }}>Upload blood smear</div>
              <div style={{ fontSize:"11px", color:"var(--card-meta)", fontFamily:"'DM Mono',monospace", marginTop:"2px" }}>JPG · PNG · TIFF up to 10 MB</div>
            </div>
          </div>
          <ImageUpload setResult={setResult} />
          {result && (
            <>
              <div style={{ display:"flex", alignItems:"center", gap:"12px", margin:"2rem 0 1.5rem" }}>
                <div style={{ flex:1, height:"1px", background:"var(--divider-line)" }} />
                <span style={{ fontSize:"11px", color:"var(--divider-label)", fontFamily:"'DM Mono',monospace", textTransform:"uppercase", letterSpacing:"1px", whiteSpace:"nowrap" }}>Analysis result</span>
                <div style={{ flex:1, height:"1px", background:"var(--divider-line)" }} />
              </div>
              <ResultDisplay result={result} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}