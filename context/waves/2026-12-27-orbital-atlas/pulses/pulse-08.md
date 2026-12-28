# Pulse 08

Added a Rust/WASM Taurid-like orbit explorer. It draws the ecliptic projection of an illustrative orbit and its ascending and descending nodes. Rotating the argument of perihelion changes the node radii; rotating the node longitude changes their direction. The first view supports geometric exploration. Dated stream returns and phase statistics remain follow-up work.

Ran cargo fmt --check, cargo test --locked, and python scripts/build.py. Exercised the compiled WASM with both angular controls and the playback toggle.
