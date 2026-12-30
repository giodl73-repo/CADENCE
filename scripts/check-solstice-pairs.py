"""Check earlier Jupiter–Saturn/solstice overlaps independently in DE441 TDB.

Run de441.py first. The additional Jupiter and Saturn system barycenter
segments are read temporarily from JPL. Dates use astronomical year numbers.
"""
from contextlib import ExitStack
import erfa
import numpy as np
from jplephem.calendar import compute_julian_date

from de441 import RANGES, interval, kernel, vectors

LIGHT_SPEED = 299792.458 * 86400


def longitude(files, earth_files, body, dates):
    position, velocity = (vectors(earth_files, 0, 3, dates, velocity=True) +
                          vectors(earth_files, 3, 399, dates, velocity=True))
    delay = np.zeros_like(dates)
    for _ in range(3):
        relative = vectors(files, 0, body, dates - delay) - position
        delay = np.linalg.norm(relative, axis=0) / LIGHT_SPEED
    # First-order annual aberration. The radial term has no effect on direction to first order.
    corrected = relative + velocity * delay
    frame = erfa.ltecm(erfa.epj(2451545.0, dates - 2451545.0))
    x, y, _ = np.einsum("kij,jk->ik", frame, corrected)
    return np.arctan2(y, x)


def wrap(angle):
    return (angle + np.pi) % (2 * np.pi) - np.pi


def scan(earth, planets, years, month, step):
    season = compute_julian_date(years, month, 21)
    target = np.pi / 2 if month == 6 else -np.pi / 2
    for _ in range(8):
        error = wrap(longitude(earth, earth, 10, season) - target)
        season = season - error * 365.2422 / (2 * np.pi)
    if np.max(abs(error)) > 1e-8:
        raise ValueError("Unconverged solstice")

    def gap(dates):
        return wrap(longitude(planets, earth, 5, dates) - longitude(planets, earth, 6, dates))

    offsets = np.arange(-2, 2 + step / 2, step)
    angles = np.stack([gap(season + delta) for delta in offsets], axis=1)
    lower, upper = angles[:, :-1], angles[:, 1:]
    index, col = np.where(((lower < 0) != (upper < 0)) & (abs(upper - lower) < np.pi))
    lo, hi = season[index] + offsets[col], season[index] + offsets[col + 1]
    while len(lo) and (hi - lo).max() * 86400 > 1:
        mid = (lo + hi) / 2
        before = (gap(mid) < 0) == (lower[index, col] < 0)
        lo, hi = np.where(before, mid, lo), np.where(before, hi, mid)
    return [(int(years[i]), month, round(float(24 * (crossing - season[i])), 2))
            for i, crossing in zip(index, (lo + hi) / 2, strict=True)]


with ExitStack() as stack:
    earth = {name: stack.enter_context(kernel(name)) for name in RANGES}
    years = np.arange(-1000, 2021)
    planets = stack.enter_context(interval(compute_julian_date(-1001), compute_julian_date(2022), {5, 6}))
    for month in [6, 12]:
        pairs = scan(earth, planets, years, month, 0.25)
        if pairs != scan(earth, planets, years, month, 0.125):
            raise ValueError("Changing the time step changed the matches")
        print("Year, month, conjunction minus solstice in hours", pairs)
