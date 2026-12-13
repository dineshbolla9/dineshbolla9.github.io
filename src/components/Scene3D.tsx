"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Interactive 3D version of the hero pipeline illustration (Three.js, loaded on demand).
// Falls back to `fallback` (the 2D canvas) when: the viewport is narrow (<= 720px),
// the visitor prefers reduced motion, WebGL is unavailable, or the GL context is lost.
// The three.js chunk is only fetched on capable devices, after first paint.

const STAGES = 5;
const COLS = [5, 4, 4, 4, 3];
const PARTICLES = 90;
const HEX = { blue: 0x4f8dff, cyan: 0x3fc9e8, amber: 0xf2b950, violet: 0x9b7bff, line: 0x7f9ad6 };

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

type Stop = () => void;

async function mount(el: HTMLDivElement, onFail: () => void): Promise<Stop> {
  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const dom = renderer.domElement;
  dom.style.display = "block";
  dom.style.width = "100%";
  dom.style.height = "100%";
  dom.setAttribute("aria-hidden", "true");
  el.appendChild(dom);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.5, 10.2);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const key = new THREE.DirectionalLight(0xbcd4ff, 1.1);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new THREE.PointLight(HEX.violet, 6, 16);
  rim.position.set(-4, -2, 3);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  // Stage columns, left to right: INGEST → VALIDATE → TRANSFORM → MODEL → SERVE
  const xs = Array.from({ length: STAGES }, (_, c) => -3.2 + c * 1.6);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const nodeGeo = new THREE.IcosahedronGeometry(0.12, 1);
  const nodeMat = new THREE.MeshStandardMaterial({ color: HEX.blue, emissive: HEX.blue, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 });
  const nodes: { x: number; y: number; z: number }[][] = [];
  for (let c = 0; c < STAGES; c++) {
    const n = COLS[c];
    const col: { x: number; y: number; z: number }[] = [];
    for (let i = 0; i < n; i++) {
      const p = { x: xs[c], y: (i - (n - 1) / 2) * 0.95 + (rnd() - 0.5) * 0.15, z: (rnd() - 0.5) * 0.8 };
      col.push(p);
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.set(p.x, p.y, p.z);
      root.add(m);
    }
    nodes.push(col);
  }

  // Edges between consecutive stages
  const edgePos: number[] = [];
  for (let c = 0; c < STAGES - 1; c++)
    for (const a of nodes[c]) for (const b of nodes[c + 1]) edgePos.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePos, 3));
  const edgeMat = new THREE.LineBasicMaterial({ color: HEX.line, transparent: true, opacity: 0.16 });
  root.add(new THREE.LineSegments(edgeGeo, edgeMat));

  // Records as particles. kind 0 = valid, 1 = quarantined at VALIDATE, 2 = sent to a person at MODEL
  type P = { c: number; a: { x: number; y: number; z: number }; b: { x: number; y: number; z: number }; t: number; v: number; kind: 0 | 1 | 2 };
  const spawn = (randomT: boolean): P => {
    const c = Math.floor(rnd() * (STAGES - 1));
    const a = nodes[c][Math.floor(rnd() * nodes[c].length)];
    const b = nodes[c + 1][Math.floor(rnd() * nodes[c + 1].length)];
    let kind: 0 | 1 | 2 = 0;
    if (c === 1 && rnd() < 0.16) kind = 1;
    if (c === 3 && rnd() < 0.22) kind = 2;
    return { c, a, b, t: randomT ? rnd() : 0, v: 0.0028 + rnd() * 0.0035, kind };
  };
  const parts: P[] = Array.from({ length: PARTICLES }, () => spawn(true));
  const pPos = new Float32Array(PARTICLES * 3);
  const pCol = new Float32Array(PARTICLES * 3);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
  root.add(new THREE.Points(pGeo, pMat));
  const cyan = new THREE.Color(HEX.cyan), amber = new THREE.Color(HEX.amber), violet = new THREE.Color(HEX.violet);

  // Decorative wireframe shell behind the pipeline
  const shellGeo = new THREE.IcosahedronGeometry(2.7, 1);
  const shellMat = new THREE.MeshBasicMaterial({ color: HEX.blue, wireframe: true, transparent: true, opacity: 0.07 });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.set(0.3, 0.2, -2.4);
  scene.add(shell);

  // Interaction: drag (mouse/touch), arrow keys, idle sway
  let dragY = 0, dragX = 0, rotY = 0, rotX = 0, lastX = 0, lastY = 0, dragging = false;
  const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture?.(e.pointerId); };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    dragY += (e.clientX - lastX) * 0.006;
    dragX = Math.max(-0.5, Math.min(0.5, dragX + (e.clientY - lastY) * 0.003));
    lastX = e.clientX; lastY = e.clientY;
  };
  const onUp = () => { dragging = false; };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") dragY -= 0.12;
    else if (e.key === "ArrowRight") dragY += 0.12;
    else if (e.key === "ArrowUp") dragX = Math.max(-0.5, dragX - 0.08);
    else if (e.key === "ArrowDown") dragX = Math.min(0.5, dragX + 0.08);
    else return;
    e.preventDefault();
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("keydown", onKey);

  const resize = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  let raf = 0, running = false, visible = true, last = performance.now(), t0 = last, dead = false;
  const io = new IntersectionObserver((es) => { visible = es[0]?.isIntersecting ?? true; if (visible) start(); }, { threshold: 0 });
  io.observe(el);

  const onLost = (e: Event) => { e.preventDefault(); stop(); onFail(); };
  dom.addEventListener("webglcontextlost", onLost);

  const frame = (now: number) => {
    if (dead || !running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = (now - t0) / 1000;
    const sway = Math.sin(time * 0.35) * 0.28;
    rotY += (dragY + sway - rotY) * Math.min(1, dt * 6);
    rotX += (dragX - rotX) * Math.min(1, dt * 6);
    root.rotation.set(rotX, rotY, 0);
    root.position.y = Math.sin(time * 0.8) * 0.06;
    shell.rotation.y += dt * 0.05;
    shell.rotation.x += dt * 0.02;

    const pos = pGeo.attributes.position as import("three").BufferAttribute;
    const col = pGeo.attributes.color as import("three").BufferAttribute;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.t += p.v;
      if (p.t >= 1) { parts[i] = spawn(false); continue; }
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      let y = p.a.y + (p.b.y - p.a.y) * p.t;
      const z = p.a.z + (p.b.z - p.a.z) * p.t;
      let c = cyan;
      if (p.kind === 1 && p.t > 0.5) { y -= (p.t - 0.5) * 1.4; c = amber; }
      else if (p.kind === 2 && p.t > 0.6) { c = violet; }
      else if (p.kind === 1) c = amber;
      pos.setXYZ(i, x, y, z);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  function start() {
    if (running || dead || !visible) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }
  start();

  return () => {
    dead = true;
    stop();
    ro.disconnect();
    io.disconnect();
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointercancel", onUp);
    el.removeEventListener("keydown", onKey);
    dom.removeEventListener("webglcontextlost", onLost);
    nodeGeo.dispose(); nodeMat.dispose(); edgeGeo.dispose(); edgeMat.dispose();
    pGeo.dispose(); pMat.dispose(); shellGeo.dispose(); shellMat.dispose();
    renderer.dispose();
    dom.remove();
  };
}

export default function Scene3D({ fallback }: { fallback: ReactNode }) {
  const [mode, setMode] = useState<"fallback" | "3d">("fallback");
  const host = useRef<HTMLDivElement>(null);

  // Decide only after mount, so server and first client render match.
  useEffect(() => {
    const capable =
      window.matchMedia("(min-width: 721px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      hasWebGL();
    if (capable) setMode("3d");
  }, []);

  useEffect(() => {
    if (mode !== "3d" || !host.current) return;
    let alive = true;
    let stop: Stop | undefined;
    mount(host.current, () => alive && setMode("fallback"))
      .then((s) => { if (alive) stop = s; else s(); })
      .catch(() => { if (alive) setMode("fallback"); });
    return () => { alive = false; stop?.(); };
  }, [mode]);

  if (mode === "fallback") return <>{fallback}</>;
  return (
    <>
      <div
        ref={host}
        className="scene3d"
        role="application"
        tabIndex={0}
        aria-label="Interactive 3D data pipeline. Drag to rotate, or use the arrow keys."
      />
      <style>{`
        .scene3d{position:relative;width:100%;height:400px;cursor:grab;touch-action:pan-y;outline:none;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--c-blue) 5%,transparent))}
        .scene3d:active{cursor:grabbing}
        .scene3d:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
        @media (max-width:980px){.scene3d{height:300px}}
      `}</style>
    </>
  );
}
