"""Q216. Compare barycenter tracks and planetary globe sizes in 7500–7599 TT.

Run de441.py --part giants first. Requires the optional NumPy, SciPy,
Skyfield and jplephem research environment. No site build dependency.
"""
import argparse
import json
from math import asin, degrees

import numpy as np
from scipy.optimize import minimize_scalar
from skyfield.api import load, load_file

from de441 import CACHE, ROOT

# Polar and equatorial 1-bar radii, km (NASA planetary fact sheets).
JUPITER = (66854, 71492)
SATURN = (54364, 60268)


def semidiameter(km, distance):
    return degrees(asin(km / distance)) * 3600


def main(step_hours):
    ts = load.timescale()
    eph = load_file(str(CACHE / "giants.bsp"))
    start, stop = ts.tt(7500, 1, 1).tt, ts.tt(7600, 1, 1).tt

    def pair(jd):
        site = eph[399].at(ts.tt_jd(jd))
        return tuple(site.observe(eph[i]).apparent(deflectors=(10,)) for i in (5, 6))

    def separation(jd):
        a, b = pair(jd)
        return a.separation_from(b).arcseconds()

    # Include a sample beyond each edge to avoid slicing off a minimum.
    step = step_hours / 24
    grid = np.arange(start - step, stop + 2 * step, step)
    sep = np.concatenate([separation(t) for t in np.array_split(grid, 1 + len(grid) // 8000)])
    nearby = (sep[1:-1] <= sep[:-2]) & (sep[1:-1] < sep[2:]) & (sep[1:-1] < 5 * 3600)
    candidates = []
    for i in np.flatnonzero(nearby) + 1:
        # Minimize on a local offset. Relative tolerances on a full JD
        # can give coarse timing in this far-future comparison.
        result = minimize_scalar(lambda x: separation(grid[i] + x), bounds=(-step, step),
                                 method="bounded", options={"xatol": 1e-8})
        if not result.success:
            raise RuntimeError(result.message)
        jd = grid[i] + result.x
        if start <= jd < stop:
            candidates.append((result.fun, jd))
    print("Refined daily-grid minima below 5 degrees" if step == 1 else
          f"Refined {step_hours} h grid minima below 5 degrees", len(candidates))
    minima, tracks = [], []
    for d, jd in sorted(candidates):
        t = ts.tt_jd(jd)
        j, s = pair(jd)
        dj, ds = j.distance().km, s.distance().km
        if not dj < ds:
            raise ValueError("Check which body is in front")
        jmin, jmax = [semidiameter(r, dj) for r in JUPITER]
        smin, smax = [semidiameter(r, ds) for r in SATURN]
        # Sum the two individual parallax bounds. Real near-parallel
        # shifts largely cancel. This omits errors in the ephemeris.
        parallax = sum(semidiameter(6378.2, x) for x in (dj, ds))
        if d < jmin - smax:
            label = "total globe"
        elif jmax - smin < d < jmin + smin:
            label = "partial globe"
        elif d > jmax + smax:
            label = "miss"
        else:
            label = "resolve projected shapes"
        date = t.tt_strftime("%Y-%m-%d %H:%M:%S")
        minima.append([date, round(d, 6), round(jmax + smax, 6), label])
        if d < jmax + smax:
            # Saturn relative to Jupiter at five-minute intervals. Axes
            # are east and north in the apparent J2000 equatorial frame.
            a, b = pair(jd + np.arange(-72, 73) / 288)
            ra1, dec1, _ = a.radec()
            ra2, dec2, _ = b.radec()
            delta = ra2.radians - ra1.radians
            u, v = dec1.radians, dec2.radians
            east = np.cos(v) * np.sin(delta)
            north = np.cos(u) * np.sin(v) - np.sin(u) * np.cos(v) * np.cos(delta)
            scale = a.separation_from(b).arcseconds() / np.hypot(east, north)
            offsets = np.column_stack([east * scale, north * scale]).round(6)
            tracks.append({"tt": date, "offsets": offsets.tolist(), "minimum": round(d, 6),
                           "jupiter": [jmin, jmax], "saturn": [smin, smax], "parallax": parallax})
        print(t.tt_strftime("%Y-%m-%d %H:%M:%S"), "TT", label,
              f"separation {d:.5f} arcsec  J {jmin:.3f}–{jmax:.3f}  S {smin:.3f}–{smax:.3f}",
              f"parallax sum {parallax:.3f}")
    # Fixed Horizons query epochs, independent of the minimization.
    for month, day, hour, minute in [(2, 17, 15, 52), (6, 18, 22, 6)]:
        print("Check", month, day, hour, minute, "TT", round(separation(
            ts.tt(7541, month, day, hour, minute).tt), 6), "arcsec")
    if step_hours == 24:
        result = {"start": 7500, "end": 7599, "stepMinutes": 5, "unit": "arcsec",
                  "minima": sorted(minima), "tracks": sorted(tracks, key=lambda t: t["tt"])}
        (ROOT / "web/data/giant-disks.json").write_text(
            json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--step-hours", type=int, choices=[6, 12, 24], default=24)
    main(parser.parse_args().step_hours)
