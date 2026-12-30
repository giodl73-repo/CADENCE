"""Earth-center Venus approaches to Alcyone, 701–800 CE.

Needs numpy, scipy, jplephem 2.24, and scripts/de441.py --part historical.
XHIP 17702 parameters from V/137D/XHIP at J1991.25. No web access in the build.
"""
import json
import math

import numpy as np
from jplephem.calendar import compute_calendar_date, compute_julian_date
from scipy.optimize import brentq
from de441 import ROOT, kernel, vectors

AU = 149597870.7
C = 299792.458 * 86400
MAS = np.deg2rad(1 / 3600000)
RA, DEC = np.deg2rad([56.87110081, 24.10524179])
N = np.array([np.cos(DEC) * np.cos(RA), np.cos(DEC) * np.sin(RA), np.sin(DEC)])
EAST = np.array([-np.sin(RA), np.cos(RA), 0])
DISTANCE = AU / (8.09 * MAS)
VELOCITY = (19.34 * EAST - 43.67 * np.cross(N, EAST)) * DISTANCE * MAS + 5.40 * 31557600 * N


def unit(r):
    return r / np.linalg.norm(r, axis=0)


def separation(files, jd):
    dates = np.atleast_1d(jd)
    earth = vectors(files, 0, 3, dates) + vectors(files, 3, 399, dates)
    years = (dates - 2451545.0) / 365.25 + 8.75
    target = DISTANCE * N[:, None] + VELOCITY[:, None] * years - earth
    delay = np.zeros_like(dates)
    for _ in range(4):
        planet = vectors(files, 0, 2, dates - delay) - earth
        delay = np.linalg.norm(planet, axis=0) / C
    return np.rad2deg(2 * np.arcsin(np.linalg.norm(unit(planet) - unit(target), axis=0) / 2))


def stamp(jd, julian=False):
    y, m, d = compute_calendar_date(math.floor(jd + 0.5), julian_before=3000000 if julian else None)
    return f"{y:04d}-{m:02d}-{d:02d}"


def approaches(files, step):
    lo, hi = compute_julian_date(701), compute_julian_date(801)
    dates = np.arange(lo - 2, hi + 2, step)
    angles = separation(files, dates)
    minima = np.flatnonzero((angles[1:-1] < angles[:-2]) & (angles[1:-1] <= angles[2:])) + 1
    rows = []
    for i in minima:
        def gap(delta):
            return separation(files, dates[i] + delta)[0]
        # Flat extrema can defeat minimization based on differences at sub-second
        # offsets. Locate the stationary point with a symmetric two-minute baseline.
        h = 1 / 1440
        best = brentq(lambda t: gap(t + h) - gap(t - h), -step, step, xtol=1e-7)
        jd = dates[i] + best
        if lo <= jd < hi:
            rows.append([round(float(jd), 6), stamp(jd), stamp(jd, True), round(float(gap(best)), 6)])
    return rows


def main():
    with kernel("historical") as de:
        files = {"historical": de}
        windows = approaches(files, 1)
        check = approaches(files, 0.5)
        print("Largest grid difference (seconds)",
              max(abs(a[0] - b[0]) for a, b in zip(windows, check, strict=True)) * 86400)
        for a, b in zip(windows, check, strict=True):
            if abs(a[0] - b[0]) > 1 / 1440 or abs(a[3] - b[3]) > 1e-5:
                raise ValueError([a, b])
        tests = []
        jd = compute_julian_date(756, 11, 26)
        # Find the other calendar's date by integer day rather than assuming a modern offset.
        alt = next(t for t in range(15) if stamp(jd + t, True) == "0756-11-26")
        for t in [jd, jd + alt]:
            tests.append([t, stamp(t), stamp(t, True), *np.round(separation(files, t + np.arange(25) / 24), 6)])
    data = {"target": "Alcyone, XHIP 17702", "clock": "JD TDB", "source": "JPL DE441",
            "windows": windows, "days": tests}
    print("Dates (JD, Gregorian, Julian) and separation at noon", [r[:3] + [round(r[15], 3)] for r in tests])
    print("All local minima", len(windows), "tightest", min(windows, key=lambda r: r[3]))
    print("Year 756", [r for r in windows if r[1].startswith("0756")])
    for limit in [1, 3, 5, 10]:
        print(limit, sum(row[3] <= limit for row in windows))
    (ROOT / "web/data/pleiades.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
