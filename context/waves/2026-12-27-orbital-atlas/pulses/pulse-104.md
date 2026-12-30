# Pulse 104 — Measure the effect of Earth’s eccentricity on a lunation

[Question 43](../../../../guides/moon-questions.md#q43) asks how much Earth’s orbital eccentricity changes a phase month. The [paired experiment](../../../../guides/lunar.md#paired-lunations) starts both runs at New Moon with the same relative lunar state. [Rust](../../../../src/lunation.rs) advances the coupled Newtonian system or two independent Kepler orbits. Readers can inspect a starting geometry, compare either extreme, vary the shape of either orbit, share a link or export the full grid.

With the chosen near-modern axes and eccentricities, the three-body calculation on 1,728 starts gives changes between −96.3 minutes and +100.2 minutes. The uncoupled calculation gives −125.6 to +131.6 minutes. Setting Earth’s eccentricity to zero gives identical months in every cell. These are sampled effects relative to a circular control. Actual calendar predictions need a dated state and more complete dynamics.

## Verification

- The [independent solver](../../../../scripts/check-lunations.py) integrates three inertial positions with adaptive DOP853 or solves Kepler’s equation. Across five files with 5,328 pairs the maximum absolute errors were 0.07018 seconds in a month and 0.00162 seconds in a change. The actual browser download of the default map gave 0.00127 seconds for the latter.
- The [browser check](../../../../scripts/check-site.py) exercised both directions of the heatmap, a canvas pick, a saved start, a start at aphelion, the mode selector, zero eccentricity, CSV structure and all differences, malformed settings, a narrow screen and missing WASM. [Grid tests](../../../../scripts/lunation.test.mjs) and step refinement in Rust cover the numerical paths.
- The directory, results files and filters agree on 167 worked answers, 33 open questions, 152 additions and 15 earlier answers. There are 64 links from answers to interactive controls. Older links to the three completed research notes still work.
- Formatting, locked Rust tests (25), Python catalog tests (20), WASM build, JavaScript tests (190), source and coverage checks, the request browser and full Pages-prefix suite passed. Chromium retrieved each of the 200 prompts by wording and number. LF and CRLF checks agreed for 74 packaged inputs, snapshot `abc6bae07c0b6e23bde5c5651b1aeafd947ff8c4e33e6673e63bbf2a5ea3c62a`.
