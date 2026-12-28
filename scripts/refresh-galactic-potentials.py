"""Compare the same present solar phase point in two Galactic potentials."""
import json
from pathlib import Path
from itertools import product

import numpy as np
from astropy import units as u
from astropy.coordinates import Galactocentric, galactocentric_frame_defaults
from galpy.orbit import Orbit
from galpy.potential import MWPotential2014
from galpy.potential.mwpotentials import McMillan17


def crossings(ages, values):
    indices = np.flatnonzero(np.signbit(values[:-1]) != np.signbit(values[1:]))
    return [round(float(ages[i] - values[i] * (ages[i + 1] - ages[i]) /
                        (values[i + 1] - values[i])), 3) for i in indices
            if not (i == 0 and values[0] == 0)]


def integrate(potential, r_scale, v_scale, age, state, include_track=True):
    orbit = Orbit(state, ro=r_scale, vo=v_scale)
    orbit.integrate(-age * u.Myr, potential, method="odeint", rtol=1e-10, atol=1e-10)
    time = -age * u.Myr
    radius, z, radial_velocity, angle = (getattr(orbit, name)(time)
                                        for name in ("R", "z", "vR", "phi"))
    turns = -np.unwrap(angle) / (2 * np.pi)
    if np.any(np.diff(turns) <= 0):
        raise RuntimeError("Expected prograde motion throughout the integration")
    result = {
        "planeMyr": crossings(age, z),
        "radialTurnMyr": crossings(age, radial_velocity),
        "azimuthReturnMyr": np.round(np.interp(
            np.arange(1, int(turns[-1]) + 1), turns, age
        ), 3).tolist(),
    }
    if include_track:
        result["samples"] = [[round(float(value), 6) for value in sample]
                             for sample in zip(age, radius, z * 1000, turns)][::10]
    return result


def solar_variants(frame):
    distance = frame.galcen_distance.to_value(u.kpc)
    height = frame.z_sun.to_value(u.pc)
    vx, vy, vz = frame.galcen_v_sun.d_xyz.to_value(u.km / u.s)
    angular_speed = vy / distance
    # Shift one measured input at a time. Tying vT to distance preserves the
    # distance dependence in the Sgr A* proper-motion estimate.
    scales = (0.031, 0.3, 0.74, 4.74047 * 0.026, 0.37)
    center = (distance, height, vx, angular_speed, vz)
    for index, sign in product(range(len(center)), (-1, 1)):
        shifted = list(center)
        shifted[index] += sign * scales[index]
        d, z, inward, angular, vertical = shifted
        yield [np.sqrt(d**2 - (z / 1000)**2) * u.kpc,
               -inward * u.km/u.s, d * angular * u.km/u.s,
               z * u.pc, vertical * u.km/u.s, 0 * u.rad]


def main():
    with galactocentric_frame_defaults.set("v4.0"):
        frame = Galactocentric()
    height = frame.z_sun
    radius = np.sqrt(frame.galcen_distance ** 2 - height ** 2)
    vx, vy, vz = frame.galcen_v_sun.d_xyz
    state = [radius, -vx, vy, height, vz, 0 * u.rad]
    age = np.linspace(0, 550, 5501)
    results = {}
    for name, potential, ro, vo in [
        ("MWPotential2014", MWPotential2014, 8, 220),
        ("McMillan17", McMillan17, 8.21, 233.1),
    ]:
        print(f"Integrating {name} nominal trajectory and solar input variants", flush=True)
        result = integrate(potential, ro, vo, age, state)
        refined = integrate(potential, ro, vo, np.linspace(0, 550, 11001), state)
        for key in ("planeMyr", "radialTurnMyr", "azimuthReturnMyr"):
            if not np.allclose(result[key], refined[key], atol=.01, rtol=0):
                raise RuntimeError(f"{name} {key} changed after refining the output grid")
        variants = [result] + [integrate(potential, ro, vo, age, variant, include_track=False)
                               for variant in solar_variants(frame)]
        result["solarSensitivity"] = {
            key: [[min(ages), max(ages), len(ages)]
                  for index in range(len(result[key]))
                  if (ages := [run[key][index] for run in variants if index < len(run[key])])]
            for key in ("planeMyr", "radialTurnMyr", "azimuthReturnMyr")
        }
        results[name] = result
    path = Path(__file__).resolve().parents[1] / "web/data/galactic-potentials.json"
    path.write_text(json.dumps(results, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
