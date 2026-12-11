"use client";
import { useMemo, useState } from "react";
import { slaByReassign, coverageQueue, modelF1, dqDatasets } from "@/lib/data";

const pct = (n: number, d = 1) => `${(n * 100).toFixed(d)}%`;

/* ITSI: SLA compliance by number of reassignments (reports/insights.md) */
export function ItsiDemo() {
  const [h, setH] = useState<number | null>(null);
  const max = 100, W = 560, H = 230, pad = 40, bw = (W - pad * 2) / slaByReassign.length;
  return (
    <div className="demo">
      <div className="demo-head">
        <div>
          <h4 className="t-h4" style={{ margin: 0 }}>SLA compliance falls with every hand-off</h4>
          <p className="t-small" style={{ margin: "4px 0 0" }}>Share of incidents meeting SLA, by number of reassignments. 24,918 incidents, from <span className="mono">reports/insights.md</span>.</p>
        </div>
        <div className="demo-read" aria-live="polite">
          {h === null ? <><b>78.4% → 14.3%</b><span>0 vs 5+ reassignments</span></> : <><b>{slaByReassign[h].v}%</b><span>{slaByReassign[h].k} reassignment{slaByReassign[h].k === "1" ? "" : "s"}</span></>}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="demo-svg" role="img" aria-label={`Bar chart: ${slaByReassign.map((d) => `${d.k} reassignments ${d.v}%`).join(", ")}`}>
        {[0, 25, 50, 75, 100].map((g) => { const y = H - pad - ((H - pad * 2) * g) / max; return (
          <g key={g}><line x1={pad} x2={W - 8} y1={y} y2={y} stroke="var(--line)" /><text x={pad - 6} y={y + 4} textAnchor="end" className="ax">{g}%</text></g>
        ); })}
        {slaByReassign.map((d, i) => {
          const bh = ((H - pad * 2) * d.v) / max, x = pad + i * bw + bw * 0.18, y = H - pad - bh, on = h === i;
          return (
            <g key={d.k} tabIndex={0} role="button" aria-label={`${d.k} reassignments: ${d.v}% met SLA`} onMouseEnter={() => setH(i)} onMouseLeave={() => setH(null)} onFocus={() => setH(i)} onBlur={() => setH(null)} style={{ cursor: "default", outline: "none" }}>
              <rect x={x} y={y} width={bw * 0.64} height={bh} rx="5" fill="var(--c-blue)" opacity={h === null || on ? 0.9 : 0.35} />
              <text x={x + bw * 0.32} y={y - 7} textAnchor="middle" className="val" opacity={h === null || on ? 1 : 0.4}>{d.v}%</text>
              <text x={x + bw * 0.32} y={H - pad + 18} textAnchor="middle" className="ax">{d.k}</text>
            </g>
          );
        })}
      </svg>
      <p className="t-micro" style={{ margin: 0 }}>An association, not a causal claim: reassigned incidents may also be harder ones. Reassigned incidents account for 67.9% of SLA breaches.</p>
    </div>
  );
}

/* DQ: real demo results + the documented scoring formula */
const SEV = [
  { k: "critical", w: 4, rule: "customer_id unique" },
  { k: "high", w: 3, rule: "email format" },
  { k: "medium", w: 2, rule: "country allowed values" },
  { k: "low", w: 1, rule: "phone format" },
] as const;

export function DqDemo() {
  const [rates, setRates] = useState<number[]>([99.6, 98.9, 99.2, 100]);
  const score = useMemo(() => { const tw = SEV.reduce((a, s) => a + s.w, 0); return SEV.reduce((a, s, i) => a + s.w * (rates[i] / 100), 0) / tw * 100; }, [rates]);
  const critFail = rates[0] < 100;
  const pass = score >= 98 && !critFail;
  return (
    <div className="demo">
      <h4 className="t-h4" style={{ margin: 0 }}>Results on the demo batch</h4>
      <p className="t-small" style={{ margin: "4px 0 12px" }}>Three related datasets with defects injected into known rows. All 18 defect types were found with 100% precision and recall.</p>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Dataset</th><th>Rows</th><th>Score</th><th>Clean rows</th><th>Issues</th><th>Gate</th></tr></thead>
          <tbody>{dqDatasets.map((d) => (
            <tr key={d.name}><td className="mono">{d.name}</td><td>{d.rows.toLocaleString("en-GB")}</td><td>{d.score.toFixed(2)}</td><td>{d.clean}%</td><td>{d.issues}</td>
              <td><span className="badge" title={d.why}><span className={`dot ${d.status === "PASS" ? "" : "red"}`} />{d.status}</span></td></tr>
          ))}</tbody>
        </table>
      </div>
      <p className="t-micro" style={{ margin: "8px 0 0" }}>Both failures come from critical rules, which fail a dataset whatever its score.</p>

      <div className="calc">
        <div>
          <h4 className="t-h4" style={{ margin: "0 0 4px" }}>How the score works</h4>
          <p className="t-small" style={{ margin: 0 }}>The documented formula, made interactive: <span className="mono">100 × Σ(weight × pass rate) / Σ weight</span>, with a critical-rule gate. Move the sliders. This is an explanation of the formula, not a live run.</p>
        </div>
        <div className="calc-rows">
          {SEV.map((s, i) => (
            <label key={s.k} className="calc-row">
              <span className="mono t-micro" style={{ width: 70 }}>{s.k} ×{s.w}</span>
              <span className="t-small calc-rule">{s.rule}</span>
              <input type="range" min={80} max={100} step={0.1} value={rates[i]} aria-label={`${s.rule} pass rate`} onChange={(e) => setRates(rates.map((r, j) => (j === i ? +e.target.value : r)))} />
              <span className="mono t-small" style={{ width: 54, textAlign: "right" }}>{rates[i].toFixed(1)}%</span>
            </label>
          ))}
        </div>
        <div className="calc-out" aria-live="polite">
          <div><span className="t-micro mono">SCORE</span><b>{score.toFixed(2)}</b></div>
          <div><span className="t-micro mono">GATE (threshold 98, as in customers.yaml)</span><b style={{ color: pass ? "var(--c-green)" : "var(--c-red)" }}>{pass ? "PASS" : "FAIL"}</b></div>
          <p className="t-micro" style={{ margin: 0 }}>{critFail ? "A critical rule has failures, so the dataset fails even with a high score. That's why the clean-row rate is reported next to it." : score < 98 ? "Below the pass threshold." : "All critical rules pass and the score is above the threshold."}</p>
        </div>
      </div>
    </div>
  );
}

/* TC: coverage vs accuracy trade-off (reports/coverage_queue.csv) + model comparison */
export function TcDemo() {
  const [i, setI] = useState(coverageQueue.findIndex((d) => d.t === 0.94));
  const [target, setTarget] = useState<"q" | "p">("q");
  const d = coverageQueue[i];
  const W = 560, H = 200, pad = 40;
  const x = (t: number) => pad + ((t - 0.2) / 0.75) * (W - pad * 2);
  const y = (v: number) => H - pad - v * (H - pad * 2);
  const line = (k: "cov" | "acc") => coverageQueue.map((p, j) => `${j ? "L" : "M"}${x(p.t)},${y(p[k])}`).join(" ");
  const maxF1 = 0.5;
  return (
    <div className="demo">
      <div className="demo-head">
        <div>
          <h4 className="t-h4" style={{ margin: 0 }}>Confidence threshold: how much to trust the model</h4>
          <p className="t-small" style={{ margin: "4px 0 0" }}>Queue model on the held-out test split. Above the threshold a suggestion is shown; below it, a person decides.</p>
        </div>
        <div className="demo-read" aria-live="polite"><b>{pct(d.cov)}</b><span>auto-suggested at {d.t.toFixed(2)}</span></div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="demo-svg" role="img" aria-label="Line chart of coverage and accuracy against confidence threshold">
        {[0, 0.5, 1].map((g) => <g key={g}><line x1={pad} x2={W - pad} y1={y(g)} y2={y(g)} stroke="var(--line)" /><text x={pad - 6} y={y(g) + 4} textAnchor="end" className="ax">{g * 100}%</text></g>)}
        {[0.2, 0.4, 0.6, 0.8, 0.94].map((t) => <text key={t} x={x(t)} y={H - 10} textAnchor="middle" className="ax">{t}</text>)}
        <line x1={x(0.94)} x2={x(0.94)} y1={pad - 6} y2={H - pad} stroke="var(--c-violet)" strokeDasharray="3 4" />
        <text x={x(0.94) - 6} y={pad - 12} textAnchor="end" className="ax" style={{ fill: "var(--c-violet)" }}>chosen on validation: 0.94</text>
        <path d={line("cov")} fill="none" stroke="var(--c-cyan)" strokeWidth="2.2" />
        <path d={line("acc")} fill="none" stroke="var(--c-violet)" strokeWidth="2.2" />
        <circle cx={x(d.t)} cy={y(d.cov)} r="5" fill="var(--c-cyan)" />
        <circle cx={x(d.t)} cy={y(d.acc)} r="5" fill="var(--c-violet)" />
      </svg>
      <label className="calc-row" style={{ gridTemplateColumns: "auto 1fr auto" }}>
        <span className="t-small">Threshold</span>
        <input type="range" min={0} max={coverageQueue.length - 1} step={1} value={i} onChange={(e) => setI(+e.target.value)} aria-valuetext={`${d.t}`} aria-label="Confidence threshold" />
        <span className="mono t-small">{d.t.toFixed(2)}</span>
      </label>
      <div className="kv">
        <div><span style={{ color: "var(--c-cyan)" }}>● Coverage</span><b>{pct(d.cov)}</b><small>of tickets get a suggestion</small></div>
        <div><span style={{ color: "var(--c-violet)" }}>● Accuracy</span><b>{pct(d.acc)}</b><small>of those suggestions are right</small></div>
        <div><span>Sent to a person</span><b>{pct(1 - d.cov)}</b><small>of tickets</small></div>
      </div>
      <p className="t-micro" style={{ margin: "0 0 18px" }}>Target was 85% accuracy; at 0.94 the test split reached 83.8%, so the target was not met on test. No priority threshold reached its target, so every priority prediction goes to review.</p>

      <div className="demo-head">
        <h4 className="t-h4" style={{ margin: 0 }}>Model comparison · test macro F1</h4>
        <div className="tabs" role="tablist" aria-label="Target">
          <button className="tab" role="tab" aria-selected={target === "q"} onClick={() => setTarget("q")}>Queue (10)</button>
          <button className="tab" role="tab" aria-selected={target === "p"} onClick={() => setTarget("p")}>Priority (3)</button>
        </div>
      </div>
      <div className="bars">
        {modelF1.map((m) => { const v = target === "q" ? m.q : m.p; return (
          <div key={m.m} className="bar-row">
            <span className="t-small">{m.m}{m.sel && <span className="tag" style={{ marginLeft: 8 }}>selected</span>}</span>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${(v / maxF1) * 100}%`, background: m.sel ? "var(--c-violet)" : m.m.startsWith("Keyword") ? "var(--faint)" : "var(--c-blue)" }} /></div>
            <span className="mono t-small">{v.toFixed(3)}</span>
          </div>
        ); })}
      </div>
      <p className="t-micro" style={{ margin: "8px 0 0" }}>The fine-tuned transformer didn&apos;t beat TF-IDF on this data, so the simpler model, about 20× faster per ticket, was kept.</p>
    </div>
  );
}

export const demoStyles = `
.demo{display:grid;gap:14px}
.demo-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
.demo-read{text-align:right;min-width:150px}
.demo-read b{display:block;font-size:26px;letter-spacing:-.02em;font-weight:620}
.demo-read span{font-size:12.5px;color:var(--muted)}
.demo-svg{width:100%;max-width:760px;height:auto;display:block;margin:0 auto}
.demo-svg .ax{font-size:11px;fill:var(--muted);font-family:var(--font-mono)}
.demo-svg .val{font-size:12px;fill:var(--text);font-weight:600}
.tbl-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px}
.tbl{width:100%;border-collapse:collapse;font-size:14px}
.tbl th{text-align:left;font-weight:550;color:var(--muted);font-size:12.5px;padding:10px 12px;background:var(--panel2);border-bottom:1px solid var(--line)}
.tbl td{padding:10px 12px;border-bottom:1px solid var(--line)}
.tbl tr:last-child td{border-bottom:0}
.calc{display:grid;gap:14px;margin-top:10px;padding:18px;border:1px dashed var(--line2);border-radius:14px}
.calc-rows{display:grid;gap:8px}
.calc-row{display:grid;grid-template-columns:auto 1fr 1.4fr auto;gap:12px;align-items:center}
.calc-rule{color:var(--text2)}
.calc-out{display:grid;grid-template-columns:auto auto 1fr;gap:20px;align-items:center}
.calc-out b{display:block;font-size:24px;font-weight:620}
input[type=range]{width:100%;accent-color:var(--c-blue)}
.kv{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.kv div{padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);display:grid;gap:2px}
.kv span{font-size:12.5px;color:var(--muted)}
.kv b{font-size:22px;font-weight:620}
.kv small{font-size:12px;color:var(--muted)}
.bars{display:grid;gap:9px}
.bar-row{display:grid;grid-template-columns:minmax(150px,240px) 1fr 50px;gap:12px;align-items:center}
.bar-track{height:10px;border-radius:9px;background:var(--panel3);overflow:hidden}
.bar-fill{height:100%;border-radius:9px;transition:width .5s var(--ease)}
@media (max-width:640px){.calc-row{grid-template-columns:1fr auto}.calc-row .calc-rule{display:none}.calc-out{grid-template-columns:1fr 1fr}.calc-out p{grid-column:1/-1}.kv{grid-template-columns:1fr}.bar-row{grid-template-columns:1fr 50px}.bar-row .bar-track{grid-column:1/-1;grid-row:2}}
`;
