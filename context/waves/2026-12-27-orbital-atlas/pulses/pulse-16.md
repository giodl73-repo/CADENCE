# Pulse 16

Added an angular conjunction finder for pairs and triples of the Moon and planets. Astronomy Engine 2.1.19 provides topocentric positions and Rust/WASM calculates separations. The worker scans for minima and checks a local observing opportunity under chosen altitude and twilight thresholds.

Verified the December 2020 Jupiter?Saturn approach at 0.099 degrees, a nearby San Francisco twilight opportunity, the default three-body search, and an empty search at a 0.01-degree threshold. All twelve native Rust tests passed.
