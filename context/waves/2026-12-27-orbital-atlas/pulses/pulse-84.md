# Pulse 84 — Public answers and their limits

[Sky history](../../../../guides/sky-history.md) covers seven prompts. The geomagnetic calculation counts complete reversal gaps. The solar comparison measures consecutive SILSO minima. The meteor example evaluates radii at both nodes of three parent orbits. The calendar example compares civil years with a mean lunar month. Four model checks cover the cutoff conventions, node geometry, solar intervals and the 400-year calendar rule.

The [first study](../../../../research/usability-2026-12-28/coverage-plan.md) has 74 implemented additions and 11 existing answers. Its 15 [open questions](../../../../guides/open-questions.md) have separately labeled limits. The original classification table remains intact. The [result table](../../../../research/usability-2026-12-28/public-cadence-results.csv) links each original public source to the corresponding built destination.

The guide directory is generated from the question headings. Searches accept accents, possessives and common phrases. Each subject has a local jump list. The comparison charts redraw at the available width, and the shortest-day example exposes subsecond modeled differences. The overlap page requests independent inputs together while preserving merge order.

## Checks

- `python scripts/check-question-coverage.py` matches all 100 source prompts and URLs to the original assessment and verifies the destinations and explanations.
- `python scripts/check-site.py --browser` checks 68 pages, local links and anchors, 26 data records and all 100 first search destinations under `/CADENCE/`. The layout review covered 390-pixel and desktop widths. The browser exercises reloads, negative results and incomplete or invalid inputs.
- Rust formatting passed, all 16 Rust tests and 79 JavaScript tests passed, and the offline build produced the WebAssembly model.
- Of 141 distinct external reference URLs in the eight answer guides, an automated reachability pass returned 109 successful responses and 32 access restrictions, certificate issues or transient failures. It returned no HTTP 404 or 410 responses. This limited check cannot guarantee ongoing availability of an external source.
