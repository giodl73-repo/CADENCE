# Pulse 106 — Measure how quickly new public questions turn up

[Questions 201–300](../../../../research/usability-2026-12-28/100-public-requests-201-300.md) add one paraphrased question from each of 100 public discussions. Each has a source, related guide, proposed check and original route. The [search report](../../../../research/usability-2026-12-28/question-yield.md) distinguishes the 90 ranked selections from ten intentionally selected community posts. The [evidence record](../../../../signals/discover/websearch/cadence-third-sample-websearch-2026-12-29.md) gives example searches and the ten supplementary sources.

## Where the search slowed

- The [screening log](../../../../research/usability-2026-12-28/public-cadence-screening-201-300.csv) stores all 361 ranked results from ten pairs of queries. We checked 358 distinct Stack Exchange posts by ID. Hit 162 supplied the 90th eligible question. Twenty of the next 50 appeared promising, so the extended review covered every remaining hit. The 103 provisional leads have no question IDs or implementation status.
- The lowest complete block of 20 still had seven candidates. Comparing the same ranks per pair gives 71 candidates for familiar terms and 98 for related terms out of 161 hits each.
- **29 of 32 areas** first appeared in the first half of the ranked selection. Splitting work by route as well gives 39 of 54 combinations by halfway. The first half suggested 30 guides or tools, the second half 35. New work can still be useful even when the subject repeats. The community selection added two more areas and six more guide or tool proposals.
- For all 100, the starting assessment is 45 guides, 26 tools, 25 research questions and four existing paths. These are judgments about selected requests. Previously completed work remains at 168 answers and 32 research notes for the first 200.

## Reproduction and checks

- [Intake calculations](../../../../scripts/request_intake.py) replay the rank order, duplicate decisions, selection cutoff, comparable search depths and first appearances. [Question checks](../../../../scripts/check-public-requests.py) reconcile all 300 post identities and normalized questions. Fourteen temporary changes to sample records failed validation as expected.
- The [request browser](../../../../scripts/request-browser.html) filters all 300 questions and keeps earlier shortcuts. The [screening view](../../../../scripts/request-screening.html) links 34 areas to matching cards and filters 361 hits by decision, query, words and number. A new question links to a starting point in the atlas. It has no implied answer or finished tool.
- Repeated all 600 searches by number and by wording, examined four standard widths and checked 13 widths for chart labels and overflow. Reloaded the links for all 34 areas over HTTP under `/CADENCE/`. Both CSV downloads and the local preview matched the build. The [site smoke test](../../../../scripts/check-site.py) exercises the earlier shortcuts, saved filters and the link from hit 146 to Q280 and its related guide.
- Formatting, 25 locked Rust tests, 20 Python catalog tests, WASM build, 197 JavaScript tests, data and question checks and the prefixed Chromium suite passed. The build has 93 pages, 41 packaged data files, 69 calendar series and 47 age series. This change is local. The release review in [LICENSE.md](../../../../LICENSE.md) is unchanged.

- A repeat run timed out while the existing dense-cloud link still displayed its loading message. Four isolated visits through the guide finder took 3.53–4.97 seconds and gave 2.7 Ma with three selected series. The initial result check now allows 15 seconds for the archive load. The comparison code, data and required value are unchanged.
