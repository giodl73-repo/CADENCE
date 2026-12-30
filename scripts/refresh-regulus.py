"""Screen Venus, Jupiter and Regulus encounters using JPL DE441 and XHIP.

Run scripts/de441.py --part historical --part modern first. Sampled windows are
maximal runs of qualifying times. All longitudes and separations are geocentric.
"""
from contextlib import ExitStack
import json
import math

import numpy as np
from jplephem.calendar import compute_calendar_date, compute_julian_date

from de441 import ROOT, kernel, vectors

AU_KM = 149597870.7
C_KM_PER_DAY = 299792.458 * 86400
START = compute_julian_date(-1)
END = compute_julian_date(2016)
LIMITS = (1, 3, 5, 5.5, 10)


def unit(vector):
    return vector / np.linalg.norm(vector, axis=0)


def distance(first, second):
    return np.degrees(2 * np.arcsin(np.clip(np.linalg.norm(first - second, axis=0) / 2, 0, 1)))


def regulus(jd, earth):
    # Anderson & Francis, V/137D/XHIP, HIP 49669 at J1991.25.
    ra, dec = np.radians([152.09358042, 11.96719519])
    parallax, pm_ra_cosdec, pm_dec, radial = 41.13, -248.73, 5.59, 5.90
    mas = np.radians(1 / 3600000)
    initial = np.array([np.cos(ra) * np.cos(dec), np.sin(ra) * np.cos(dec), np.sin(dec)])
    east = np.array([-np.sin(ra), np.cos(ra), 0.0])
    north = np.cross(initial, east)
    radius = AU_KM / (parallax * mas)
    velocity = radial * initial * 365.25 * 86400 + (pm_ra_cosdec * east + pm_dec * north) * radius * mas
    years = (jd - 2451545.0) / 365.25 + 8.75
    return unit(initial[:, None] * radius + velocity[:, None] * years - earth)


def directions(files, dates, target, earth):
    light_time = np.zeros_like(dates)
    for _ in range(3):
        delta = vectors(files, 0, target, dates - light_time) - earth
        light_time = np.linalg.norm(delta, axis=0) / C_KM_PER_DAY
    return unit(delta)


def geometry(files, dates, screen=False):
    earth = vectors(files, 0, 3, dates) + vectors(files, 3, 399, dates)
    star = regulus(dates, earth)
    jupiter = directions(files, dates, 5, earth)
    pair = distance(star, jupiter)
    if screen:
        return pair
    venus = directions(files, dates, 2, earth)
    return np.array([pair, distance(star, venus), distance(venus, jupiter)])


def blocks(values, step):
    return np.split(values, np.flatnonzero(np.diff(values) > step) + 1)


def intervals(files):
    # A two-degree margin at each daily screening point is much larger than
    # Jupiter's daily motion relative to Regulus. Pad both ends by two days.
    accepted = []
    for start in np.arange(START, END, 15000):
        days = np.arange(start, min(start + 15000, END))
        accepted.extend(days[geometry(files, days, screen=True) <= 12])
    return [(max(START, block[0] - 2), min(END, block[-1] + 3)) for block in blocks(accepted, 1)]


def scan(files, spans, samples_per_day):
    groups = {str(limit): [] for limit in LIMITS}
    for start, end in spans:
        dates = start + np.arange(round((end - start) * samples_per_day)) / samples_per_day
        pairs = geometry(files, dates)
        widest = pairs.max(axis=0)
        for limit in LIMITS:
            qualifying = np.flatnonzero(widest <= limit)
            if not len(qualifying):
                continue
            for run in blocks(qualifying, 1):
                best = run[widest[run].argmin()]
                groups[str(limit)].append([float(dates[run[0]]), float(dates[run[-1]]), float(dates[best]),
                                           *np.round(pairs[:, best], 5).tolist()])
    return groups


def date(jd):
    year, month, day = compute_calendar_date(math.floor(jd + 0.5))
    return f"{year:04d}-{month:02d}-{day:02d}"


def main():
    with ExitStack() as stack:
        files = {part: stack.enter_context(kernel(part)) for part in ["historical", "modern"]}
        spans = intervals(files)
        groups = scan(files, spans, 24)
        check = scan(files, spans, 8)
        for rows in groups.values():
            jd = np.array([row[2] for row in rows])
            earth = vectors(files, 0, 3, jd) + vectors(files, 3, 399, jd)
            sun = directions(files, jd, 10, earth)
            angles = [distance(sun, directions(files, jd, target, earth)) for target in [2, 5]]
            minimum = np.minimum.reduce([*angles, distance(sun, regulus(jd, earth))])
            for row, elongation in zip(rows, minimum, strict=True):
                row.append(round(float(elongation), 3))
    for limit, rows in groups.items():
        recent = [row for row in rows if row[2] >= compute_julian_date(16)]
        print(f"{limit} degrees: {len(rows)} runs at 1h, {len(check[limit])} at 3h, {len(recent)} in 16-2015")
        for row in rows[:2] + rows[-2:]:
            print(date(row[2]), row)
    output = ROOT / "web" / "data" / "regulus-windows.json"
    output.write_text(json.dumps(groups, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
