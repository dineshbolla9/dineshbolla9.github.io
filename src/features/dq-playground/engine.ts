// TypeScript port of a subset of the validation engine in
// github.com/dineshbolla9/automated-data-quality-platform (src/dqp/engine.py, src/dqp/config.py).
//
// Kept identical to the Python engine:
//   * rule ids (`<column>.<check>`), categories, quality dimensions and default severities
//   * severity weights (critical 4, high 3, medium 2, low 1)
//   * score = 100 × Σ(weight × pass rate) / Σ weight, over every rule evaluated
//   * a dataset passes only if score ≥ pass_threshold AND no critical rule has a failure
//   * row references are spreadsheet rows (header = row 1, first data row = 2)
// Not ported: Pandera dtype coercion (replaced by explicit parsers below), foreign keys
// across datasets, conditional-required rules, row-count rules, profiling and remediation.

export type Severity = "critical" | "high" | "medium" | "low";
export const SEVERITY_WEIGHT: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1 };

export type ColumnType = "string" | "integer" | "float" | "date" | "boolean";
export type NamedFormat = "email" | "uk_postcode" | "phone" | "url" | "uuid" | "iban";

export type ColumnSpec = {
  type?: ColumnType;
  required?: boolean;
  unique?: boolean;
  allowed_values?: string[];
  case_sensitive?: boolean;
  format?: NamedFormat;
  pattern?: string;
  min_length?: number;
  max_length?: number;
  min?: number;
  max?: number;
  min_date?: string;
  max_date?: string;
  not_in_future?: boolean;
  severity?: Severity;
  description?: string;
};

export type CompareRule = {
  type: "compare"; id?: string; left: string; operator: "<" | "<=" | ">" | ">=" | "==" | "!="; right: string;
  right_is_value?: boolean; description?: string; severity?: Severity;
};
export type UniqueKeyRule = { type: "unique_key"; id?: string; columns: string[]; severity?: Severity; description?: string };
export type TableRule = CompareRule | UniqueKeyRule;

export type RuleSet = {
  dataset: string;
  description?: string;
  primary_key?: string[];
  pass_threshold?: number;
  allow_extra_columns?: boolean;
  null_values?: string[];
  columns: Record<string, ColumnSpec>;
  rules?: TableRule[];
};

export type Category =
  | "Missing values" | "Duplicate records" | "Invalid format" | "Schema violation"
  | "Business rule" | "Unexpected category" | "Out of range";
export type Dimension = "completeness" | "uniqueness" | "validity" | "consistency";
const DIMENSION: Record<Category, Dimension> = {
  "Missing values": "completeness",
  "Duplicate records": "uniqueness",
  "Invalid format": "validity",
  "Schema violation": "validity",
  "Unexpected category": "validity",
  "Out of range": "validity",
  "Business rule": "consistency",
};

export const FORMATS: Record<NamedFormat, RegExp> = {
  email: /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i,
  uk_postcode: /^(GIR ?0AA|[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2})$/,
  phone: /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/,
  url: /^https?:\/\/[^\s/$.?#].[^\s]*$/,
  uuid: /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
  iban: /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/,
};
const BOOL_TEXT = new Set(["true", "false", "yes", "no", "y", "n", "1", "0", "t", "f"]);
const DEFAULT_NULLS = ["", "null", "NULL", "None", "NaN", "nan", "N/A", "n/a"];

export type Issue = {
  row: number; column: string; value: string; rule_id: string; category: Category;
  dimension: Dimension; severity: Severity; message: string; action: string;
};
export type RuleResult = {
  rule_id: string; rule_type: string; category: Category; dimension: Dimension; severity: Severity;
  evaluated: number; failed: number; pass_rate: number; description: string;
};
export type ValidationResult = {
  dataset: string; rows: number; columns: number;
  issues: Issue[]; results: RuleResult[];
  score: number; dimensions: Partial<Record<Dimension, number>>;
  cleanRowRate: number; passed: boolean; criticalFailed: boolean; passThreshold: number;
};

/** ISO 13616 mod-97 checksum, as in _iban_valid. */
export function ibanValid(v: string): boolean {
  if (!FORMATS.iban.test(v)) return false;
  const moved = v.slice(4) + v.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const d = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
    for (const digit of d) rem = (rem * 10 + Number(digit)) % 97;
  }
  return rem === 1;
}

/** Parse ISO dates (YYYY-MM-DD, optional time). Returns epoch ms, or null if not a real date. */
export function parseDate(v: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(v.trim());
  if (!m) return null;
  const [y, mo, d, h = "0", mi = "0", s = "0"] = m.slice(1);
  const t = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== +y || dt.getUTCMonth() !== +mo - 1 || dt.getUTCDate() !== +d) return null; // 2026-02-30
  return t;
}

function parseTyped(type: ColumnType, raw: string): number | boolean | string | null {
  const v = raw.trim();
  switch (type) {
    case "integer": return /^[+-]?\d+$/.test(v) ? Number(v) : null;
    case "float": { if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(v)) return null; return Number(v); }
    case "date": return parseDate(v);
    case "boolean": return BOOL_TEXT.has(v.toLowerCase()) ? ["true", "yes", "y", "1", "t"].includes(v.toLowerCase()) : null;
    default: return v;
  }
}

const KNOWN_COL_KEYS = new Set<keyof ColumnSpec>([
  "type", "required", "unique", "allowed_values", "case_sensitive", "format", "pattern", "min_length", "max_length",
  "min", "max", "min_date", "max_date", "not_in_future", "severity", "description",
]);
const KNOWN_SET_KEYS = new Set(["dataset", "description", "primary_key", "pass_threshold", "allow_extra_columns", "null_values", "columns", "rules"]);
const SEVERITIES = new Set(["critical", "high", "medium", "low"]);

/**
 * Validate a ruleset object, rejecting unknown keys the way the Pydantic models
 * (extra="forbid") do, so a typo such as "requred" fails loudly instead of being ignored.
 */
export function checkRuleSet(x: unknown): { ok: true; ruleset: RuleSet } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!x || typeof x !== "object" || Array.isArray(x)) return { ok: false, errors: ["ruleset must be an object"] };
  const o = x as Record<string, unknown>;
  for (const k of Object.keys(o)) if (!KNOWN_SET_KEYS.has(k)) errors.push(`unknown ruleset key "${k}"`);
  if (typeof o.dataset !== "string" || !o.dataset) errors.push(`"dataset" must be a non-empty string`);
  if (!o.columns || typeof o.columns !== "object" || Array.isArray(o.columns)) errors.push(`"columns" must be an object`);
  else {
    for (const [name, spec] of Object.entries(o.columns as Record<string, unknown>)) {
      if (!spec || typeof spec !== "object") { errors.push(`columns.${name} must be an object`); continue; }
      const s = spec as Record<string, unknown>;
      for (const k of Object.keys(s)) if (!KNOWN_COL_KEYS.has(k as keyof ColumnSpec)) errors.push(`columns.${name}: unknown key "${k}"`);
      if (s.type !== undefined && !["string", "integer", "float", "date", "boolean"].includes(String(s.type))) errors.push(`columns.${name}.type "${String(s.type)}" is not supported`);
      if (s.format !== undefined && !(String(s.format) in FORMATS)) errors.push(`columns.${name}.format "${String(s.format)}" is not a known format`);
      if (s.severity !== undefined && !SEVERITIES.has(String(s.severity))) errors.push(`columns.${name}.severity must be critical, high, medium or low`);
      if (s.pattern !== undefined) { try { new RegExp(String(s.pattern)); } catch { errors.push(`columns.${name}.pattern is not a valid regular expression`); } }
      if (s.allowed_values !== undefined && !Array.isArray(s.allowed_values)) errors.push(`columns.${name}.allowed_values must be a list`);
    }
  }
  if (o.rules !== undefined) {
    if (!Array.isArray(o.rules)) errors.push(`"rules" must be a list`);
    else o.rules.forEach((r, i) => {
      const rr = r as Record<string, unknown>;
      if (rr?.type === "compare") {
        if (typeof rr.left !== "string" || typeof rr.right !== "string") errors.push(`rules[${i}]: compare needs "left" and "right"`);
        if (!["<", "<=", ">", ">=", "==", "!="].includes(String(rr.operator))) errors.push(`rules[${i}]: unknown operator "${String(rr.operator)}"`);
      } else if (rr?.type === "unique_key") {
        if (!Array.isArray(rr.columns) || !rr.columns.length) errors.push(`rules[${i}]: unique_key needs "columns"`);
      } else errors.push(`rules[${i}]: type must be "compare" or "unique_key"`);
    });
  }
  return errors.length ? { ok: false, errors } : { ok: true, ruleset: o as unknown as RuleSet };
}

export function validate(
  header: string[],
  records: Record<string, string>[],
  rs: RuleSet,
  opts: { now?: number } = {},
): ValidationResult {
  const now = opts.now ?? Date.now();
  const OFFSET = 2;
  const nulls = new Set(rs.null_values ?? DEFAULT_NULLS);
  const pk = rs.primary_key ?? [];
  const threshold = rs.pass_threshold ?? 95;
  const n = records.length;
  const present = (r: Record<string, string>, c: string) => !nulls.has((r[c] ?? "").trim());
  const issues: Issue[] = [];
  const results: RuleResult[] = [];

  const add = (
    a: { rule_id: string; rule_type: string; category: Category; severity: Severity; evaluated: number; description: string },
    failing: { i: number; column: string; value: string; message: string; action: string }[],
  ) => {
    const failed = new Set(failing.map((f) => f.i)).size;
    results.push({ ...a, dimension: DIMENSION[a.category], failed, pass_rate: a.evaluated === 0 ? 1 : 1 - failed / a.evaluated });
    for (const f of failing) {
      issues.push({ row: f.i + OFFSET, column: f.column, value: f.value, rule_id: a.rule_id, category: a.category, dimension: DIMENSION[a.category], severity: a.severity, message: f.message, action: f.action });
    }
  };

  // schema: declared columns present
  for (const name of Object.keys(rs.columns)) {
    if (!header.includes(name)) {
      results.push({ rule_id: `${name}.present`, rule_type: "column_present", category: "Schema violation", dimension: "validity", severity: "critical", evaluated: 1, failed: 1, pass_rate: 0, description: `column '${name}' missing from dataset` });
      issues.push({ row: 1, column: name, value: "", rule_id: `${name}.present`, category: "Schema violation", dimension: "validity", severity: "critical", message: "declared column is missing from the dataset", action: "Fix the extract or update the ruleset if the column was renamed." });
    }
  }
  if (rs.allow_extra_columns === false) {
    for (const extra of header.filter((h) => !(h in rs.columns))) {
      results.push({ rule_id: `${extra}.unexpected`, rule_type: "unexpected_column", category: "Schema violation", dimension: "validity", severity: "low", evaluated: 1, failed: 1, pass_rate: 0, description: `unexpected column '${extra}'` });
    }
  }

  // type checks → parsed values for range and compare checks
  const parsed: Record<string, (number | boolean | string | null)[]> = {};
  for (const [name, spec] of Object.entries(rs.columns)) {
    if (!header.includes(name) || !spec.type || spec.type === "string") continue;
    const vals: (number | boolean | string | null)[] = [];
    const failing: Parameters<typeof add>[1] = [];
    let evaluated = 0;
    records.forEach((r, i) => {
      if (!present(r, name)) { vals.push(null); return; }
      evaluated++;
      const v = parseTyped(spec.type!, r[name]);
      if (v === null) failing.push({ i, column: name, value: r[name], message: `value cannot be read as ${spec.type}`, action: `Correct the value at source or fix the extract so '${name}' is delivered as ${spec.type}.` });
      vals.push(v);
    });
    parsed[name] = vals;
    add({ rule_id: `${name}.type`, rule_type: "type", category: "Schema violation", severity: spec.severity ?? "high", evaluated, description: `'${name}' conforms to type ${spec.type}` }, failing);
  }

  // column checks
  for (const [name, spec] of Object.entries(rs.columns)) {
    if (!header.includes(name)) continue;
    const inPk = pk.includes(name);
    const has = records.map((r) => present(r, name));
    const raw = records.map((r) => r[name] ?? "");
    const stripped = raw.map((v) => v.trim());
    const evaluatedPresent = has.filter(Boolean).length;

    if (spec.required || inPk) {
      add(
        { rule_id: `${name}.required`, rule_type: "required", category: "Missing values", severity: spec.severity ?? (inPk ? "critical" : "high"), evaluated: n, description: `'${name}' is populated` },
        has.flatMap((h, i) => (h ? [] : [{ i, column: name, value: raw[i], message: "required value is missing", action: `Populate '${name}' at source; if genuinely unknown, agree a default with the data owner.` }])),
      );
    }

    if (spec.unique || (inPk && pk.length === 1)) {
      const first = new Map<string, number>();
      const failing: Parameters<typeof add>[1] = [];
      stripped.forEach((v, i) => {
        if (!has[i]) return;
        const f = first.get(v);
        if (f === undefined) first.set(v, i);
        else failing.push({ i, column: name, value: raw[i], message: `duplicate value; first occurrence at row ${f + OFFSET}`, action: "Investigate the duplicate key: merge or remove the duplicate record, or re-key it." });
      });
      add({ rule_id: `${name}.unique`, rule_type: "unique", category: "Duplicate records", severity: spec.severity ?? (inPk ? "critical" : "high"), evaluated: evaluatedPresent, description: `'${name}' is unique` }, failing);
    }

    if (spec.allowed_values) {
      const allowed = spec.allowed_values.map(String);
      const canonical = new Map(allowed.map((a) => [a.toLowerCase(), a]));
      const generic = `Map to one of the allowed values [${allowed.slice(0, 8).join(", ")}${allowed.length > 8 ? ", ..." : ""}] or extend the reference list.`;
      const failing: Parameters<typeof add>[1] = [];
      raw.forEach((v, i) => {
        if (!has[i]) return;
        // case_sensitive defaults to true (config.py), so "enterprise " fails but gets a targeted suggestion.
        const ok = spec.case_sensitive !== false ? allowed.includes(v) : canonical.has(stripped[i].toLowerCase());
        const near = canonical.get(stripped[i].toLowerCase());
        if (!ok) failing.push({ i, column: name, value: v, message: "unexpected category value", action: near ? `Standardise to '${near}' (case/whitespace variant).` : generic });
      });
      add({ rule_id: `${name}.allowed_values`, rule_type: "allowed_values", category: "Unexpected category", severity: spec.severity ?? "medium", evaluated: evaluatedPresent, description: `'${name}' in allowed set (${allowed.length} values)` }, failing);
    }

    if (spec.format || spec.pattern) {
      const label = spec.format ?? `pattern ${spec.pattern}`;
      const failing: Parameters<typeof add>[1] = [];
      stripped.forEach((v, i) => {
        if (!has[i]) return;
        let ok: boolean;
        if (spec.format === "iban") ok = ibanValid(v.replace(/ /g, "").toUpperCase());
        else if (spec.format) ok = FORMATS[spec.format].test(spec.format === "uk_postcode" ? v.toUpperCase() : v);
        else ok = new RegExp(`^(?:${spec.pattern})$`).test(v);
        if (!ok) failing.push({ i, column: name, value: raw[i], message: `does not match expected format: ${label}`, action: `Correct the ${label} value at source; add input validation on the capturing system.` });
      });
      add({ rule_id: `${name}.format`, rule_type: "format", category: "Invalid format", severity: spec.severity ?? "medium", evaluated: evaluatedPresent, description: `'${name}' matches ${label}` }, failing);
    }

    if (spec.min_length !== undefined || spec.max_length !== undefined) {
      const lo = spec.min_length ?? 0, hi = spec.max_length ?? 1e9;
      add(
        { rule_id: `${name}.length`, rule_type: "length", category: "Invalid format", severity: spec.severity ?? "low", evaluated: evaluatedPresent, description: `'${name}' length within bounds` },
        stripped.flatMap((v, i) => (has[i] && (v.length < lo || v.length > hi) ? [{ i, column: name, value: raw[i], message: `length outside [${spec.min_length ?? "None"}, ${spec.max_length ?? "None"}]`, action: "Check for truncation or padding in the extract." }] : [])),
      );
    }

    const p = parsed[name];
    if (p && (spec.type === "integer" || spec.type === "float") && (spec.min !== undefined || spec.max !== undefined)) {
      const nums = p.map((v) => (typeof v === "number" ? v : null));
      add(
        { rule_id: `${name}.range`, rule_type: "range", category: "Out of range", severity: spec.severity ?? "medium", evaluated: nums.filter((v) => v !== null).length, description: `'${name}' within [${spec.min ?? "None"}, ${spec.max ?? "None"}]` },
        nums.flatMap((v, i) => (v !== null && ((spec.min !== undefined && v < spec.min) || (spec.max !== undefined && v > spec.max)) ? [{ i, column: name, value: raw[i], message: `outside allowed range [${spec.min ?? "None"}, ${spec.max ?? "None"}]`, action: "Verify the value with the source system; correct sign/unit errors." }] : [])),
      );
    }
    if (p && spec.type === "date" && (spec.min_date || spec.max_date || spec.not_in_future)) {
      const lo = spec.min_date ? parseDate(spec.min_date) : null, hi = spec.max_date ? parseDate(spec.max_date) : null;
      const ts = p.map((v) => (typeof v === "number" ? v : null));
      add(
        { rule_id: `${name}.date_range`, rule_type: "date_range", category: "Out of range", severity: spec.severity ?? "high", evaluated: ts.filter((v) => v !== null).length, description: `'${name}' within date window` },
        ts.flatMap((v, i) => (v !== null && ((lo !== null && v < lo) || (hi !== null && v > hi) || (spec.not_in_future && v > now)) ? [{ i, column: name, value: raw[i], message: "date outside allowed window" + (spec.not_in_future ? " (future date)" : ""), action: "Check for keying errors (day/month swap, wrong year) and correct at source." }] : [])),
      );
    }
  }

  // table rules
  const rules: TableRule[] = [...(rs.rules ?? [])];
  if (pk.length > 1) rules.unshift({ type: "unique_key", id: "primary_key", columns: pk, severity: "critical" });
  rules.forEach((rule, k) => {
    const rid = rule.id ?? `rule_${k + 1}_${rule.type}`;
    if (rule.type === "unique_key") {
      if (rule.columns.some((c) => !header.includes(c))) return;
      const seen = new Set<string>();
      let evaluated = 0;
      const failing: Parameters<typeof add>[1] = [];
      records.forEach((r, i) => {
        if (!rule.columns.every((c) => present(r, c))) return;
        evaluated++;
        const key = rule.columns.map((c) => r[c].trim()).join(" | ");
        if (seen.has(key)) failing.push({ i, column: rule.columns.join(" + "), value: key, message: "duplicate business key", action: "Resolve the duplicate business key: keep the authoritative record and retire the others." });
        seen.add(key);
      });
      add({ rule_id: rid, rule_type: "unique_key", category: "Duplicate records", severity: rule.severity ?? "critical", evaluated, description: `unique combination of [${rule.columns.join(", ")}]` }, failing);
      return;
    }
    const cols = [rule.left, ...(rule.right_is_value ? [] : [rule.right])];
    if (cols.some((c) => !header.includes(c))) return;
    const val = (c: string, i: number): number | string | null => {
      const pv = parsed[c]?.[i];
      if (pv !== undefined) return typeof pv === "boolean" ? Number(pv) : pv;
      const s = (records[i][c] ?? "").trim();
      return s === "" ? null : s;
    };
    const leftType = rs.columns[rule.left]?.type;
    const literal = (): number | string => (leftType === "date" ? parseDate(rule.right) ?? rule.right : leftType === "integer" || leftType === "float" ? Number(rule.right) : rule.right);
    const op = { "<": (a: never, b: never) => a < b, "<=": (a: never, b: never) => a <= b, ">": (a: never, b: never) => a > b, ">=": (a: never, b: never) => a >= b, "==": (a: never, b: never) => a === b, "!=": (a: never, b: never) => a !== b }[rule.operator];
    let evaluated = 0;
    const failing: Parameters<typeof add>[1] = [];
    records.forEach((r, i) => {
      const a = val(rule.left, i), b = rule.right_is_value ? literal() : val(rule.right, i);
      if (a === null || b === null) return;
      evaluated++;
      if (!op(a as never, b as never)) failing.push({ i, column: rule.left, value: `${r[rule.left]}${rule.right_is_value ? "" : ` vs ${r[rule.right]}`}`, message: `business rule failed: ${rule.description ?? `${rule.left} ${rule.operator} ${rule.right}`}`, action: "Check both values with the data owner; one of them is wrong at source." });
    });
    add({ rule_id: rid, rule_type: "compare", category: "Business rule", severity: rule.severity ?? "high", evaluated, description: rule.description ?? `${rule.left} ${rule.operator} ${rule.right}` }, failing);
  });

  // whole-row duplicates (always checked)
  const seenRows = new Map<string, number>();
  const dupFailing: Parameters<typeof add>[1] = [];
  records.forEach((r, i) => {
    const key = JSON.stringify(header.map((h) => r[h]));
    if (seenRows.has(key)) dupFailing.push({ i, column: "*", value: "", message: "exact duplicate of an earlier row", action: "Remove the duplicate row (safe automatic fix)." });
    else seenRows.set(key, i);
  });
  add({ rule_id: "dataset.duplicate_rows", rule_type: "duplicate_row", category: "Duplicate records", severity: "medium", evaluated: n, description: "no exact duplicate rows" }, dupFailing);

  issues.sort((a, b) => a.row - b.row || a.column.localeCompare(b.column) || a.rule_id.localeCompare(b.rule_id));
  const wsum = (rs_: RuleResult[]) => rs_.reduce((s, r) => s + SEVERITY_WEIGHT[r.severity], 0);
  const wpass = (rs_: RuleResult[]) => rs_.reduce((s, r) => s + SEVERITY_WEIGHT[r.severity] * r.pass_rate, 0);
  const score = results.length ? (100 * wpass(results)) / wsum(results) : 100;
  const dimensions: Partial<Record<Dimension, number>> = {};
  for (const d of new Set(results.map((r) => r.dimension))) {
    const g = results.filter((r) => r.dimension === d);
    dimensions[d] = (100 * wpass(g)) / wsum(g);
  }
  const rowsWithIssues = new Set(issues.filter((x) => x.row >= OFFSET).map((x) => x.row)).size;
  const criticalFailed = results.some((r) => r.severity === "critical" && r.failed > 0);
  return {
    dataset: rs.dataset, rows: n, columns: header.length, issues, results, score, dimensions,
    cleanRowRate: n ? 1 - rowsWithIssues / n : 1,
    passed: score >= threshold && !criticalFailed, criticalFailed, passThreshold: threshold,
  };
}
