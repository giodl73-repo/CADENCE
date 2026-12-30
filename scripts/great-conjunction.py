"""Reproduce Q218 and Q250 using Skyfield, NumPy, SciPy and the DE421 ephemeris."""
from itertools import combinations
from pathlib import Path

import numpy as np
from scipy.optimize import brentq, minimize_scalar
from skyfield.api import Loader
from skyfield.framelib import ecliptic_frame, ecliptic_J2000_frame


def report():
    load = Loader(str(Path(__file__).resolve().parents[1] / "target/lunar-qa/data"))
    ts = load.timescale()
    ephem = load("de421.bsp")

    def sky(t, codes):
        place = ephem[399].at(t)
        return [place.observe(ephem[i]).apparent() for i in codes]

    def phase(u, w, frame):
        if frame in ("ra", "raJ2000"):
            a, b = (z.radec(epoch="date" if frame == "ra" else None)[0].hours * 15 for z in (u, w))
        else:
            a, b = (z.frame_latlon(frame)[1].degrees for z in (u, w))
        return (a - b + 180) % 360 - 180

    def stamp(t):
        return t.utc_iso(), t.tt_strftime("%H:%M:%S TT")

    def hour(h):
        return ts.utc(2020, 12, 21, h)

    for label, frame in (("RA of date", "ra"), ("Ecliptic of date", ecliptic_frame),
                         ("RA J2000", "raJ2000"), ("Ecliptic J2000", ecliptic_J2000_frame)):
        h = brentq(lambda x: phase(*sky(hour(x), [5, 6]), frame), 0, 24)
        print(label, *stamp(hour(h)))

    def distance(h):
        j, s = sky(hour(h), [5, 6])
        return j.separation_from(s).arcminutes()

    peak = minimize_scalar(distance, bounds=(0, 24), method="bounded")
    print("Smallest separation", *stamp(hour(peak.x)), round(peak.fun, 3), "arcmin")

    bodies = {301: "Moon", 4: "Mars", 5: "Jupiter", 6: "Saturn"}
    hours = np.arange(-96, 120.25, .25)
    seen = sky(ts.utc(2020, 2, 19, hours), bodies)
    mask = (hours >= 0) & (hours < 24)
    gaps = []
    for (i, u), (j, w) in combinations(zip(bodies, seen), 2):
        gaps.append(u.separation_from(w).degrees[mask])
        values = phase(u, w, ecliptic_frame)
        for n in np.where((values[:-1] * values[1:] <= 0) & (abs(values[:-1]) < 90))[0]:
            def offset(h):
                return phase(*sky(ts.utc(2020, 2, 19, h), [i, j]), ecliptic_frame)
            cross = brentq(offset, hours[n], hours[n + 1])
            print(bodies[i], bodies[j], ts.utc(2020, 2, 19, cross).utc_iso())
    sizes = np.max(gaps, axis=0)
    print("Feb 19, every 15 min, group span", round(sizes.min(), 4), round(sizes.max(), 4), "deg")


if __name__ == "__main__":
    report()
