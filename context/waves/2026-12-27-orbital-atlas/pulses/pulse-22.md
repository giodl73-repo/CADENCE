# Pulse 22 — Galactic orbital cadences

The Galactic Orbit Explorer shows the Sun's schematic motion from above the disk and its vertical displacement as a function of age. The model and galaxy circular-time conversion run in Rust/WASM. Adjustable radial and vertical oscillations drive a model-relative overlap timeline, with an optional schematic bar and spiral overlay.

The SPARC rotation explorer compares three observed velocity curves as circular times with transformed velocity error bars. The stellar panels show S2 apsidal advance and a constant-speed approximation to Gliese 710's local flyby. The Local Group comparison reports published merger fractions and plots eight generated trajectories each for the two- and four-galaxy configurations. The data refresh uses the authors’ verified notebook with fixed ICRS centers.

All 13 Rust tests, four overlap tests, the site build and the whitespace check passed. Chrome under the `/CADENCE/` prefix verified orbit controls, selection of the 93 Myr toy-model crossing, SPARC galaxy switching, S2 advance, flyby readout, Local Group time and ensemble switching, and the 390 px mobile layout.
