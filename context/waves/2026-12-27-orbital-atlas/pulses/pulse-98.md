# Pulse 98 — Repeat the full lag search at other timings

The [timing check](../../../../guides/deep-time.md#testing-the-lag-search) rotates all eligible North Atlantic age estimates by one common number of years, at every possible origin. A placement is usable if each onset’s spread including its ±10 kyr scan stays together. [The search](../../../../web/glacial-chronology.js) merges feasible fixed-record intervals before counting dates and evaluates each of the same 21 offsets at every usable placement. The CSV carries both rotation targets. The replay bundle preserves the counts.

With six onsets, a precession low and tilt high in 5,000 years, 89,654 of 485,293 placements reach 1,453 fits at zero lag. Repeating the full offset search, 2,321 reach the observed maximum of 3,829. For nine onsets the latter fraction rises from 0.48% to 1.01%. A 2,500-year width gives 1.04% for six and 9.98% for nine. Rotations share observations. These are reference frequencies at fixed settings. They cannot establish a physical delay.

## Verification

- The [independent test](../../../../scripts/glacial-chronology.test.mjs) first enumerates feasible ages from pairs of orbital brackets, then reads a cumulative age histogram for every whole-year rotation. Counts agree for both event sets, a narrower interval, complete brackets and a zero-width comparison. A deliberately damaged test bundle now uses a separate serialized copy.
- Passed formatting, 18 Rust tests, 20 Python tests, 165 JavaScript tests, source checks and the project-prefix age browser checks. Verified the lag CSV, direct link, replay and 390 pixel chart. All 68 inputs agree across LF and CRLF. Snapshot `f878e5edec5f4da556bec83dd87648f6f92fc390cee24e7d810cc08ebd43e33b`.
