# Pulse 99 — Five measures of sunlight and 720 depth assignments

[Climate comparison](../../../../guides/deep-time.md#summer-sunlight) now exposes five 65° N sunlight measures using the same [Rust model](../../../../src/lib.rs) as the [native generator](../../../../examples/sunlight.rs). The full-energy measure uses all incident light on portions of the year above 275 W/m². It is a continuous analogue of [Huybers (2006)](https://doi.org/10.1126/science.1125249). The excess measure uses only the part above the threshold. The five pairs of extrema add 812 dated brackets, bringing the age catalog to 45 series and 1,873 entries.

[Severity](../../../../guides/ice-ages.md#testing-15-choices) compares six sea-level lows in three averaging windows. Duration over 20 kyr gives the highest magnitude (ρ = 0.77), but the 5 kyr score changes sign. At least that magnitude appears in 74 of 720 depth assignments with the quantity and averaging window fixed and 438 of 720 when every assignment can choose across the grid. Exchangeable depths are a diagnostic assumption. The [onset test](../../../../guides/deep-time.md#does-the-definition-change-the-result) uses different dates and compares timing. All 15 severity calculations export with the underlying 90 sample rows.

## Verification

- The [independent calculation](../../../../scripts/sunlight.test.mjs) solves Kepler’s equation and integrates in equal time steps at 15 ages. The compiled browser model recovers every native sunlight bracket and label. Enumerating the rank permutations by a second algorithm recovers both frequencies for all 15 choices.
- Checked 320 pixel screens, changing the measure with six and nine dates, downloaded CSVs, the ten saved comparisons and the long series from a local ASC. Regenerated all 1,631 orbital and marine brackets. All 69 catalog inputs agree under LF and CRLF. Snapshot `51346ca7e60252e7cecf35e5a8adb0e17026f4e492a6ef75d3357c4e7b464a23`.
- Passed formatting, 20 Rust tests, 20 Python tests and 170 JavaScript tests. Both collections of 100 questions and the Pages-prefix browser checks passed.
