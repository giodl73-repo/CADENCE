# Pulse 87 — Moving reference frames and ocean observations

[Orientation](../../../../guides/reference-frames.md) covers nine new requests and two existing routes. Its precession comparison keeps stellar directions fixed. It transports a tangent basis for position angles and separates mean pole motion from nutation. Daily ERFA comparisons show why a longitude residual and a pole offset have different magnitudes. The offline Greenwich GCRS check at 2024-01-01 used the packaged IERS B table. Astropy warned of an expired leap-second file at runtime. The selected historical date precedes its expiration.

[Ocean rhythms](../../../../guides/tides-and-currents.md) adds seven answers. The 1974–2025 RMM cross-check reproduced 18,552 phase labels, excluding 290 unavailable rows. The M6 current rose reports sample support, uses directions toward and retains partial months. The perigee filter shows all qualifying phases and keeps an independent fixed 2025 comparison for the harbor data.

The solar-torque and equilibrium-tide Rust tests passed. Six Node tests checked coordinate frames, nutation, RMM, vector directions, perigee pairing and gauge ranges. Chromium tests at 390 px under /CADENCE/ verified the WASM results, date ranges and CSV sizes, a pole slider, the zero RMM vector and an empty current selection.
