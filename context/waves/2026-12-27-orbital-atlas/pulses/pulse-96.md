# Pulse 96 — Two regional cave records and every choice of orbital highs and lows

The [cave experiment](../../../../guides/deep-time.md#cave-records) compares three La2004 features with carbonate δ¹⁸O in [China](https://doi.org/10.25921/xv05-8s73) and [Devils Hole 2](https://doi.org/10.25921/gf1r-ht06). The [refresh script](../../../../scripts/cave_ages.py) verifies both raw hashes. Equal reported Chinese ages collapse 8,353 rows to 6,111 means. A median check keeps every high, moves one low and adds another. The Nevada selection includes 2,819 measured oxygen values in 26–582 ka. Exclude the core P high with missing uncertainty from both paired sets. A [column conflict](../../../../guides/source-review.md#a-column-check-in-nevada) in the older DH-11 files is recorded separately.

## What the negative result tells us

The default orbit has just one band of end ages at a 5,000-year tolerance. A Chinese high and a Nevada low can each fit with the orbit. Their joint minimum of 5,298 years falls to 4,465 with the reported Nevada 2σ ages. The complete-bound minimum rises from 7,056 to 7,889 years. Only the combination of untuned marine ages and the reported Nevada bounds allows a possible six-way match within 5,000 years.

The [direction search](../../../../web/deep-time-directions.js) tests every high and low choice and exports a CSV of hits and misses. With sample brackets, 1 of 32 choices fits within 5,000 years. Adding the tuned marine record gives 0 of 64. Holding the orbit and the other record fixed and rotating both Nevada directions together, 97,410 of 545,755 usable shifts allow a fit as tight as the 1,000-year best. For China the count is 65,616 of 533,981. This comparison covers the sign choices at the selected settings. It does not correct for the other decisions made while exploring.

## Verification

- The [endpoint calculation](../../../../scripts/deep-time.test.mjs) agrees on 128 cave searches. A [separate dense test](../../../../scripts/deep-time-directions.test.mjs) enumerates all 556,001 whole-year offsets for both cave records and the marine example, plus 800,001 offsets on each LR04 chronology.
- Checked 39 files, 54 notices, 69 calendar series, 33 geological series and 1,046 age records. All 65 snapshot inputs gave the same manifest under LF and CRLF with the same WASM. Snapshot `7951535be37d6f4007b99440f43aca2209ec1bfc8818be18dcbbb8323edeecd1`.
- Passed formatting, 18 Rust tests, 17 Python tests, 159 JavaScript tests, the prefix browser suite and all 200 question checks. Tested 320 and 390 pixel layouts, opening a CSV row and replaying the selected bundle. Live alternatives stay separate from saved inputs.
- The [China catalog entry](https://catalog.data.gov/dataset/noaa-wds-paleoclimatology-china-640000-year-speleothem-oxygen-isotope-data) lists CC0. The [Nevada record](https://www.ncei.noaa.gov/pub/data/metadata/published/paleo/json/noaa-cave-43945.json) has empty dataset license fields. Sixteen packaged files have at least one source pending review. No publication or change of ownership terms.
