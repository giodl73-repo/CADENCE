"""Compare the same present solar phase point in two Galactic potentials."""
import json
from pathlib import Path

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


def integrate(potential, r_scale, v_scale, age, state):
    orbit = Orbit(state, ro=r_scale, vo=v_scale)
    orbit.integrate(-age * u.Myr, potential, method="odeint", rtol=1e-10, atol=1e-10)
    time = -age * u.Myr
    radius, z, radial_velocity, angle = (getattr(orbit, name)(time)
                                        for name in ("R", "z", "vR", "phi"))
    turns = -np.unwrap(angle) / (2 * np.pi)
    if np.any(np.diff(turns) <= 0):
        raise RuntimeError("Expected prograde motion throughout the integration")
    return {
        "planeMyr": crossings(age, z),
        "radialTurnMyr": crossings(age, radial_velocity),
        "azimuthReturnMyr": np.round(np.interp(
            np.arange(1, int(turns[-1]) + 1), turns, age
        ), 3).tolist(),
        "samples": [[round(float(value), 6) for value in sample]
                    for sample in zip(age, radius, z * 1000, turns)][::10],
    }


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
        result = integrate(potential, ro, vo, age, state)
        refined = integrate(potential, ro, vo, np.linspace(0, 550, 11001), state)
        for key in ("planeMyr", "radialTurnMyr", "azimuthReturnMyr"):
            if not np.allclose(result[key], refined[key], atol=.01, rtol=0):
                raise RuntimeError(f"{name} {key} changed after refining the output grid")
        results[name] = result
    path = Path(__file__).resolve().parents[1] / "web/data/galactic-potentials.json"
    path.write_text(json.dumps(results, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
