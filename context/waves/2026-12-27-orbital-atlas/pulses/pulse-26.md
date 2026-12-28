# Pulse 26 — Planetary spin-pole comparisons

Each of the eight planetary pole models comes from NAIF’s IAU orientation kernel. The explorer evaluates right ascension and declination in the J2000 equatorial frame and computes spherical angles with Rust/WASM. Two or three planets can be compared as IAU north poles or as undirected axes. The scan uses approximately daily samples between 1950 and 2050 and refines detected edges.

The test compares all eight evaluated pole vectors with SPICE `pxform` at the 1950 endpoint, and the three planets with periodic pole terms again at 2050. All 29 tests, the site build and whitespace checks passed. Chrome under the project prefix verified the Earth–Saturn window at 6.5°, its disappearance at 6°, rejection of the Earth–Saturn–Venus triple, axis mode, shared links and the 390 px viewport.
