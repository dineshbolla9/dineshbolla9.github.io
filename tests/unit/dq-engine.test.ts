import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkRuleSet, ibanValid, parseDate, validate, type RuleSet } from "@/features/dq-playground/engine";
import { SAMPLE_CSV, SAMPLE_RULESET } from "@/features/dq-playground/samples";
import { parseCsvObjects } from "@/lib/csv";

// Output of the real Python engine (dqp.engine.validate, automated-data-quality-platform@3a459e8)
// on the same CSV with rulesets/customers.yaml. Regenerate with the command in tests/golden/README.md.
const golden = JSON.parse(readFileSync("tests/golden/dq-customers-sample.json", "utf8")) as {
  score: number; passed: boolean; clean_row_rate: number; critical_failed: boolean;
  dimension_scores: Record<string, number>;
  rules: Record<string, { evaluated: number; failed: number; severity: string }>;
  issues: [number, string][];
};
const NOW = Date.UTC(2026, 11, 20);

describe("data-quality engine (port of dqp.engine)", () => {
  const { header, records } = parseCsvObjects(SAMPLE_CSV);
  const r = validate(header, records, SAMPLE_RULESET, { now: NOW });

  it("reproduces the Python engine's score, gate and clean-row rate", () => {
    expect(r.score).toBeCloseTo(golden.score, 9);
    expect(r.passed).toBe(golden.passed);
    expect(r.criticalFailed).toBe(golden.critical_failed);
    expect(r.cleanRowRate).toBeCloseTo(golden.clean_row_rate, 12);
  });

  it("reproduces every rule result (evaluated, failed, severity)", () => {
    const mine = Object.fromEntries(r.results.map((x) => [x.rule_id, { evaluated: x.evaluated, failed: x.failed, severity: x.severity }]));
    expect(mine).toEqual(golden.rules);
  });

  it("traces the same issues to the same source rows", () => {
    expect(r.issues.map((i) => [i.row, i.rule_id]).sort()).toEqual([...golden.issues].sort());
  });

  it("reproduces the per-dimension scores", () => {
    for (const [d, v] of Object.entries(golden.dimension_scores)) expect(r.dimensions[d as keyof typeof r.dimensions]).toBeCloseTo(v, 9);
  });

  it("suggests a targeted fix for case/whitespace variants", () => {
    const i = r.issues.find((x) => x.row === 6 && x.rule_id === "segment.allowed_values");
    expect(i?.action).toBe("Standardise to 'Enterprise' (case/whitespace variant).");
  });

  it("passes a clean dataset", () => {
    const clean = validate(header, [records[0], records[1]], SAMPLE_RULESET, { now: NOW });
    expect(clean.issues).toHaveLength(0);
    expect(clean.score).toBe(100);
    expect(clean.passed).toBe(true);
  });

  it("reports a missing declared column as a critical schema violation", () => {
    const h = header.filter((c) => c !== "email");
    const res = validate(h, records.slice(0, 2), SAMPLE_RULESET, { now: NOW });
    expect(res.results.find((x) => x.rule_id === "email.present")?.failed).toBe(1);
    expect(res.passed).toBe(false);
  });

  it("checks integer ranges and composite keys", () => {
    const rs: RuleSet = { dataset: "orders", primary_key: ["order_id", "line"], columns: { order_id: { required: true }, line: { type: "integer" }, qty: { type: "integer", min: 1, max: 100 } } };
    const recs = [
      { order_id: "A", line: "1", qty: "5" },
      { order_id: "A", line: "1", qty: "0" },
      { order_id: "B", line: "x", qty: "500" },
    ];
    const res = validate(["order_id", "line", "qty"], recs, rs, { now: NOW });
    const byId = Object.fromEntries(res.results.map((x) => [x.rule_id, x.failed]));
    expect(byId["primary_key"]).toBe(1);
    expect(byId["line.type"]).toBe(1);
    expect(byId["qty.range"]).toBe(2);
  });
});

describe("ruleset checking", () => {
  it("accepts the sample ruleset", () => expect(checkRuleSet(SAMPLE_RULESET).ok).toBe(true));
  it("rejects typos like Pydantic extra=forbid", () => {
    const res = checkRuleSet({ dataset: "x", columns: { a: { requred: true } } });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors[0]).toContain('unknown key "requred"');
  });
  it("rejects unknown formats, severities and bad regexes", () => {
    const res = checkRuleSet({ dataset: "x", columns: { a: { format: "zip" }, b: { severity: "huge" }, c: { pattern: "(" } } });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors).toHaveLength(3);
  });
});

describe("helpers", () => {
  it("validates IBAN checksums (mod 97)", () => {
    expect(ibanValid("GB82WEST12345698765432")).toBe(true);
    expect(ibanValid("GB82WEST12345698765433")).toBe(false);
  });
  it("rejects impossible dates", () => {
    expect(parseDate("2024-02-29")).not.toBeNull();
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("13/01/2026")).toBeNull();
  });
});
