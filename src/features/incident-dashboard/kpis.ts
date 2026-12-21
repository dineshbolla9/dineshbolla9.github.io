// Port of src/itsi/reference_kpis.py (github.com/dineshbolla9/it-service-intelligence-platform):
// the independent implementation the repository uses to reconcile its dbt marts.
// The same business definitions apply:
//   * only events whose incident_state passes the source contract are used (others are quarantined)
//   * events are de-duplicated on (number, sys_mod_count, sys_updated_at), keeping the last
//   * an incident's attributes come from its latest event (by sys_updated_at, then sys_mod_count)
//   * resolved = Resolved or Closed; resolution time = (resolved_at, else closed_at) − opened_at
//   * SLA compliance = share of resolved incidents whose latest event has made_sla = true
//   * first response = first event not in state "New", minus opened_at
// Tests reconcile this file against the Python reference output on the same data.

export const INCIDENT_STATES = ["New", "Active", "Awaiting User Info", "Awaiting Vendor", "Awaiting Problem", "Awaiting Evidence", "Resolved", "Closed"];

export type RawEvent = Record<string, string>;
export type Incident = {
  number: string; state: string; resolved: boolean; madeSla: boolean; reassignments: number; reopens: number;
  priority: string; category: string; contactType: string; group: string;
  openedAt: number | null; resolvedAt: number | null; hours: number | null; firstResponseHours: number | null;
};

/** "%d/%m/%Y %H:%M" → epoch ms (UTC, the source has no time zone). "?" and unparseable → null. */
export function parseTs(v: string | undefined): number | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})$/.exec((v ?? "").trim());
  if (!m) return null;
  const [d, mo, y, h, mi] = m.slice(1).map(Number);
  const t = Date.UTC(y, mo - 1, d, h, mi);
  const dt = new Date(t);
  return dt.getUTCDate() === d && dt.getUTCMonth() === mo - 1 ? t : null;
}

export function buildIncidents(events: RawEvent[]): { incidents: Incident[]; quarantined: number; duplicates: number } {
  const valid = events.filter((e) => INCIDENT_STATES.includes(e.incident_state));
  const quarantined = events.length - valid.length;

  // de-duplicate, keep last occurrence
  const byKey = new Map<string, RawEvent>();
  for (const e of valid) {
    const k = `${e.number}|${Number(e.sys_mod_count)}|${parseTs(e.sys_updated_at)}`;
    byKey.delete(k);
    byKey.set(k, e);
  }
  const deduped = [...byKey.values()];
  const duplicates = valid.length - deduped.length;

  const groups = new Map<string, RawEvent[]>();
  for (const e of deduped) groups.set(e.number, [...(groups.get(e.number) ?? []), e]);

  const incidents: Incident[] = [];
  for (const [number, evs] of groups) {
    const sorted = [...evs].sort((a, b) => (parseTs(a.sys_updated_at) ?? Infinity) - (parseTs(b.sys_updated_at) ?? Infinity) || Number(a.sys_mod_count) - Number(b.sys_mod_count));
    const last = sorted[sorted.length - 1];
    const resolved = last.incident_state === "Resolved" || last.incident_state === "Closed";
    const openedAt = parseTs(last.opened_at);
    const resolvedAt = resolved ? parseTs(last.resolved_at) ?? parseTs(last.closed_at) : null;
    const responses = evs.filter((e) => e.incident_state !== "New").map((e) => parseTs(e.sys_updated_at)).filter((t): t is number => t !== null);
    const first = responses.length ? Math.min(...responses) : null;
    incidents.push({
      number, state: last.incident_state, resolved,
      madeSla: last.made_sla.toLowerCase() === "true",
      reassignments: Number(last.reassignment_count) || 0, reopens: Number(last.reopen_count) || 0,
      priority: last.priority, category: last.category, contactType: last.contact_type, group: last.assignment_group,
      openedAt, resolvedAt,
      hours: resolvedAt !== null && openedAt !== null ? (resolvedAt - openedAt) / 3.6e6 : null,
      firstResponseHours: first !== null && openedAt !== null ? (first - openedAt) / 3.6e6 : null,
    });
  }
  incidents.sort((a, b) => a.number.localeCompare(b.number));
  return { incidents, quarantined, duplicates };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null && Number.isFinite(x));

export type Kpis = {
  total: number; resolved: number; open: number; slaRate: number; mttrMean: number; mttrMedian: number;
  firstResponseMedian: number; reassignedRate: number; reopenRate: number;
  byReassign: { k: string; n: number; sla: number }[];
  byPriority: { k: string; n: number; sla: number; mttr: number }[];
  byMonth: { k: string; n: number }[];
};

export function computeKpis(inc: Incident[]): Kpis {
  const res = inc.filter((i) => i.resolved);
  const rate = (xs: Incident[]) => (xs.length ? xs.filter((i) => i.madeSla).length / xs.length : NaN);
  const buckets = ["0", "1", "2", "3", "4", "5+"];
  const bucket = (n: number) => (n >= 5 ? "5+" : String(n));
  const months = new Map<string, number>();
  for (const i of inc) if (i.openedAt !== null) { const d = new Date(i.openedAt); const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; months.set(k, (months.get(k) ?? 0) + 1); }
  const priorities = [...new Set(inc.map((i) => i.priority))].sort();
  return {
    total: inc.length, resolved: res.length, open: inc.length - res.length,
    slaRate: rate(res),
    mttrMean: mean(nums(res.map((i) => i.hours))), mttrMedian: median(nums(res.map((i) => i.hours))),
    firstResponseMedian: median(nums(inc.map((i) => i.firstResponseHours))),
    reassignedRate: inc.length ? inc.filter((i) => i.reassignments > 0).length / inc.length : NaN,
    reopenRate: inc.length ? inc.filter((i) => i.reopens > 0).length / inc.length : NaN,
    byReassign: buckets.map((k) => { const g = res.filter((i) => bucket(i.reassignments) === k); return { k, n: g.length, sla: rate(g) }; }),
    byPriority: priorities.map((k) => { const g = res.filter((i) => i.priority === k); return { k, n: g.length, sla: rate(g), mttr: median(nums(g.map((i) => i.hours))) }; }),
    byMonth: [...months.entries()].sort().map(([k, n]) => ({ k, n })),
  };
}
