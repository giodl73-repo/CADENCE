"""Compute annual Sun-centered apsides and the ancient solstice screening table.

Run de441.py first. Additional dependencies: NumPy and pyerfa. All Julian
dates are TDB. For the long-term frame only, TT is approximated by TDB.
"""
from contextlib import ExitStack
import json
import math

import erfa
import numpy as np
from jplephem.calendar import compute_calendar_date, compute_julian_date

from de441 import ROOT, RANGES, kernel, vectors


def state(files, date, emb=False):
    """Sun to Earth or Earth–Moon barycenter, km and km/day in ICRF."""
    result = vectors(files, 0, 3, date, velocity=True) - vectors(files, 0, 10, date, velocity=True)
    if not emb:
        result += vectors(files, 3, 399, date, velocity=True)
    return result


def radial_speed(files, date, emb=False):
    position, speed = state(files, date, emb)
    return np.sum(position * speed, axis=0) / np.linalg.norm(position, axis=0)


def apsides(files, lo, hi, perihelion, emb=False):
    """Bisection of a bracket of radial-velocity zeroes to better than 1 second."""
    direction = 1 if perihelion else -1
    if (direction * radial_speed(files, lo, emb) > 0).any() or (direction * radial_speed(files, hi, emb) < 0).any():
        raise ValueError("Failed to bracket distance extremum")
    while np.max(hi - lo) * 86400 > 1:
        mid = (lo + hi) / 2
        before = direction * radial_speed(files, mid, emb) < 0
        lo = np.where(before, mid, lo)
        hi = np.where(before, hi, mid)
    return (lo + hi) / 2


def december_solstices(files, years):
    """Geometric solar longitude 270° in the long-term mean ecliptic of date."""
    jd = compute_julian_date(years, 12, 21)
    for _ in range(8):
        solar = -state(files, jd)[0]
        frame = erfa.ltecm(erfa.epj(2451545.0, jd - 2451545.0))
        x, y, _ = np.einsum("kij,jk->ik", frame, solar)
        residual = np.arctan2(x, -y)
        jd = jd - residual * 365.2422 / (2 * np.pi)
    if np.max(np.abs(residual)) > 1e-8:
        raise ValueError("Failed to locate December solstice")
    return jd


def iso_tdb(jd):
    year, month, day = compute_calendar_date(math.floor(jd + 0.5))
    minutes = int(((jd + 0.5) % 1) * 1440)
    return f"{year:04d}-{month:02d}-{day:02d} {minutes // 60:02d}:{minutes % 60:02d}"


def modern(files):
    years = np.arange(1900, 2101)
    columns = {}
    for perihelion, month in [(True, 1), (False, 7)]:
        center = compute_julian_date(years, month, 4)
        for emb in [False, True]:
            key = ("emb" if emb else "earth") + ("Perihelion" if perihelion else "Aphelion")
            jd = apsides(files, center - 12, center + 12, perihelion, emb)
            columns[key] = [iso_tdb(date) for date in jd]
    return [dict(year=int(year), **{k: dates[i] for k, dates in columns.items()}) for i, year in enumerate(years)]


def near_solstices(files, step=0.25):
    years = np.arange(-10000, 2027)
    season = december_solstices(files, years)
    # Bracket every sign-changing distance maximum out to 48 hours on either side.
    offsets = np.arange(-2, 2 + step / 2, step)
    speed = np.stack([radial_speed(files, season + delta) for delta in offsets], axis=1)
    index, col = np.where((speed[:, :-1] >= 0) & (speed[:, 1:] < 0))
    candidate = apsides(files, season[index] + offsets[col], season[index] + offsets[col + 1], False)
    # Reject any local maximum beaten elsewhere in the surrounding anomalistic year.
    grid = np.arange(-183, 184)
    checks = candidate[:, None] + grid
    distances = np.linalg.norm(state(files, checks.ravel())[0], axis=0).reshape(checks.shape)
    highest = distances.max(axis=1)
    at_peak = np.linalg.norm(state(files, candidate)[0], axis=0)
    keep = at_peak >= highest - 1e-5
    return [dict(year=int(years[i]), solsticeJD=round(float(season[i]), 6),
                 aphelionJD=round(float(peak), 6), offsetHours=round(float(peak - season[i]) * 24, 4))
            for i, peak in zip(index[keep], candidate[keep], strict=True)]


def spin_rate(epoch):
    """Westward spin-pole azimuth rate around the fixed, epoch-local orbit pole."""
    north = erfa.ltpecl(epoch)
    pole = erfa.ltpequ(epoch)
    velocity = (erfa.ltpequ(epoch + 1) - erfa.ltpequ(epoch - 1)) / 2
    angular = np.dot(north, np.cross(pole, velocity)) / (1 - np.dot(north, pole) ** 2)
    return -np.degrees(angular) * 3600


def main():
    with ExitStack() as stack:
        files = {name: stack.enter_context(kernel(name)) for name in RANGES}
        pairs = modern(files)
        near = near_solstices(files)
        finer = near_solstices(files, 0.125)
        if len(near) != len(finer) or any(
            a["year"] != b["year"] or abs(a["offsetHours"] - b["offsetHours"]) > 1 / 3600
            for a, b in zip(near, finer, strict=True)
        ):
            raise ValueError("The finer time grid changed the search result")
    print(pairs[2022 - 1900])
    for epoch in [-10000, -5000, 0, 2000, 5000, 10000]:
        print(f"J{epoch}: {spin_rate(epoch):.4f} arcsec/year")
    for hours in [18, 23, 24, 25, 30, 48]:
        matches = [row for row in near if abs(row["offsetHours"]) <= hours]
        print(f"{hours} hours, {len(matches)} matches, latest {matches[-1]}")
    output = ROOT / "web" / "data" / "earth-apsides.json"
    output.write_text(json.dumps(dict(annual=pairs, near=near), separators=(",", ":")) + "\n",
                      encoding="utf-8")


if __name__ == "__main__":
    main()
