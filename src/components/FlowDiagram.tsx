import type { Arch } from "@/lib/data";

// Animated overview of a system's stages, drawn from its architecture data. Pure SVG + CSS:
// no JavaScript, no layout shift (fixed aspect ratio), and the moving records stop under
// prefers-reduced-motion. Amber records leave the main path to show where bad data or
// uncertain predictions are diverted, as each project does.
export default function FlowDiagram({ arch, divert }: { arch: Arch; divert: { at: number; label: string } }) {
  const n = arch.layers.length;
  const W = 1000, H = 230, x0 = 70, x1 = W - 70, y = 92;
  const xs = arch.layers.map((_, i) => x0 + (i * (x1 - x0)) / (n - 1));
  const dx = xs[divert.at];
  const path = `M${x0},${y} L${x1},${y}`;
  const side = `M${dx},${y} C${dx},${y + 55} ${dx + 40},${y + 80} ${dx + 110},${y + 92}`;
  return (
    <figure className="flow-fig" aria-label={`Data flow: ${arch.layers.join(" → ")}. Some records are diverted at ${arch.layers[divert.at]}: ${divert.label}.`}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-hidden="true" className="flow-svg">
        <defs>
          <linearGradient id="flow-g" x1="0" x2="1"><stop offset="0" stopColor="var(--c-blue)" /><stop offset=".55" stopColor="var(--c-violet)" /><stop offset="1" stopColor="var(--c-cyan)" /></linearGradient>
          <path id="flow-main" d={path} />
          <path id="flow-side" d={side} />
        </defs>
        <use href="#flow-main" stroke="var(--line2)" strokeWidth="2" fill="none" />
        <use href="#flow-main" stroke="url(#flow-g)" strokeWidth="2.5" fill="none" className="flow-dash" />
        <use href="#flow-side" stroke="color-mix(in srgb, var(--c-amber) 70%, transparent)" strokeWidth="1.8" strokeDasharray="4 6" fill="none" />
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} r="5" fill="var(--c-cyan)" className="flow-dot">
            <animateMotion dur="6s" begin={`${-i * 0.86}s`} repeatCount="indefinite"><mpath href="#flow-main" /></animateMotion>
          </circle>
        ))}
        {Array.from({ length: 2 }, (_, i) => (
          <circle key={`s${i}`} r="5" fill="var(--c-amber)" className="flow-dot">
            <animateMotion dur="3.2s" begin={`${-i * 1.6}s`} repeatCount="indefinite"><mpath href="#flow-side" /></animateMotion>
          </circle>
        ))}
        {arch.layers.map((l, i) => (
          <g key={l} transform={`translate(${xs[i]},${y})`}>
            <circle r="17" fill="var(--panel)" stroke="var(--line2)" strokeWidth="1.5" />
            <circle r="7" fill="url(#flow-g)" />
            <text y="-30" textAnchor="middle" className="flow-t">{l}</text>
            <text y="-14" textAnchor="middle" className="flow-n">{arch.nodes.filter((nd) => nd.layer === l).length} parts</text>
          </g>
        ))}
        <text x={dx + 122} y={y + 96} className="flow-n" style={{ fill: "var(--c-amber)" }}>{divert.label}</text>
      </svg>
      <style>{`
        .flow-fig{margin:0}
        .flow-svg{width:100%;height:auto;display:block}
        .flow-t{font-size:15px;font-weight:600;fill:var(--text)}
        .flow-n{font-size:12.5px;fill:var(--muted);font-family:var(--font-mono)}
        .flow-dash{stroke-dasharray:10 14;animation:flowdash 2.2s linear infinite}
        @keyframes flowdash{to{stroke-dashoffset:-48}}
        @media (prefers-reduced-motion: reduce){.flow-dot{display:none}.flow-dash{animation:none}}
        @media (max-width:640px){.flow-t{font-size:22px}.flow-n{font-size:18px}}
      `}</style>
    </figure>
  );
}
