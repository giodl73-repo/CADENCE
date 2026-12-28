# Pulse 27 — Three-dimensional orientation

The orbital explorer now compares three-dimensional orbital normals and perihelion unit vectors. It retains the analytic longitude search, and samples the 3D vectors at quarter-year intervals with refinement at detected bounds. In plane mode the ecliptic pole is at the center of the polar projection.

From 1950 to 2050 the plane view combines the JPL orbital normal with the NAIF spin-axis model to show obliquity, including the angular-momentum pole convention for Venus and Uranus.

All 32 tests passed. Chrome under the project prefix verified the exact Mercury–Mars node crossing and a 5.166° plane gap at the same epoch, the 3D perihelion mode, obliquity display and date limits, and the 390 px viewport. At the Mercury–Saturn perihelion-longitude crossing the calculated 3D perihelion gap is 4.048°.
