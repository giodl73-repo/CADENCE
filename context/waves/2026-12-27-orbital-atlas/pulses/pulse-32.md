# Pulse 32 — Checks on candidate timing periods

The period explorer checks whether an earlier fitted peak predicts later timing residuals better than an earlier constant mean. It also repeats the shared power scan on 99 fixed-seed shuffles that hold the observing times and their weights fixed, with the maximum powers shown alongside the real-data peak.

With the default split at BJD_TDB 2458000, the e–f training subset selected a 103.16-day peak. Later RMS error improved for e (11.78 versus 19.47 minutes) and worsened for f (40.30 versus 32.39 minutes). In the full sample, zero of 99 shuffled peaks reached the observed shared power of 0.803. All 44 tests passed. Chrome under the project prefix verified the worker result, histogram, split validation, share links and 390 px layout.
