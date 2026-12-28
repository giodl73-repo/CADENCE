# Pulse 05

The orbital-pole view reads 3,001 samples from the nominal 1 kyr La2010a solution. IMCCE serves the initial byte range with partial-content and cross-origin support. Local file input provides another access path. No La2010 dataset is bundled.

The Rust and WASM tests verified inclination and node reconstruction against the original J2000 row. The page module was also exercised with the original source prefix, time-window changes, playback endpoints and invalid input. Build checks are cargo fmt --check, cargo test --locked, and python scripts/build.py.
