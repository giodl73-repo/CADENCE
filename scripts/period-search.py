"""Reproduce the worked frequency search in guides/signal-lab.md (Q299)."""
import astropy
from astropy.timeseries import LombScargle
import numpy as np


def search(time, values, errors, limits, trials, rng):
    # Frequency in cycles per day. Keep the per-observation noise model
    # and times fixed, and repeat the same grid search for every null draw.
    model = LombScargle(time, values, dy=errors, normalization="standard")
    frequency, power = model.autopower(method="cython", **limits)
    best = np.argmax(power)
    analytic = model.false_alarm_probability(power[best], method="baluev", **limits)
    hits = 0
    for _ in range(trials):
        simulated = LombScargle(time, rng.normal(0, errors), dy=errors, normalization="standard")
        null_peak = np.max(simulated.power(frequency, method="cython"))
        hits += int(null_peak >= power[best])
    print(f"{frequency.size} points from {frequency[0]:.8f} to {frequency[-1]:.8f} cycles/day")
    print(f"f={frequency[best]:.8f} period={1/frequency[best]:.6f} power={power[best]:.6f}")
    print(f"Baluev={analytic:.7g}  null exceedances={hits}/{trials}  corrected={(hits+1)/(trials+1):.6g}")


if __name__ == "__main__":
    print(f"Astropy {astropy.__version__}, NumPy {np.__version__}")
    rng = np.random.default_rng(2718)
    t = np.sort(rng.uniform(0, 70, 76))
    dy = rng.uniform(0.8, 1.2, len(t))
    y = 0.75 * np.sin(2 * np.pi * t / 5.1) + rng.normal(0, dy)
    for lower, upper in [(0.12, 0.28), (0.02, 1.0)]:
        band = dict(minimum_frequency=lower, maximum_frequency=upper, samples_per_peak=8)
        search(t, y, dy, band, 999, np.random.default_rng(3141))
