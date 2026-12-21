"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ticketText } from "./text";
import { queueRules, priorityRules } from "./rules";
import { coverageCurve, evaluate, predictNB, stratifiedSplit, trainNB, type Metrics, type NBModel } from "./nb";
import { useInView } from "@/lib/useInView";

type Ticket = { subject: string; body: string; queue: string; priority: string };
type Trained = {
  n: { train: number; test: number };
  queue: NBModel; priority: NBModel;
  qNB: Metrics; qKW: Metrics; pNB: Metrics; pKW: Metrics;
  curves: Record<"queue" | "priority", { t: number; coverage: number; accuracy: number }[]>;
  ms: number; rulesQ: ReturnType<typeof queueRules>;
};

const EXAMPLES = [
  { subject: "Charged twice this month", body: "Our card was charged twice for the October subscription and the invoice shows the wrong amount. Please refund the duplicate payment." },
  { subject: "VPN drops every few minutes", body: "Since this morning the VPN disconnects on my laptop and I cannot reach the file server. Urgent, the whole team is blocked." },
  { subject: "Parental leave policy", body: "I would like to know how many weeks of parental leave employees get and who approves it." },
];
const THRESHOLDS = [0, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999];
const pct = (x: number, d = 1) => (Number.isFinite(x) ? `${(x * 100).toFixed(d)}%` : "–");

export default function Classifier() {
  const id = useId();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [err, setErr] = useState("");
  const [model, setModel] = useState<Trained | null>(null);
  const [subject, setSubject] = useState(EXAMPLES[0].subject);
  const [body, setBody] = useState(EXAMPLES[0].body);
  const [threshold, setThreshold] = useState(0.9);
  const [target, setTarget] = useState<"queue" | "priority">("priority");
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    setState("loading");
    (async () => {
      try {
        const r = await fetch("/data/tickets.json");
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = (await r.json()) as { rows: string[][] };
        const t0 = performance.now();
        // English only, as in the repository's pipeline.
        const tickets: Ticket[] = data.rows.filter((r) => r[4] === "en").map(([subject, body, queue, priority]) => ({ subject, body, queue, priority }));
        const texts = tickets.map((t) => ticketText(t.subject, t.body));
        const ql = tickets.map((t) => t.queue), pl = tickets.map((t) => t.priority);
        const { train, test } = stratifiedSplit(ql, 0.25, 42);
        const pick = <T,>(xs: T[], ix: number[]) => ix.map((i) => xs[i]);
        const queue = trainNB(pick(texts, train), pick(ql, train));
        const priority = trainNB(pick(texts, train), pick(pl, train));
        const qPred = pick(texts, test).map((t) => predictNB(queue, t));
        const pFull = pick(texts, test).map((t) => predictNB(priority, t));
        const pPred = pFull.map((p) => p.label);
        const rulesQ = queueRules(pick(ql, train));
        const rulesP = priorityRules();
        setModel({
          n: { train: train.length, test: test.length }, queue, priority, rulesQ,
          qNB: evaluate(pick(ql, test), qPred.map((p) => p.label)),
          qKW: evaluate(pick(ql, test), pick(texts, test).map((t) => rulesQ.predict(t).label)),
          pNB: evaluate(pick(pl, test), pPred),
          pKW: evaluate(pick(pl, test), pick(texts, test).map((t) => rulesP.predict(t).label)),
          curves: { queue: coverageCurve(pick(ql, test), qPred, THRESHOLDS), priority: coverageCurve(pick(pl, test), pFull, THRESHOLDS) },
          ms: performance.now() - t0,
        });
        setState("ready");
      } catch (e) { setErr((e as Error).message); setState("error"); }
    })();
  }, [inView]);

  const text = ticketText(subject, body);
  const out = useMemo(() => {
    if (!model || !text.trim()) return null;
    return { q: predictNB(model.queue, text), p: predictNB(model.priority, text), kw: model.rulesQ.predict(text), kp: priorityRules().predict(text) };
  }, [model, text]);
  const atT = model?.curves[target].find((c) => c.t === threshold);

  return (
    <div className="dm" ref={ref}>
      {state !== "ready" && (
        <div className="dm-loading" role="status">
          {state === "error" ? <>Couldn&apos;t load the training data ({err}). Reload the page to try again.</> : "Loading 920 synthetic tickets and training the model in your browser…"}
        </div>
      )}
      {model && (
        <>
          <div className="dm-kpis">
            <div><span>Queue macro F1 · this model</span><b>{model.qNB.macroF1.toFixed(3)}</b><small>accuracy {pct(model.qNB.accuracy)}</small></div>
            <div><span>Queue macro F1 · keyword rules</span><b>{model.qKW.macroF1.toFixed(3)}</b><small>the repository&apos;s baseline</small></div>
            <div><span>Priority macro F1</span><b>{model.pNB.macroF1.toFixed(3)}</b><small>rules: {model.pKW.macroF1.toFixed(3)}</small></div>
            <div><span>Trained live</span><b>{model.ms.toFixed(0)} ms</b><small>{model.n.train} train · {model.n.test} held-out tickets</small></div>
          </div>
          <p className="t-micro">These tickets are generated from phrase templates, so they are much easier than the 16,337-ticket public dataset the repository&apos;s selected model was evaluated on (0.425 queue macro F1 there, against 0.163 for the same keyword rules). The scores show the pipeline works end to end, not how well routing would work on real tickets.</p>
        </>
      )}

      <div className="dm-io">
        <div className="field">
          <label className="label" htmlFor={`${id}-s`}>Ticket subject</label>
          <input id={`${id}-s`} className="input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} />
          <label className="label" htmlFor={`${id}-b`} style={{ marginTop: 10 }}>Ticket body</label>
          <textarea id={`${id}-b`} className="input" value={body} onChange={(e) => setBody(e.target.value)} maxLength={3000} rows={5} />
          <div className="dm-ex" role="group" aria-label="Example tickets">
            {EXAMPLES.map((e, i) => <button key={i} type="button" className="chip" onClick={() => { setSubject(e.subject); setBody(e.body); }}>Example {i + 1}</button>)}
          </div>
          <span className="t-micro">What the model sees, after personal data is scrubbed: <span className="mono">{text.slice(0, 160)}{text.length > 160 ? "…" : ""}</span></span>
        </div>

        <div className="dm-pred" aria-live="polite">
          {out ? (
            <>
              <div className="dm-label-row"><h4 className="t-h4" style={{ margin: 0 }}>Suggested queue</h4>
                <span className={`badge ${out.q.confidence >= threshold ? "" : "warn"}`}><span className={`dot ${out.q.confidence >= threshold ? "" : "amber"}`} />{out.q.confidence >= threshold ? "Auto-suggest" : "Send to a person"} at {threshold}</span>
              </div>
              <div className="bars">
                {out.q.probs.slice(0, 4).map((p) => (
                  <div key={p.label} className="bar-row"><span className="t-small">{p.label}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${p.p * 100}%`, background: p.label === out.q.label ? "var(--c-violet)" : "var(--c-blue)" }} /></div><span className="mono t-small">{pct(p.p)}</span></div>
                ))}
              </div>
              <div className="t-small" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}><b>Words behind it:</b>{out.q.evidence.length ? out.q.evidence.map((e) => <span key={e.term} className="tag" style={{ overflowWrap: "anywhere" }}>{e.term}</span>) : <span>none in the training vocabulary</span>}</div>
              <p className="t-small" style={{ margin: 0 }}><b>Priority:</b> {out.p.label} ({pct(out.p.confidence)}) · always reviewed, as in the repository</p>
              <p className="t-small" style={{ margin: 0 }}><b>Keyword rules would say:</b> {out.kw.label}{out.kw.matched.length ? ` (matched “${out.kw.matched.join("”, “")}”)` : " (no keyword matched; falls back to the most common class)"} · priority {out.kp.label}</p>
            </>
          ) : <p className="t-small">Type a ticket to see a suggestion.</p>}

          {model && atT && (
            <div className="dm-thr">
              <div className="dm-label-row">
                <h4 className="t-h4" style={{ margin: 0 }}>Review policy on held-out tickets</h4>
                <div className="tabs" role="radiogroup" aria-label="Target">
                  {(["priority", "queue"] as const).map((t) => <button key={t} type="button" role="radio" aria-checked={target === t} className="tab" onClick={() => setTarget(t)}>{t === "queue" ? "Queue" : "Priority"}</button>)}
                </div>
              </div>
              <label className="calc-row" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <span className="t-small">Review threshold</span>
                <input type="range" min={0} max={THRESHOLDS.length - 1} step={1} value={THRESHOLDS.indexOf(threshold)} onChange={(e) => setThreshold(THRESHOLDS[+e.target.value])} aria-label="Review threshold" aria-valuetext={String(threshold)} />
                <span className="mono t-small">{threshold.toFixed(2)}</span>
              </label>
              <p className="t-small" style={{ margin: 0 }}>For {target}, <b>{pct(atT.coverage)}</b> of held-out tickets clear this threshold and <b>{pct(atT.accuracy)}</b> of those are right. The other {pct(1 - atT.coverage)} go to a person.</p>
              <p className="t-micro" style={{ margin: 0 }}>{target === "queue" ? "Queue is near-perfect on these template-generated tickets, so the threshold barely matters here; on real tickets it does." : "Priority labels are deliberately noisy (about 10% disagree with the wording), so raising the threshold trades coverage for accuracy, as in the real project."} Naive Bayes probabilities are overconfident, so treat them as scores, not calibrated probabilities.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
