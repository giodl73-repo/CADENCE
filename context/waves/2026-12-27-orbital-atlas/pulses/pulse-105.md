# Pulse 105 — Test the 79-year Mars pattern outside the original years

[Question 154](../../../../guides/planet-geometry.md#q154) now has a [two-millennium search](../../../../guides/planet-geometry.md#mars-crossing-method). We followed the dates in the [public question](https://astronomy.stackexchange.com/questions/62102/why-does-mars-return-to-conjunction-with-fixed-stars-alternating-sequences-of-re) as a hypothesis. The original dates are separate from the years used to test it. The panel keeps the original research classification in the second ledger, gives the former note an onward link and adds a worked answer.

## Results

- At equal J2000 longitude, marking 543–553 day gaps by subtraction of calendar labels on the TDB clock gives two successive 8, 7, 7, 8, 7 sequences across 1877–2035. The spans miss 79 sidereal years by 2.50 and 2.38 days. Under the seven-day allowance, two of 36 earlier and zero of 39 later windows give two consecutive matches, allowing cyclic rotations. The tests overlap.
- A strict elapsed-day test loses the 1909 and 1988 marks. A wider 500–600 day band recovers four doubles in 59 later windows. Keeping the middle of a triple changes the input gaps. The guide reports six comparison directions, the right-ascension alternative and the sensitivity to stellar motion. Of 1,095 Deneb Algedi longitude crossings, 38 move to a different calendar label with stellar motion.
- [The generator](../../../../scripts/refresh-mars-crossings.py) samples DE441 over two staggered grids and inserts nearby extrema. All 10,122 records in nine variants agreed in direction and to within 0.001 seconds. A fresh run matched the packaged file exactly. The optional Horizons check compared 38 Mars barycenter vectors at the same TDB times with a maximum difference of 0.506 m using the same JPL solution.
- The [count check](../../../../scripts/check-mars-patterns.py) verified the selected dates and 40,956 single and double outcomes over all 648 settings using calendar arithmetic and an independent time-based grouping of triples. [Browser-model tests](../../../../scripts/mars-crossings.test.mjs) cover inclusive thresholds, directional checks, controls and an invalid correspondence. Uncertainty of the physical model is separate from computation precision.

## Follow the dates

[The three-event walkthrough](../../../../guides/overlap.md#a-three-event-search-with-mars) uses Mars, greatest eastern elongation of Mercury and solar eclipses. The dates in February 2026 span five calendar days. Four days gives no match, and the preceding match spans six days in early 1981. This example was chosen after looking at the records. Readers can select one or two of 69 archive series, change the span and transfer all retained crossings or just the ending dates of marked gaps.

The [calendar selection code](../../../../web/mars-crossings-model.js) and [provider credits](../../../../web/overlap-credits.js) preserve the full crossing-file hash, JPL and XHIP notices, selected rows and settings during replay. An imported TSV stays distinct. The raw stellar file and two kernel excerpts remain outside the site. The new derived file brings the source review queue to 17 of 41 files. Public terms remain pending.

The two studies now cover 168 of 200 questions with worked answers and 32 open notes. Of the answers, 153 are additions, 15 were already available and 65 have direct comparison links. The first study has 74 planned additions and three follow-ups. The second has 75 planned additions and this follow-up.

## Verification

- Formatting, locked Rust tests (25), Python catalog tests (20), WASM build, JavaScript tests (197), source checks, both question sets and the HTTP and Chromium checks under `/CADENCE/` passed. The 18 README counts agree with the answer headings. Directory searches found all 200 prompts by wording and number. The [ledger check](../../../../scripts/check-question-coverage.py) now also verifies the README totals and second-study shortcuts.
- Verified 320–1,250 pixel layouts, movement and frozen-position variants, the 69 archive choices, invalid links, shared marks, CSV and TSV downloads, the two eclipse transfers, Mercury with four, five and six days, previous match and bundle round trip. A modified crossing response lost its archive attribution and was rejected while the other archives remained available.
- Followed the [M6 walkthrough](../../../../guides/overlap.md#try-a-monthly-ocean-record) from the guide. The April 2020 M6 mean, 4 May crossing and 20 June solstice need 51 days for a possible overlap or 80 for the complete month. The 50 and 79 day tests respectively found none. The exported bundle retained all four providers.
- Both checkout line endings for all 77 catalog inputs produced snapshot `dd3de1983c5328ac71c8bb644d9b3e4fcc57ccd0430d9302414dc506d3d5c2e1`. The current preview served byte-identical responses for 14 principal routes. The release status remains local.
