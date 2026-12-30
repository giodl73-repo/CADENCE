# Pulse 100 — Rank 36 choices on the same onset histories

[The ranking panel](../../../../guides/deep-time.md#testing-36-choices) compares 26 nonempty combinations of the three orbital directions and 10 sunlight directions. Each comparison uses the same eligible estimates, rotations and seam rule. Ranking within each condition accounts for different frequencies of peaks. The final comparison uses the minimum tail count at each rotation. See [Ge et al. section 3.1](https://genomics.princeton.edu/storeylab/papers/Ge_etal_Test_2003.pdf#page=14) for related multiple testing methods. These are frequencies under a circular timing experiment.

With six terminations and a 5 kyr span, 2,321 of 485,293 usable rotations tie or beat the best precession-low and tilt-high count, versus 35,572 reaching as rare a rank after all 36 choices. With nine events the adjusted comparison is 69,144 of 391,932. The six-event leader, low full energy on bright days, peaks at the limit of the scan. It loses its high rank with nine events. The [worker](../../../../web/glacial-trials-worker.js) runs on demand. Each row opens the selected timing and event contributions. A CSV preserves ties and both timing modes.

## Verification

- The [independent Python checker](../../../../scripts/check-glacial-choices.py) uses window starts, Fourier circular correlation and tied ranks. It recovered all 36 rows for six and nine events, the complete-bound rule and a narrower age range. [JavaScript tests](../../../../scripts/glacial-trials.test.mjs) compare rolling maxima with dense enumeration, check the six individual contributions, a short interval, ties and all CSV routes.
- Passed formatting, 20 Rust tests, 20 Python tests, 175 JavaScript tests, both question sets and the prefix browser suite. Verified 320 and 1,200 pixel layouts, switching event sets, changing the span while a calculation runs, sharing the zero-lag view, retry after worker failure and inspecting a selected offset.
- All 72 catalog inputs matched across LF and CRLF. Snapshot `cd7f4c7115b8a32e25e8707c72e097834cc38ee6c0336d52080d7263f65c3278`.
