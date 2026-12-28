# Pulse 31 — Transit timing period comparisons

The period explorer compares two TRAPPIST-1 timing residual series at common trial frequencies. It fits a floating-mean sinusoid using weighted products and Rust/WASM power, plots the observing-date sampling windows, and marks a source-derived period-ratio beat for adjacent planets. The shared fit takes the weaker of the two individual powers at each period.

The default e–f scan finds a strongest shared fit near 455 days with inverse-variance weights and 323 days with equal weights. The fitted orbital periods give a 3:2 beat near 490.5 days. Tests recovered an injected 47-day signal and matched independent Astropy powers for e and f at two frequencies. All 42 tests passed. Chrome under the project prefix verified weighting, sampling-window controls, changed period bounds, share links and the 390 px layout.
