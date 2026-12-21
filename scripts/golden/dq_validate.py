import json, sys
import pandas as pd
from dqp.config import RuleSet
from dqp.engine import validate
import yaml
rs = RuleSet.model_validate(yaml.safe_load(open(sys.argv[2])))
df = pd.read_csv(sys.argv[1], dtype=str, keep_default_na=False)
r = validate(df, rs)
print(json.dumps({
  "score": r.score, "passed": r.passed, "clean_row_rate": r.clean_row_rate,
  "critical_failed": r.meta["critical_rule_failed"],
  "dimension_scores": r.dimension_scores,
  "rules": {row.rule_id: {"evaluated": int(row.evaluated), "failed": int(row.failed), "severity": row.severity} for row in r.rule_results.itertuples()},
  "issues": sorted([[int(i.source_row), i.rule_id] for i in r.issues.itertuples()]),
}, indent=1))
