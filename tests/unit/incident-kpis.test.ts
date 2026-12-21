import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { buildIncidents, computeKpis, parseTs, median } from "@/features/incident-dashboard/kpis";

// public/data/incident-events.json: all 2,269 events of 423 real incidents (UCI #498, CC BY 4.0).
const data = JSON.parse(readFileSync("public/data/incident-events.json", "utf8")) as { columns: string[]; rows: string[][] };
const events = data.rows.map((r) => Object.fromEntries(data.columns.map((c, i) => [c, r[i]])));
// Output of the repository's own reference logic (src/itsi/reference_kpis.py, run with pandas)
// on the same file. See tests/golden/README.md.
const golden = JSON.parse(readFileSync("tests/golden/itsi-reference-kpis.json", "utf8"));

describe("incident KPIs (port of itsi.reference_kpis)", () => {
  const { incidents, quarantined } = buildIncidents(events);
  const k = computeKpis(incidents);

  it("loads the expected sample", () => {
    expect(events).toHaveLength(2269);
    expect(quarantined).toBe(5); // incident_state "-100" fails the source contract
  });

  it("reconciles every headline KPI with the Python reference implementation", () => {
    expect(k.total).toBe(golden.total_incidents);
    expect(k.resolved).toBe(golden.resolved_incidents);
    expect(k.open).toBe(golden.open_incidents);
    expect(k.slaRate).toBeCloseTo(golden.sla_compliance_rate, 12);
    expect(k.mttrMean).toBeCloseTo(golden.mttr_hours_mean, 9);
    expect(k.mttrMedian).toBeCloseTo(golden.mttr_hours_median, 9);
    expect(k.firstResponseMedian).toBeCloseTo(golden.first_response_hours_median, 9);
    expect(Object.fromEntries(k.byMonth.map((m) => [m.k, m.n]))).toEqual(golden.opened_by_month);
  });

  it("reconciles SLA compliance by number of reassignments", () => {
    for (const b of k.byReassign.filter((x) => x.n)) expect(b.sla).toBeCloseTo(golden.sla_by_reassignment[b.k], 12);
  });

  it("filters change the result consistently", () => {
    const p3 = computeKpis(incidents.filter((i) => i.priority === "3 - Moderate"));
    const other = computeKpis(incidents.filter((i) => i.priority !== "3 - Moderate"));
    expect(p3.total + other.total).toBe(k.total);
  });
});

describe("helpers", () => {
  it("parses the source timestamp format and rejects placeholders", () => {
    expect(parseTs("29/2/2016 01:16")).toBe(Date.UTC(2016, 1, 29, 1, 16));
    expect(parseTs("?")).toBeNull();
    expect(parseTs("31/2/2016 01:16")).toBeNull();
  });
  it("computes medians", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(median([])).toBeNaN();
  });
});
