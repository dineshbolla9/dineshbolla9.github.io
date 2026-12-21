import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { cleanText, ticketText } from "@/features/ticket-classifier/text";
import { queueRules, priorityRules } from "@/features/ticket-classifier/rules";
import { coverageCurve, evaluate, predictNB, stratifiedSplit, tokenize, trainNB } from "@/features/ticket-classifier/nb";

const data = JSON.parse(readFileSync("public/data/tickets.json", "utf8")) as { columns: string[]; rows: string[][] };
const tickets = data.rows.map(([subject, body, queue, priority, language]) => ({ subject, body, queue, priority, language })).filter((t) => t.language === "en");

describe("text cleaning (port of ticketclf.text)", () => {
  it("scrubs contact details with typed tokens", () => {
    expect(cleanText("Mail jo@example.com or call +44 20 7946 0958, see https://x.io/a")).toBe("Mail <EMAIL> or call <PHONE>, see <URL>");
    // Matches Python's clean_text exactly, including the upstream regex swallowing the trailing space.
    expect(cleanText("card 4111 1111 1111 1111 please")).toBe("card <CARD>please");
    expect(cleanText("server 10.0.0.12 down<br/>now")).toBe("server <IP> down now");
  });
  it("joins subject and body", () => {
    expect(ticketText("VPN", "  not   working ")).toBe("VPN. not working");
    expect(ticketText("", "body")).toBe("body");
  });
});

describe("keyword baseline (port of ticketclf.rules)", () => {
  const q = queueRules(tickets.map((t) => t.queue));
  it("picks the class with most keyword hits", () => {
    expect(q.predict("Refund for a double charge on my invoice").label).toBe("Billing and Payments");
  });
  it("falls back on no match or a tie", () => {
    expect(q.predict("zzz").matched).toEqual([]);
    expect(priorityRules().predict("nothing special").label).toBe("medium");
    expect(priorityRules().predict("URGENT: outage for all users").label).toBe("high");
  });
});

describe("Naive Bayes demo model", () => {
  const texts = tickets.map((t) => ticketText(t.subject, t.body));
  const labels = tickets.map((t) => t.queue);
  const { train, test } = stratifiedSplit(labels, 0.25, 42);

  it("splits deterministically and stratified", () => {
    expect(train.length + test.length).toBe(tickets.length);
    expect(new Set([...train, ...test]).size).toBe(tickets.length);
    expect(stratifiedSplit(labels, 0.25, 42)).toEqual({ train, test });
    const perClass = new Map<string, number>();
    for (const i of test) perClass.set(labels[i], (perClass.get(labels[i]) ?? 0) + 1);
    expect(Math.max(...perClass.values()) - Math.min(...perClass.values())).toBeLessThanOrEqual(1);
  });

  it("beats the keyword baseline on held-out tickets", () => {
    const m = trainNB(train.map((i) => texts[i]), train.map((i) => labels[i]));
    const preds = test.map((i) => predictNB(m, texts[i]));
    const nb = evaluate(test.map((i) => labels[i]), preds.map((p) => p.label));
    const rules = queueRules(train.map((i) => labels[i]));
    const kw = evaluate(test.map((i) => labels[i]), test.map((i) => rules.predict(texts[i]).label));
    expect(nb.macroF1).toBeGreaterThan(kw.macroF1);
    expect(nb.accuracy).toBeGreaterThan(0.5);
    const curve = coverageCurve(test.map((i) => labels[i]), preds, [0, 0.9]);
    expect(curve[0].coverage).toBe(1);
    expect(curve[1].coverage).toBeLessThanOrEqual(1);
  });

  it("produces calibrated-looking probabilities and positive evidence", () => {
    const m = trainNB(texts, labels);
    const p = predictNB(m, "I was charged twice for my subscription and need a refund on the invoice");
    expect(p.label).toBe("Billing and Payments");
    expect(p.probs.reduce((s, x) => s + x.p, 0)).toBeCloseTo(1, 9);
    expect(p.evidence.length).toBeGreaterThan(0);
    expect(p.evidence.every((e) => e.weight > 0)).toBe(true);
  });

  it("tokenises into unigrams and bigrams without stop words or PII tokens", () => {
    expect(tokenize("The VPN is down <EMAIL>")).toEqual(["vpn", "down", "vpn down"]);
  });

  it("computes metrics correctly on a toy example", () => {
    const m = evaluate(["a", "a", "b", "b"], ["a", "b", "b", "b"]);
    expect(m.accuracy).toBe(0.75);
    expect(m.perClass.find((c) => c.label === "a")).toMatchObject({ precision: 1, recall: 0.5 });
    expect(m.macroF1).toBeCloseTo((2 / 3 + 0.8) / 2, 12);
  });
});
