# Pulse 90 — All 75 second-study additions and search across both collections

The [second study](../../../../research/usability-2026-12-28/100-more-public-cadence-requests.md) retains its original 100 requests and routes. The [results table](../../../../research/usability-2026-12-28/public-cadence-results-101-200.csv) records 37 guide additions, 38 tool additions, four earlier answers and 21 research notes. Ten new guides accompany ten interactive pages. Sixty-one second-study questions have a direct link to one of 42 comparison sections, including all 38 tool requests. Individual answers can share a comparison where the same calculation addresses several questions.

Both studies now have 164 worked answers in 18 question guides and [36 open questions](../../../../guides/open-questions.md). The built request index at `requests/?batch=2&outcome=New+addition` filters to the 75 additions. The [question directory](../../../../guides/index.md) supports search by wording or number. Each question links back to its original discussion. The guide supplies the evidence. Search coverage checks cannot measure reader satisfaction or establish independent scientific validation.

The last interactive section, controls and paused animations can be revisited through the page address. The ice chart accepts a tap on either plot and steps through all 1,251 LR04 samples. The age in a shared link stays on the data’s actual time grid. The original 1,001-position slider skipped some samples. The Galactic view keeps the selected distances readable during wide-screen playback.

## Checks

- `cargo fmt --check`, `cargo test --locked` and `python scripts/build.py` passed. The 18 Rust tests include the annual solar torque and equilibrium ocean. Node ran 125 tests after the WASM build, including the nearest-age check over the entire LR04 subset.
- `python scripts/check-question-coverage.py` and `python scripts/check-public-requests.py --browser` reconciled the two question banks, status counts, original links and guide headings. Chromium exercised all four request-index widths. The source-link checks compare saved links and identifiers offline.
- `python scripts/check-site.py --browser` checked 89 HTML pages and 35 dataset records under `/CADENCE/`. It ran each question through the finder by number and wording, checked the 61 comparison shortcuts and exercised the ten new pages, downloads, shared settings, failed model loading, canceled searches and recovery from invalid input.
- Separate local Chromium sweeps visited all 42 distinct section links at 320 and 1,280 px and all 32 parameterized examples at 768 px. The examples restored the supplied settings. Local preview checks also verified that the results download matches the saved CSV.

The [licensing review](../../../../LICENSE.md) remains open for release. No public deployment was made for this batch.
