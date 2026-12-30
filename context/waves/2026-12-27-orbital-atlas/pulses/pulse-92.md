# Pulse 92 — Searchable event archives, source-aware replay and calendar checks

The [source browser](../../../../scripts/source_browser.py) builds `sources/` and the schema 2 catalog. A file card links the guide, tool, data, transformation, provider notices and SHA-256. The second view covers 52,835 rows in 55 calendar series across six downloadable archives, including 159 intervals. It distinguishes occupied years from first and last dates. Filters and selections survive sharing. The named examples, archive flags, clock conventions and range settings are in the [walkthrough](../../../../guides/source-review.md).

The [date check](../../../../scripts/calendar_checks.py) compared 1,443 USNO day labels with the pinned Astronomy Engine solution for 2001–2026. Of these, 1,441 agreed. [January 2008](https://aa.usno.navy.mil/api/seasons?year=2008) and [July 2014](https://aa.usno.navy.mil/api/seasons?year=2014) put an apsis on the adjacent date near midnight. Both differences remain visible with zero-day and one-day comparisons. The 452 NASA dates from 2001–2100 match the longer NASA archive. That check uses a common source.

Research bundles retain schema 1. Their optional [credits](../../../../web/overlap-credits.js) use inclusive row positions to distinguish archives from imports that happen to share an event name. A replay never borrows the current catalog’s credits. In a secure browser a stale archive fails the digest check. Individual source labels remain available without the catalog. Links carry a build identifier. Complete imported files travel in the download, a detail called out in the UI and guide.

## Search and display checks

The [range search](../../../../web/overlap-windows.js) now uses the same interval sweep as the timeline. Both matching modes reproduced the latest span, supporting rows and full set of end dates in 2,000 seeded calendars checked by a daily scan. The [test](../../../../scripts/overlap-windows.test.mjs) includes intervals spanning the cutoff. A monthly record restricted to its last day retains its original evidence range. The timeline follows measured label heights at narrow widths.

In a paired local Node run with the same loaded records, a zero-day possible search through 2026-12-31 with both five-millennium eclipse series and the OMNI away-from-Sun series took 2,564 ms before and 40 ms after the change. The all-55-series stress case fell from 15,222 ms to 50 ms. The two no-match answers agreed. These are single-run search timings that exclude file loading, indexing and rendering. They are not browser latency targets.

## Verification

- `cargo fmt --check`, 18 locked Rust tests, seven Python catalog tests, the static WASM build, 137 JavaScript tests and `python scripts/check_sources.py` passed.
- The [project-prefix smoke tests](../../../../scripts/check_sources.py) checked date filters, four examples, two midnight pairs, the clipped M6 current interval, all 55 series together, replay, old bundles, provider credits, failed metadata and stale responses. The file list and date index remain readable with JavaScript disabled.
- The complete site check covered 91 HTML pages, 35 data file hashes, 164 answers, 36 research notes and 400 question lookups by number and wording. Both public question ledgers and the standalone request filters passed.
- Local HTTP checks matched the built files byte for byte and confirmed the three-event eclipse bundle has two credited archives. Snapshot `577ab946fb93d5181221723df47bf27de5c381c3b8543627e3ba8fafd62626ff` held across LF and CRLF simulations using the same WASM file.

No public deployment. Follow the [review record](pulse-91.md) before release.
