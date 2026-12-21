# Golden outputs from the Python projects

The browser demos re-implement parts of the Python projects in TypeScript. These files are the
output of the **original Python code** on the same inputs, and the unit tests require the
TypeScript ports to reproduce them exactly (to 9–12 decimal places).

| File | Produced by | Input |
| --- | --- | --- |
| `dq-customers-sample.json` | `dqp.engine.validate` from `automated-data-quality-platform@3a459e8` with `rulesets/customers.yaml` | `SAMPLE_CSV` in `src/features/dq-playground/samples.ts` |
| `itsi-reference-kpis.json` | The body of `itsi.reference_kpis.compute_reference_kpis` (`it-service-intelligence-platform@aa936f7`), plus SLA by reassignment bucket, run with pandas | `tests/fixtures/sample_incident_events.csv` from the same repository |

To regenerate (needs a clone of each project with its requirements installed):

```bash
python scripts/golden/dq_validate.py sample.csv <dq-repo>/rulesets/customers.yaml > tests/golden/dq-customers-sample.json
python scripts/golden/itsi_reference_kpis.py <itsi-repo>/tests/fixtures/sample_incident_events.csv > tests/golden/itsi-reference-kpis.json
```

`sample.csv` is the `SAMPLE_CSV` string from `samples.ts` written to a file.
