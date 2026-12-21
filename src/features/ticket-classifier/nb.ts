// A small, fully transparent text classifier for the in-browser demo:
// word unigrams + bigrams → multinomial Naive Bayes with Laplace smoothing, trained on a
// stratified split, evaluated on held-out tickets, with a confidence threshold that sends
// uncertain predictions to a person (the same review policy idea as the repository).
//
// This is NOT the repository's selected model (TF-IDF + logistic regression trained on
// CC BY-NC data that cannot be redistributed). It is trained here, live, on the repository's
// MIT-licensed synthetic tickets.

export function tokenize(text: string): string[] {
  const words = text.toLowerCase().replace(/<[a-z_]+>/g, " ").match(/[a-zà-ÿß0-9]+(?:'[a-z]+)?/g) ?? [];
  const toks = words.filter((w) => w.length > 1 && !STOP.has(w));
  const grams = [...toks];
  for (let i = 0; i + 1 < toks.length; i++) grams.push(`${toks[i]} ${toks[i + 1]}`);
  return grams;
}

const STOP = new Set(
  "the a an and or of to in on for is are was were be been it this that with as at by from we our you your i my me us they them he she his her its can could would should will please hi hello dear thanks thank regards there have has had do does did not no yes so if but".split(" "),
);

export type NBModel = {
  labels: string[];
  logPrior: Record<string, number>;
  logLik: Record<string, Map<string, number>>;
  logUnseen: Record<string, number>;
  vocab: Set<string>;
};

export function trainNB(texts: string[], labels: string[], alpha = 1): NBModel {
  const classes = [...new Set(labels)].sort();
  const counts: Record<string, Map<string, number>> = {};
  const totals: Record<string, number> = {};
  const docs: Record<string, number> = {};
  const vocab = new Set<string>();
  for (const c of classes) { counts[c] = new Map(); totals[c] = 0; docs[c] = 0; }
  texts.forEach((t, i) => {
    const c = labels[i];
    docs[c]++;
    for (const tok of tokenize(t)) {
      vocab.add(tok);
      counts[c].set(tok, (counts[c].get(tok) ?? 0) + 1);
      totals[c]++;
    }
  });
  const V = vocab.size;
  const logPrior: Record<string, number> = {}, logLik: Record<string, Map<string, number>> = {}, logUnseen: Record<string, number> = {};
  for (const c of classes) {
    logPrior[c] = Math.log(docs[c] / texts.length);
    const denom = totals[c] + alpha * V;
    logUnseen[c] = Math.log(alpha / denom);
    const m = new Map<string, number>();
    for (const [tok, k] of counts[c]) m.set(tok, Math.log((k + alpha) / denom));
    logLik[c] = m;
  }
  return { labels: classes, logPrior, logLik, logUnseen, vocab };
}

export type Prediction = { label: string; confidence: number; probs: { label: string; p: number }[]; evidence: { term: string; weight: number }[] };

export function predictNB(m: NBModel, text: string): Prediction {
  const toks = tokenize(text).filter((t) => m.vocab.has(t)); // unseen terms carry no information
  const scores = m.labels.map((c) => toks.reduce((s, t) => s + (m.logLik[c].get(t) ?? m.logUnseen[c]), m.logPrior[c]));
  const mx = Math.max(...scores);
  const exp = scores.map((s) => Math.exp(s - mx));
  const z = exp.reduce((a, b) => a + b, 0);
  const probs = m.labels.map((label, i) => ({ label, p: exp[i] / z })).sort((a, b) => b.p - a.p);
  const top = probs[0].label, runner = probs[1]?.label;
  // Evidence: terms that most favour the predicted class over the runner-up (log-likelihood ratio).
  const seen = new Set<string>();
  const evidence = toks
    .filter((t) => (seen.has(t) ? false : (seen.add(t), true)))
    .map((t) => ({ term: t, weight: (m.logLik[top].get(t) ?? m.logUnseen[top]) - (runner ? m.logLik[runner].get(t) ?? m.logUnseen[runner] : 0) }))
    .filter((e) => e.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6);
  return { label: top, confidence: probs[0].p, probs, evidence };
}

/** Deterministic PRNG (mulberry32) so the split, and therefore every metric, is reproducible. */
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stratified split: the same share of every class goes to the test set. Returns index lists. */
export function stratifiedSplit(labels: string[], testShare: number, seed = 42): { train: number[]; test: number[] } {
  const r = rng(seed);
  const by = new Map<string, number[]>();
  labels.forEach((l, i) => by.set(l, [...(by.get(l) ?? []), i]));
  const train: number[] = [], test: number[] = [];
  for (const idx of [...by.keys()].sort().map((k) => by.get(k)!)) {
    const shuffled = [...idx];
    for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    const k = Math.round(shuffled.length * testShare);
    test.push(...shuffled.slice(0, k)); train.push(...shuffled.slice(k));
  }
  return { train: train.sort((a, b) => a - b), test: test.sort((a, b) => a - b) };
}

export type Metrics = { accuracy: number; macroF1: number; perClass: { label: string; precision: number; recall: number; f1: number; support: number }[]; confusion: number[][]; labels: string[] };

export function evaluate(truth: string[], pred: string[], labels?: string[]): Metrics {
  const L = labels ?? [...new Set([...truth, ...pred])].sort();
  const ix = new Map(L.map((l, i) => [l, i]));
  const confusion = L.map(() => L.map(() => 0));
  truth.forEach((t, i) => { const a = ix.get(t), b = ix.get(pred[i]); if (a !== undefined && b !== undefined) confusion[a][b]++; });
  const perClass = L.map((label, i) => {
    const tp = confusion[i][i];
    const fp = confusion.reduce((s, row, r) => s + (r === i ? 0 : row[i]), 0);
    const fn = confusion[i].reduce((s, v, c) => s + (c === i ? 0 : v), 0);
    const precision = tp + fp ? tp / (tp + fp) : 0, recall = tp + fn ? tp / (tp + fn) : 0;
    return { label, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0, support: tp + fn };
  });
  const present = perClass.filter((c) => c.support > 0);
  return {
    accuracy: truth.filter((t, i) => t === pred[i]).length / (truth.length || 1),
    macroF1: present.reduce((s, c) => s + c.f1, 0) / (present.length || 1),
    perClass, confusion, labels: L,
  };
}

/** Coverage and accuracy of predictions at or above each confidence threshold. */
export function coverageCurve(truth: string[], preds: Prediction[], thresholds: number[]) {
  return thresholds.map((t) => {
    const kept = preds.map((p, i) => ({ p, i })).filter(({ p }) => p.confidence >= t);
    const correct = kept.filter(({ p, i }) => p.label === truth[i]).length;
    return { t, coverage: kept.length / (preds.length || 1), accuracy: kept.length ? correct / kept.length : NaN };
  });
}
