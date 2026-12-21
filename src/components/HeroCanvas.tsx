"use client";
import { useEffect, useRef } from "react";

// An abstract, original illustration of the idea behind the three products:
// records flow from ingestion to serving; bad records are quarantined at
// validation, and low-confidence predictions are sent to human review.
const STAGES = ["INGEST", "VALIDATE", "TRANSFORM", "MODEL", "SERVE"];

type Node = { x: number; y: number; s: number; col: number };
type Particle = { a: Node; b: Node; t: number; v: number; kind: 0 | 1 | 2; drop?: number };

export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, running = true, visible = true;
    let nodes: Node[][] = [];
    let parts: Particle[] = [];
    const mouse = { x: -999, y: -999 };
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    let C = { blue: "", violet: "", cyan: "", amber: "", line: "", text: "", muted: "" };
    const readColors = () => (C = { blue: css("--c-blue"), violet: css("--c-violet"), cyan: css("--c-cyan"), amber: css("--c-amber"), line: css("--line2"), text: css("--text"), muted: css("--faint") });

    function layout() {
      const r = cv!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv!.width = W * dpr; cv!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7;
      const cols = STAGES.length, padX = W * 0.09, padY = 46;
      nodes = STAGES.map((_, c) => {
        const n = c === 0 ? 5 : c === cols - 1 ? 3 : 4;
        return Array.from({ length: n }, (_, i) => ({
          x: padX + (c * (W - padX * 2)) / (cols - 1) + (rnd() - 0.5) * 18,
          y: padY + ((i + 0.5) * (H - padY * 2)) / n + (rnd() - 0.5) * 22,
          s: c === 0 ? 3 : 4 + rnd() * 2, col: c,
        }));
      });
      parts = Array.from({ length: Math.round(Math.min(70, W / 9)) }, () => spawn(true));
    }

    function spawn(randomT = false): Particle {
      const c = Math.floor(rnd() * (STAGES.length - 1));
      const a = nodes[c][Math.floor(rnd() * nodes[c].length)];
      const b = nodes[c + 1][Math.floor(rnd() * nodes[c + 1].length)];
      let kind: 0 | 1 | 2 = 0;
      if (c === 1 && rnd() < 0.16) kind = 1; // quarantined at validation
      if (c === 3 && rnd() < 0.22) kind = 2; // routed to human review
      return { a, b, t: randomT ? rnd() : 0, v: 0.0025 + rnd() * 0.004, kind };
    }

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      // stage labels
      ctx!.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx!.textAlign = "center";
      nodes.forEach((col, c) => { ctx!.fillStyle = C.muted; ctx!.fillText(STAGES[c], col[0].x, 22); });
      // edges
      ctx!.lineWidth = 1;
      for (let c = 0; c < nodes.length - 1; c++)
        for (const a of nodes[c]) for (const b of nodes[c + 1]) {
          ctx!.strokeStyle = C.line; ctx!.globalAlpha = 0.35;
          ctx!.beginPath(); ctx!.moveTo(a.x, a.y);
          const mx = (a.x + b.x) / 2; ctx!.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y); ctx!.stroke();
        }
      ctx!.globalAlpha = 1;
      // quarantine & review markers
      const q = nodes[2], m = nodes[4];
      ctx!.fillStyle = C.amber; ctx!.globalAlpha = .8; ctx!.fillText("quarantine", (nodes[1][0].x + q[0].x) / 2, H - 12);
      ctx!.fillStyle = C.violet; ctx!.fillText("human review", (nodes[3][0].x + m[0].x) / 2, H - 12); ctx!.globalAlpha = 1;
      // particles
      for (const p of parts) {
        const t = p.t, mx = (p.a.x + p.b.x) / 2, u = 1 - t;
        let x = u * u * u * p.a.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * p.b.x;
        let y = u * u * u * p.a.y + 3 * u * u * t * p.a.y + 3 * u * t * t * p.b.y + t * t * t * p.b.y;
        let col = C.cyan;
        if (p.kind === 1 && t > 0.45) { col = C.amber; y += (t - 0.45) * (H - 30 - y) * 1.6; }
        if (p.kind === 2 && t > 0.5) { col = C.violet; y += (t - 0.5) * (H - 30 - y) * 1.5; }
        ctx!.fillStyle = col; ctx!.globalAlpha = Math.min(1, t * 6, (1 - t) * 6);
        ctx!.beginPath(); ctx!.arc(x, y, 1.8, 0, Math.PI * 2); ctx!.fill();
      }
      ctx!.globalAlpha = 1;
      // nodes
      for (const col of nodes) for (const n of col) {
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y), hot = d < 70;
        ctx!.fillStyle = hot ? C.cyan : C.blue; ctx!.globalAlpha = hot ? 1 : 0.85;
        ctx!.beginPath(); ctx!.arc(n.x, n.y, n.s + (hot ? 2 : 0), 0, Math.PI * 2); ctx!.fill();
        ctx!.globalAlpha = hot ? .35 : .12; ctx!.beginPath(); ctx!.arc(n.x, n.y, n.s + 7 + (hot ? 4 : 0), 0, Math.PI * 2); ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function tick() {
      if (!running) return;
      for (let i = 0; i < parts.length; i++) { parts[i].t += parts[i].v; if (parts[i].t >= 1) parts[i] = spawn(); }
      draw();
      raf = requestAnimationFrame(tick);
    }
    const start = () => { if (reduce || !visible || document.hidden) return; running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    readColors(); layout(); draw();
    const ro = new ResizeObserver(() => { layout(); draw(); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); }); io.observe(cv);
    const vis = () => (document.hidden ? stop() : start());
    const onTheme = () => { readColors(); draw(); };
    const mv = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; if (reduce) draw(); };
    const ml = () => { mouse.x = mouse.y = -999; if (reduce) draw(); };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("themechange", onTheme);
    cv.addEventListener("pointermove", mv); cv.addEventListener("pointerleave", ml);
    start();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("themechange", onTheme); cv.removeEventListener("pointermove", mv); cv.removeEventListener("pointerleave", ml); };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
