"""Cross-check a browser grid in inertial coordinates, using SciPy DOP853.

The WASM model uses Jacobi coordinates and fixed-step RK4. Here the coupled
case propagates three masses independently and monitors the two geocentric
directions. The uncoupled case solves Kepler's equation with scalar roots.
"""
import argparse
from csv import DictReader
from functools import lru_cache
from itertools import product
from math import atan2, cos, isfinite, pi, radians, sin, sqrt, tau
from pathlib import Path

from scipy.integrate import solve_ivp
from scipy.optimize import brentq

SUN = 1.32712440041279419e11
EARTH = 398600.435507
MOON = 4902.800118
AU = 149597870.7
AXIS = 384400.0
DAY = 86400.0


def kepler_days(e, f, lunar, g):
    def position(a, mu, ecc, phase):
        k = sqrt(1 - ecc**2)
        initial = atan2(k * sin(phase), ecc + cos(phase))
        start = initial - ecc * sin(initial)
        rate = sqrt(mu / a**3) * DAY

        def angle(t):
            m = start + rate * t
            anomaly = brentq(lambda x: x - ecc * sin(x) - m, m - 1, m + 1)
            return atan2(k * sin(anomaly), cos(anomaly) - ecc) - phase
        return angle

    inner = position(AXIS, EARTH + MOON, lunar, g)
    outer = position(AU, EARTH + MOON + SUN, e, f)
    return brentq(lambda t: sin(inner(t) - outer(t)), 21, 35)


def coupled_days(e, f, lunar, g):
    masses = (SUN, EARTH, MOON)
    q = MOON / (EARTH + MOON)

    def orbit(axis, mu, ecc, angle):
        radius = axis * (1 - ecc**2) / (1 + ecc * cos(angle))
        speed = sqrt(mu * (2 / radius - 1 / axis))
        flight = atan2(ecc * sin(angle), 1 + ecc * cos(angle))
        return radius, speed * sin(flight), speed * cos(flight)

    outer, x, y = orbit(AU, sum(masses), e, f)
    inner, a, b = orbit(AXIS, EARTH + MOON, lunar, g)
    # Use an unaccelerated frame with the pair's barycenter initially at rest.
    state = [outer, 0, -q * inner, 0, (1 - q) * inner, 0, x, y, -q * a, -q * b, (1 - q) * a, (1 - q) * b]

    def derivative(_, r):
        acc = [0.0] * 6
        for i, j in ((0, 1), (0, 2), (1, 2)):
            dx = r[2*j] - r[2*i]
            dy = r[2*j + 1] - r[2*i + 1]
            distance = (dx * dx + dy * dy)**1.5
            for k, component in enumerate((dx, dy)):
                acc[2*i+k] += masses[j] * component / distance
                acc[2*j+k] -= masses[i] * component / distance
        return [*r[6:], *acc]

    def crossing(_, r):
        return (r[0] - r[2]) * (r[5] - r[3]) - (r[1] - r[3]) * (r[4] - r[2])

    crossing.direction = 1
    sol = solve_ivp(derivative, [0, 36 * DAY], state, method="DOP853", rtol=1e-11,
                    atol=1e-12, events=crossing, max_step=2 * DAY)
    assert sol.success and len(sol.t_events[0]) == 2
    return sol.t_events[0][-1] / DAY


@lru_cache(maxsize=None)
def solve(e, f, lunar, g, coupled):
    method = coupled_days if coupled else kepler_days
    return method(e, radians(f), lunar, radians(g))


def check(path):
    with path.open(encoding="utf-8", newline="") as file:
        rows = list(DictReader(file))
    (e, lunar, coupled), = {(float(r["annual_e"]), float(r["lunar_e"]), int(r["coupled"])) for r in rows}
    assert e in (0, 0.0167, 0.03, 0.05) and lunar in (0, 0.0549) and coupled in (0, 1)
    expected = set(product(range(0, 360, 5), range(0, 360 if lunar else 1, 15)))
    worst = delta = 0.0
    for r in rows:
        assert all(isfinite(float(r[key])) for key in ("trial_days", "circular_reference_days", "change_minutes"))
        f, g = int(r["annual_true_anomaly_deg"]), int(r["lunar_true_anomaly_deg"])
        expected.remove((f, g))
        reference = solve(0, 0, lunar, g, coupled)
        trial = solve(e, f, lunar, g, coupled)
        worst = max(worst, abs(trial - float(r["trial_days"])) * DAY,
                    abs(reference - float(r["circular_reference_days"])) * DAY)
        delta = max(delta, abs((trial - reference) * DAY - float(r["change_minutes"]) * 60))
    assert not expected and worst < 0.5 and delta < 0.5, (worst, delta)
    print(f"{path.name} verified {len(rows)} paired starts, maximum errors {worst:.5f} s (month) and {delta:.5f} s (change)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grids", nargs="+", type=Path)
    for path in parser.parse_args().grids:
        check(path)
