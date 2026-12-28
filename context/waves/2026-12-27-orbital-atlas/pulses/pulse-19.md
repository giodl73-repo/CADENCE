# Pulse 19 — Linked research queries and new cadence views

Sky searches and overlap queries preserve settings in their URLs. A sky search can pass up to twelve distinct calculated UTC dates back to Find overlaps. The overlap baseline compares matching end dates in a span of 1,826 days to 199 deterministic circular shifts.

The axial-precession view projects the north pole in the J2000 ecliptic plane and compares the March equinox with IAU constellation boundaries and equal zodiac sectors. The solar view uses monthly Horizons Sun-to-barycenter vectors and SILSO extrema. The calendar explorer adds 24 astronomical solar terms, fixed Hebrew intercalation, tabular Islamic month starts and two Saudi Ramadan observance dates.

## Verification

- `cargo fmt --check`, `cargo test --locked` (13 tests), and `python scripts/build.py` passed.
- Chrome loaded the WASM view, Horizons archive and calendar ephemeris under the `/CADENCE/` project prefix. The calendar view returned Adar I on February 10 and the March equinox on March 20 for 2024.
- The saved Jupiter–Saturn query reopened with the 2020 settings and added December 21 to Find overlaps. The Saudi Ramadan query found the February 17–18, 2026 span with New Moon. The five-year baseline ran all 199 shifts.
