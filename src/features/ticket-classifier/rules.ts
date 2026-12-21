// Port of src/ticketclf/rules.py: the hand-written keyword baseline the ML models are compared
// against. Highest keyword count wins; ties and no match fall back to the default class.

export const QUEUE_KEYWORDS: Record<string, string[]> = {
  "Technical Support": ["error", "bug", "crash", "not working", "issue", "software", "install", "configuration", "integration", "api"],
  "Product Support": ["product", "feature", "device", "model", "firmware", "compatib", "setup", "usage", "function"],
  "Customer Service": ["account", "complaint", "feedback", "service", "assist", "help", "inquiry", "order status", "delivery"],
  "IT Support": ["network", "vpn", "server", "laptop", "password", "login", "access", "email", "printer", "wifi", "security", "firewall"],
  "Billing and Payments": ["invoice", "billing", "payment", "charge", "refund", "subscription", "credit card", "price", "fee"],
  "Returns and Exchanges": ["return", "exchange", "replacement", "damaged", "defective", "wrong item", "rma"],
  "Service Outages and Maintenance": ["outage", "down", "downtime", "maintenance", "unavailable", "disruption", "interruption"],
  "Sales and Pre-Sales": ["quote", "pricing", "purchase", "demo", "trial", "licen", "sales", "buy", "plan"],
  "Human Resources": ["hr", "employee", "leave", "payroll", "recruit", "hiring", "onboarding", "benefit", "vacation", "training"],
  "General Inquiry": ["information", "question", "general", "details", "would like to know"],
};

export const PRIORITY_KEYWORDS: Record<string, string[]> = {
  high: ["urgent", "immediately", "asap", "critical", "outage", "down", "breach", "security", "data loss", "cannot access", "all users"],
  low: ["question", "information", "when convenient", "feedback", "suggestion", "would like to know", "inquire", "curious"],
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class KeywordClassifier {
  private patterns: [string, RegExp[]][];
  constructor(private keywords: Record<string, string[]>, private fallback: string) {
    this.patterns = Object.entries(keywords).map(([label, words]) => [label, words.map((w) => new RegExp(`\\b${esc(w)}`, "i"))]);
  }
  scores(text: string): Record<string, number> {
    return Object.fromEntries(this.patterns.map(([label, ps]) => [label, ps.filter((p) => p.test(text)).length]));
  }
  predict(text: string): { label: string; matched: string[] } {
    const s = this.scores(text);
    const top = Math.max(0, ...Object.values(s));
    const best = Object.keys(s).filter((k) => s[k] === top);
    const label = top === 0 || best.length > 1 ? this.fallback : best[0];
    const matched = label === this.fallback && (top === 0 || best.length > 1) ? [] : this.keywords[label].filter((w) => new RegExp(`\\b${esc(w)}`, "i").test(text));
    return { label, matched };
  }
}

/** The fallback is the most common class in the training labels, as in KeywordClassifier.fit. */
export function queueRules(trainLabels: string[]): KeywordClassifier {
  const counts = new Map<string, number>();
  for (const l of trainLabels) counts.set(l, (counts.get(l) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return new KeywordClassifier(QUEUE_KEYWORDS, sorted[0]?.[0] ?? "General Inquiry");
}
export const priorityRules = () => new KeywordClassifier(PRIORITY_KEYWORDS, "medium");
