# Pulse 03

The lunar explorer animates the regressing nodes and tracks the resulting declination limit on a timeline in years. Rust computes both quantities with fixed Earth and lunar inclinations. The lunar guide links to NASA and distinguishes nodal, draconic and apsidal cadences.

Validation commands are cargo fmt --check, cargo test --locked, and python scripts/build.py. Test the major and minor standstill controls with the compiled WASM. Earth orbital-plane and Taurid geometry remain separate work.
