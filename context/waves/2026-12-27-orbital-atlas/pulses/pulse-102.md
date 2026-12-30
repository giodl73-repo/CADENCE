# Pulse 102 — Test each condition in a joint search

[Removing one condition](../../../../guides/deep-time.md#removing-one-condition) keeps one fixed series as the target and recomputes the smallest span and matched target records with each other series omitted. [Omission logic](../../../../web/deep-time-omissions.js) uses the same eligible indices and retains the scenario inputs of a replay. In live searches readers can try a reduced selection. CSV indices identify eligible rows and keep imported names private.

For six full onsets near a caloric summer high, precession low and tilt high, omitting precession adds TIII. Omitting obliquity adds TI and TIII. Omitting the summer high leaves the count and minimum unchanged. With Devils Hole 2 as the target in the six-series archive comparison, dropping the Chinese cave series reduces the required span from 5,400 to 4,950 years. These are sensitivity checks, with no inference of causality or basis for rejecting measurements.

## Verification

- [Four new tests](../../../../scripts/deep-time-omissions.test.mjs) check both rules against fresh subset searches for all presets, a direct enumeration of small calendar windows in integer years, duplicate dates, an empty series, added row identities, CSV positions and a negative cave result.
- The [project-prefix browser check](../../../../scripts/check_ages.py) passed including all 11 saved searches, a changed target, an omitted condition, Galactic variants, a private TSV, share and replay. Two rows at 19,001 and 20,000 BP both qualify within the 19,000–26,500 BP LGM interval. The test distinguishes the two-row count from the single latest matching date.
- Checked 320 and 1,160 pixel layouts. All 74 catalog inputs gave matching LF and CRLF builds with snapshot `96bf84a6eee3fef381b2ff7d6b9ced114e4909ae8d57663178886cd292aaf153`.
