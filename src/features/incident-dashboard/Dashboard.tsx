"use client";
import { useEffect, useMemo, useRef, useState, useId } from "react";
import { buildIncidents, computeKpis, type Incident } from "./kpis";
import { useInView } from "@/lib/useInView";

const pct = (x: number, d = 1) => (Number.isFinite(x) ? `${(x * 100).toFixed(d)}%` : "–");
const hrs = (x: number) => (!Number.isFinite(x) ? "–" : x < 48 ? `${x.toFixed(1)} h` : `${(x / 24).toFixed(1)} d`);

export default function Dashboard() {
  const id = useId();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [err, setErr] = useState("");
  const [base, setBase] = useState<{ incidents: Incident[]; quarantined: number; duplicates: number; events: number; ms: number } | null>(null);
  const [priority, setPriority] = useState("all");
  const [routing, setRouting] = useState<"all" | "first" | "reassigned">("all");
  const [hover, setHover] = useState<number | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    setState("loading");
    (async () => {
      try {
        const r = await fetch("/data/incident-events.json");
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = (await r.json()) as { columns: string[]; rows: string[][] };
        const t0 = performance.now();
        const events = d.rows.map((row) => Object.fromEntries(d.columns.map((c, i) => [c, row[i]])));
        const b = buildIncidents(events);
        setBase({ ...b, events: events.length, ms: performance.now() - t0 });
        setState("ready");
      } catch (e) { setErr((e as Error).message); setState("error"); }
    })();
  }, [inView]);

  const filtered = useMemo(() => base?.incidents.filter((i) =>
    (priority === "all" || i.priority === priority) &&
    (routing === "all" || (routing === "first" ? i.reassignments === 0 : i.reassignments > 0))) ?? [], [base, priority, routing]);
  const k = useMemo(() => (filtered.length ? computeKpis(filtered) : null), [filtered]);
  const priorities = useMemo(() => [...new Set(base?.incidents.map((i) => i.priority) ?? [])].sort(), [base]);

  const W = 520, H = 210, pad = 36;
  const bars = k?.byReassign ?? [];
  const bw = (W - pad * 2) / Math.max(bars.length, 1);

  return (
    <div className="dm" ref={ref}>
      {state !== "ready" && <div className="dm-loading" role="status">{state === "error" ? <>Couldn&apos;t load the event log ({err}). Reload the page to try again.</> : "Loading 2,269 real incident events…"}</div>}
      {base && (
        <>
          <ol className="dm-pipe" aria-label="Processing steps run in your browser">
            <li><b>{base.events.toLocaleString("en-GB")}</b><span>events read</span></li>
            <li><b>{base.quarantined}</b><span>quarantined (failed contract)</span></li>
            <li><b>{base.duplicates}</b><span>duplicate events removed</span></li>
            <li><b>{base.incidents.length}</b><span>incidents, latest state each</span></li>
            <li><b>{base.ms.toFixed(0)} ms</b><span>in your browser</span></li>
          </ol>

          <div className="dm-filters" role="group" aria-label="Filters">
            <label className="t-small dm-inline" htmlFor={`${id}-p`}>Priority</label>
            <select id={`${id}-p`} className="input dm-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="all">All priorities</option>{priorities.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="tabs" role="radiogroup" aria-label="Routing">
              {([["all", "All incidents"], ["first", "Routed right first time"], ["reassigned", "Reassigned"]] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={routing === v} className="tab" onClick={() => setRouting(v)}>{l}</button>
              ))}
            </div>
          </div>

          {k ? (
            <>
              <div className="dm-kpis" aria-live="polite">
                <div><span>Incidents</span><b>{k.total}</b><small>{k.resolved} resolved</small></div>
                <div><span>SLA met</span><b>{pct(k.slaRate)}</b><small>of resolved incidents</small></div>
                <div><span>Median resolution</span><b>{hrs(k.mttrMedian)}</b><small>mean {hrs(k.mttrMean)}</small></div>
                <div><span>Reassigned</span><b>{pct(k.reassignedRate)}</b><small>first response median {hrs(k.firstResponseMedian)}</small></div>
              </div>
              <div className="dm-split">
                <div>
                  <h3 className="t-h4" style={{ margin: "0 0 6px" }}>SLA met, by number of reassignments</h3>
                  <svg viewBox={`0 0 ${W} ${H}`} className="demo-svg" role="img" aria-label={`Bar chart: ${bars.map((b) => `${b.k} reassignments, ${b.n} incidents, ${pct(b.sla)} met SLA`).join("; ")}`}>
                    {[0, 50, 100].map((g) => { const y = H - pad - ((H - pad * 2) * g) / 100; return <g key={g}><line x1={pad} x2={W - 6} y1={y} y2={y} stroke="var(--line)" /><text x={pad - 6} y={y + 4} textAnchor="end" className="ax">{g}%</text></g>; })}
                    {bars.map((b, i) => {
                      const v = Number.isFinite(b.sla) ? b.sla : 0, bh = (H - pad * 2) * v, x = pad + i * bw + bw * 0.2, y = H - pad - bh;
                      return (
                        <g key={b.k} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                          <rect x={x} y={y} width={bw * 0.6} height={Math.max(bh, b.n ? 1 : 0)} rx="4" fill="var(--c-blue)" opacity={hover === null || hover === i ? 0.9 : 0.35} />
                          <text x={x + bw * 0.3} y={y - 6} textAnchor="middle" className="val">{b.n ? pct(b.sla, 0) : ""}</text>
                          <text x={x + bw * 0.3} y={H - pad + 16} textAnchor="middle" className="ax">{b.k}</text>
                          <text x={x + bw * 0.3} y={H - pad + 29} textAnchor="middle" className="ax">n={b.n}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div>
                  <h3 className="t-h4" style={{ margin: "0 0 6px" }}>By priority</h3>
                  <div className="tbl-wrap">
                    <table className="tbl">
                      <thead><tr><th scope="col">Priority</th><th scope="col">Resolved</th><th scope="col">SLA met</th><th scope="col">Median time</th></tr></thead>
                      <tbody>{k.byPriority.map((p) => <tr key={p.k}><td>{p.k}</td><td>{p.n}</td><td>{pct(p.sla)}</td><td>{hrs(p.mttr)}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <p className="t-micro">Small groups (n &lt; 30) are noisy; read them as examples, not findings.</p>
                </div>
              </div>
            </>
          ) : <p className="t-small">No incidents match these filters.</p>}
          <p className="t-micro" style={{ margin: 0 }}>Demonstration data: every event of 423 incidents from the UCI &ldquo;Incident management process enriched event log&rdquo; (Amaral, Fantinato &amp; Peres, 2018; CC BY 4.0), the sample committed in the repository. The full dataset (24,918 incidents) gives the headline figures elsewhere on this site. Associations, not causes.</p>
        </>
      )}
    </div>
  );
}
