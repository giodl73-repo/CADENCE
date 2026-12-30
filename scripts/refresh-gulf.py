"""Reproduce Q281. Prepare de441.py --part gulf, then run this script.

Uses NumPy, Skyfield, pyerfa and SciPy. The browser only needs short arcs
of apparent vectors to move the observer and change TT minus UT1.
"""
import json

import erfa
import numpy as np
from numpy.polynomial.chebyshev import chebfit, chebval
from scipy.optimize import minimize_scalar
from skyfield.api import load, load_file
from skyfield.framelib import ecliptic_frame, true_equator_and_equinox_of_date

from de441 import ROOT, CACHE

HALF = 4
ROTATION = 360.9856122880876
ORDER = 12


def main():
    ts = load.timescale()
    eph = load_file(str(CACHE / "gulf.bsp"))
    arcs = []

    def seen(jds, body, solar=False):
        t = ts.tt_jd(jds)
        where = eph[399].at(t)
        return [where.observe(eph[target]).apparent(deflectors=() if target == 10 else (10,))
                for target in ([5, body, 10] if solar else [5, body])]

    def distance(jds, body):
        a, b = seen(jds, body)
        return a.separation_from(b).degrees

    def state(dates, body):
        t = ts.tt_jd(dates)
        # Remove the UT1 convention used by our Skyfield timescale.
        # Subtract the user's Delta T in the browser instead.
        sidereal = t.gast * 15 + (t.delta_t / 86400 - (dates - dates[0])) * ROTATION
        angle = (np.unwrap(np.radians(sidereal)) * 180 / np.pi -
                 (dates[0] - dates.mean()) * ROTATION)
        obliquity = erfa.obl06(2451545., dates - 2451545.) + erfa.nut06a(2451545., dates - 2451545.)[1]
        vectors = [v.frame_xyz(true_equator_and_equinox_of_date).km for v in seen(dates, body, True)]
        return np.vstack([*vectors, angle % 360 if np.ptp(angle % 360) < 1 else angle,
                          np.degrees(obliquity)]).T

    for year, body, name in ((-3, 2, "Venus"), (-1, 1, "Mercury")):
        start, end = ts.tt(year, 1, 1).tt, ts.tt(year + 1, 1, 1).tt
        times = np.arange(start - .25, end + .5, .25)
        j, companion = seen(times, body)
        sep = j.separation_from(companion).degrees
        diff = (j.frame_latlon(ecliptic_frame)[1].degrees -
                companion.frame_latlon(ecliptic_frame)[1].degrees + 180) % 360 - 180
        crossings = np.where((diff[1:] * diff[:-1] <= 0) & (abs(diff[:-1]) < 30))[0]
        minima = np.where((sep[1:-1] <= sep[2:]) & (sep[1:-1] < sep[:-2]) & (sep[1:-1] < 10))[0] + 1
        if any(min(abs(times[i] - times[minima])) > 2 for i in crossings):
            raise ValueError("Missing crossing window")
        print(name, len(crossings), "geocentric longitude crossings")
        for i in minima:
            minimum = minimize_scalar(lambda day: distance(times[i] + day, body),
                                      bounds=(-.25, .25), method="bounded")
            center = float(times[i] + minimum.x)
            train = np.linspace(-1, 1, 65)
            coef = chebfit(train, state(center + HALF * train, body), ORDER)
            coef = np.array([[float(f"{c:.15g}") for c in row] for row in coef])
            check = np.linspace(-.997, .997, 150)
            error = chebval(check, coef) - state(center + HALF * check, body).T
            # Sidereal angles on two grids can differ by an integer turn.
            error[9] = (error[9] + 180) % 360 - 180
            km = float(np.max(np.linalg.norm(error[:9].reshape(3, 3, -1), axis=1)))
            if km > 5 or np.max(abs(error[9:])) > 1e-5:
                raise ValueError(f"Check fit residuals {km}, {np.max(abs(error[9:]))}")
            print(name, round(center, 6), round(minimum.fun, 6), "degrees, fit check", round(km, 4), "km")
            arcs.append(dict(other=name, center=center, half=HALF, coefficients=coef.tolist(),
                             minDegrees=round(float(minimum.fun), 9), fitKm=round(km, 6)))
    if len(arcs) != 3:
        raise ValueError("Expected one Venus and two Mercury minima")
    data = dict(clock="TT Julian dates", basis="Chebyshev with x = (jd - center) / half",
                columns=["Jupiter xyz km", "companion xyz km", "Sun xyz km",
                         "GAST deg at center UT with rotation slope removed", "true obliquity deg"],
                rotation=ROTATION, arcs=arcs)
    (ROOT / "web/data/gulf-approaches.json").write_text(json.dumps(data, indent=2) + "\n",
                                                       encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
