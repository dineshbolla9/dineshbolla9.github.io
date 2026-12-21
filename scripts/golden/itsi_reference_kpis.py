import json, sys
import pandas as pd
INCIDENT_STATES = ["New","Active","Awaiting User Info","Awaiting Vendor","Awaiting Problem","Awaiting Evidence","Resolved","Closed"]
TIMESTAMP_FORMAT = "%d/%m/%Y %H:%M"
# verbatim logic of src/itsi/reference_kpis.py compute_reference_kpis
df = pd.read_csv(sys.argv[1], dtype=str, keep_default_na=False)
df = df[df["incident_state"].isin(INCIDENT_STATES)].copy()
for col in ["opened_at", "sys_updated_at", "resolved_at", "closed_at"]:
    df[col] = pd.to_datetime(df[col].replace("?", None), format=TIMESTAMP_FORMAT, errors="coerce")
df["sys_mod_count"] = df["sys_mod_count"].astype(int)
df = df.drop_duplicates(subset=["number", "sys_mod_count", "sys_updated_at"], keep="last")
latest = df.sort_values(["number", "sys_updated_at", "sys_mod_count"]).groupby("number").tail(1)
resolved = latest["incident_state"].isin(["Resolved", "Closed"])
resolved_at = latest["resolved_at"].fillna(latest["closed_at"]).where(resolved)
hours = (resolved_at - latest["opened_at"]).dt.total_seconds() / 3600
first_response = df[df["incident_state"] != "New"].groupby("number")["sys_updated_at"].min()
fr_hours = (first_response - latest.set_index("number")["opened_at"]).dt.total_seconds() / 3600
made_sla = latest["made_sla"].str.lower() == "true"
monthly = latest["opened_at"].dt.to_period("M").value_counts().sort_index()
ra = latest["reassignment_count"].astype(int).clip(upper=5)
out = {
    "total_incidents": len(latest),
    "resolved_incidents": int(resolved.sum()),
    "open_incidents": int((~resolved).sum()),
    "sla_compliance_rate": float(made_sla[resolved].mean()),
    "mttr_hours_mean": float(hours.mean()),
    "mttr_hours_median": float(hours.median()),
    "first_response_hours_median": float(fr_hours.median()),
    "opened_by_month": {str(k): int(v) for k, v in monthly.items()},
    "sla_by_reassignment": {("5+" if k == 5 else str(k)): float(made_sla[resolved & (ra == k)].mean()) for k in range(6) if (resolved & (ra == k)).any()},
}
print(json.dumps(out, indent=2))
