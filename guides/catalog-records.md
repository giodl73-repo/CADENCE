# Cataloging a cadence

Start by naming what repeats or drifts. A cadence can be a return, a band of periods, a beating envelope, a secular change, or an event sequence whose recurrence is still under test.

| Field | What to capture |
|---|---|
| Identity | Preferred name, aliases, body or system, related entries, and the quantity that changes |
| Definition | Observable, units, reference frame, time standard, epoch, sign convention, and the phase origin or event criterion |
| Timing | Typical scale, observed or modeled range, variability, drift, and the dates or frequency bands actually covered |
| Evidence | Direct measurements, inferred quantities, numerical solutions, schematic illustrations, and proposed explanations, with the label appropriate to each claim |
| Sources | Primary publication or archive, dataset or model version, exact table or file, persistent link, reuse terms, and checksum for imported inputs when available |
| Reproduction | Input selection, exclusions, conversions, interpolation or spectral method, code, and a command or browser workflow that reproduces the result |
| Limits | Measurement and dating uncertainty, selection effects, competing models, failed replications, and what new data could resolve the question |
| Comparison | Which events or series were compared, lag or alignment tolerance, the control or null model, and what remains exploratory |

Keep the source's units and time convention alongside any converted values. Store distinct observables under their own entries even when they share a period. For example, the Moon's nodal regression and Earth's leading forced nutation term share a timescale and describe motions in different frames.

Record a proposed recurrence when its claim and source are traceable. Preserve any contrary observations and specify what would count as a successful test. A guide can document a cadence while the data import, replication, or animation is still pending.

## Adding a packaged source

1. Give every file in `web/data` one record in `scripts/datasets.json`. Include a friendly title, topic, evidence type, coverage, clock, guide and explorer. Supply a refresh script, a publisher download or a curation note for a hand-checked table. Describe exactly how the inputs changed.
2. Add or reuse provider entries in `scripts/source-notices.json`. Record the credit, version, basis for reuse and links to the source and terms. Keep a provider under review while the scope is unclear. See the [review guide](source-review.md#reuse-review).
3. For a [calendar event archive](source-review.md#calendar-series), use the exact-date or date-range TSV format in [Find overlaps](../overlap.html#event-file). Give each series an unambiguous event name. Use `groups` for a file with multiple sources or where a series needs a different clock, topic or evidence type. Each event in a mixed archive must map to a specific provider.
4. For [geological ages](deep-time.md), mark the file with `ages` and identify the provider, evidence, clock and bounds for each series. Use younger then older ages in Ma, including the original source on every record. Keep an alternate chronology linked to the same source rows. Distinguish a sample bracket from a reported dating uncertainty. Rebuild the [orbital features](deep-time.md#orbital-features), [age conversion](deep-time.md#changing-the-chronology) and [cave features](deep-time.md#cave-records) when their parent inputs change.
5. Run `python scripts/build.py` and `python scripts/check_sources.py`. The build derives coverage, counts and the occupied years. Check the generated links, confirm changed totals against the inputs and update the guide and test expectations together.
