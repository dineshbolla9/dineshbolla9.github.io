"use client";
import { useEffect, useMemo, useState, useDeferredValue, useId } from "react";
import { parseCsvObjects } from "@/lib/csv";
import { checkRuleSet, validate, type Severity } from "./engine";
import { SAMPLE_CSV, SAMPLE_RULESET } from "./samples";

const MAX_ROWS = 50_000;
const SEV_ORDER: Severity[] = ["critical", "high", "medium", "low"];
const pct = (x: number, d = 1) => `${(x * 100).toFixed(d)}%`;

export default function Playground() {
  const id = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [rules, setRules] = useState(() => JSON.stringify(SAMPLE_RULESET, null, 2));
  const [sev, setSev] = useState<Severity | "all">("all");
  const [onlyFailed, setOnlyFailed] = useState(true);
  const [fileNote, setFileNote] = useState("");
  const dCsv = useDeferredValue(csv);
  const dRules = useDeferredValue(rules);

  const run = useMemo(() => {
    let parsedRules: unknown;
    try { parsedRules = JSON.parse(dRules); } catch (e) { return { error: [`Ruleset is not valid JSON: ${(e as Error).message}`] }; }
    const chk = checkRuleSet(parsedRules);
    if (!chk.ok) return { error: chk.errors };
    const { header, records, ragged } = parseCsvObjects(dCsv);
    if (!header.length) return { error: ["The CSV is empty."] };
    if (records.length > MAX_ROWS) return { error: [`This in-browser demo stops at ${MAX_ROWS.toLocaleString("en-GB")} rows; the Python engine has been benchmarked to 1,000,000.`] };
    const t0 = performance.now();
    const res = validate(header, records, chk.ruleset);
    return { res, ms: performance.now() - t0, ragged };
  }, [dCsv, dRules]);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { setFileNote("That file is over 8 MB; please use a smaller extract."); return; }
    setCsv(await f.text());
    setFileNote(`Loaded ${f.name} (${(f.size / 1024).toFixed(1)} KB). It stays in your browser; nothing is uploaded.`);
  };
  const reset = () => { setCsv(SAMPLE_CSV); setRules(JSON.stringify(SAMPLE_RULESET, null, 2)); setFileNote(""); };

  const res = "res" in run ? run.res ?? null : null;
  const ms = "ms" in run ? run.ms ?? 0 : 0;
  const ragged = "ragged" in run ? run.ragged ?? [] : [];
  const issues = res ? res.issues.filter((i) => sev === "all" || i.severity === sev) : [];
  const results = res ? res.results.filter((r) => !onlyFailed || r.failed > 0) : [];

  return (
    <div className="dm">
      <div className="dm-io">
        <div className="field">
          <div className="dm-label-row">
            <label className="label" htmlFor={`${id}-csv`}>Dataset (CSV)</label>
            <span className="dm-actions">
              <label className="btn btn-sm btn-ghost dm-file">Open a CSV file<input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} /></label>
              <button type="button" className="btn btn-sm btn-ghost" onClick={reset}>Reset sample</button>
            </span>
          </div>
          <textarea id={`${id}-csv`} className="input mono dm-code" spellCheck={false} value={csv} onChange={(e) => setCsv(e.target.value)} />
          {fileNote && <span className="t-micro" role="status">{fileNote}</span>}
        </div>
        <div className="field">
          <label className="label" htmlFor={`${id}-rules`}>Ruleset (JSON form of <span className="mono">rulesets/customers.yaml</span>)</label>
          <textarea id={`${id}-rules`} className="input mono dm-code" spellCheck={false} value={rules} onChange={(e) => setRules(e.target.value)} aria-describedby={`${id}-rules-help`} />
          <span id={`${id}-rules-help`} className="t-micro">Try changing <span className="mono">pass_threshold</span>, a severity, or misspelling a key: unknown keys are rejected, as in the Python engine.</span>
        </div>
      </div>

      <div aria-live="polite">
        {"error" in run && run.error && (
          <div className="dm-alert" role="alert"><b>Can&apos;t run the check.</b><ul>{run.error.map((e) => <li key={e}>{e}</li>)}</ul></div>
        )}
        {res && (
          <>
            <div className="dm-kpis">
              <div><span>Quality score</span><b>{res.score.toFixed(2)}</b><small>threshold {res.passThreshold}</small></div>
              <div><span>Gate</span><b className={res.passed ? "ok" : "bad"}>{res.passed ? "PASS" : "FAIL"}</b><small>{res.criticalFailed ? "a critical rule failed" : res.passed ? "all critical rules pass" : "score below threshold"}</small></div>
              <div><span>Clean rows</span><b>{pct(res.cleanRowRate)}</b><small>{res.rows} rows · {res.columns} columns</small></div>
              <div><span>Issues</span><b>{res.issues.length}</b><small>traced to source rows{mounted ? ` · ${ms.toFixed(1)} ms` : ""}</small></div>
            </div>
            {ragged.length > 0 && <p className="t-micro">Rows with a different number of fields than the header: {ragged.slice(0, 10).join(", ")}{ragged.length > 10 ? "…" : ""}. Missing fields are read as empty.</p>}

            <div className="dm-dims" aria-label="Score by quality dimension">
              {Object.entries(res.dimensions).map(([d, v]) => (
                <div key={d} className="dm-dim"><span className="t-small">{d}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${v}%`, background: v! >= res.passThreshold ? "var(--c-teal)" : "var(--c-amber)" }} /></div><span className="mono t-small">{v!.toFixed(1)}</span></div>
              ))}
            </div>

            <div className="dm-stack">
              <div>
                <div className="dm-label-row">
                  <h4 className="t-h4" style={{ margin: 0 }}>Issues by row</h4>
                  <label className="t-small dm-inline">Severity
                    <select className="input dm-select" value={sev} onChange={(e) => setSev(e.target.value as Severity | "all")}>
                      <option value="all">All</option>{SEV_ORDER.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
                <div className="tbl-wrap dm-scroll" tabIndex={0} aria-label="Issues table">
                  <table className="tbl">
                    <thead><tr><th scope="col">Row</th><th scope="col">Column</th><th scope="col">Value</th><th scope="col">Problem</th><th scope="col">Severity</th></tr></thead>
                    <tbody>
                      {issues.slice(0, 300).map((i, k) => (
                        <tr key={`${i.row}-${i.rule_id}-${k}`}>
                          <td className="mono">{i.row}</td><td className="mono">{i.column}</td><td className="mono dm-val">{i.value || <em className="t-micro">empty</em>}</td>
                          <td><span className="t-small" style={{ color: "var(--text)" }}>{i.message}</span><br /><span className="t-micro">{i.action}</span></td>
                          <td><span className={`sev sev-${i.severity}`}>{i.severity}</span></td>
                        </tr>
                      ))}
                      {!issues.length && <tr><td colSpan={5} className="t-small">No issues at this severity.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <p className="t-micro">Row numbers are spreadsheet rows (header = row 1), as in the Excel report.</p>
              </div>
              <div>
                <div className="dm-label-row">
                  <h4 className="t-h4" style={{ margin: 0 }}>Rule results</h4>
                  <label className="t-small dm-inline"><input type="checkbox" checked={onlyFailed} onChange={(e) => setOnlyFailed(e.target.checked)} /> failing only</label>
                </div>
                <div className="tbl-wrap dm-scroll" tabIndex={0} aria-label="Rule results table">
                  <table className="tbl">
                    <thead><tr><th scope="col">Rule</th><th scope="col">Failed</th><th scope="col">Pass rate</th><th scope="col">Weight</th></tr></thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={r.rule_id}><td className="mono t-small">{r.rule_id}</td><td>{r.failed} / {r.evaluated}</td><td>{pct(r.pass_rate)}</td><td><span className={`sev sev-${r.severity}`}>{r.severity}</span></td></tr>
                      ))}
                      {!results.length && <tr><td colSpan={4} className="t-small">Every rule passes.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <p className="t-micro">Score = 100 × Σ(weight × pass rate) / Σ weight, weights critical 4 · high 3 · medium 2 · low 1.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
