"""Integrate nearby XHIP stars in the same MWPotential2014 as the solar track.

Use the Python 3.12 environment documented in guides/galactic-cadences.md.
No network queries. Inputs and the independent solar trajectory are bundled.
"""
from pathlib import Path
import json

import numpy as np
from astropy import units as u
from astropy.coordinates import Galactocentric, SkyCoord, galactocentric_frame_defaults
from galpy.orbit import Orbit
from galpy.potential import MWPotential2014

DATA = Path(__file__).resolve().parents[1] / "web/data"
NAMES = ["Alpha Centauri A", "Sirius", "Vega", "Regulus"]


def initial(row, frame):
    _, ra, dec, px, pm_ra, pm_dec, rv = row[:7]
    star = SkyCoord(ra=ra*u.deg, dec=dec*u.deg, distance=(1000/px)*u.pc,
                    pm_ra_cosdec=pm_ra*u.mas/u.yr, pm_dec=pm_dec*u.mas/u.yr,
                    radial_velocity=rv*u.km/u.s, frame="icrs").transform_to(frame)
    return star.cartesian.xyz.to_value(u.pc), star.velocity.d_xyz.to_value(u.km/u.s)


def cylinder(position, velocity):
    # galpy has positive azimuth along disk rotation. Convert back to
    # right-handed Astropy axes before storing any output.
    x, y, z = position
    vx, vy, vz = velocity
    r = np.hypot(x, y)
    return [r*u.pc, (x*vx + y*vy)/r*u.km/u.s, (y*vx - x*vy)/r*u.km/u.s,
            z*u.pc, vz*u.km/u.s, np.arctan2(y, -x)*u.rad]


def integrate(pos, vel, time):
    orbit = Orbit(cylinder(pos, vel), ro=8, vo=220)
    orbit.integrate(time*u.Myr, MWPotential2014, method="odeint", rtol=1e-11, atol=1e-11)
    r = np.stack([-orbit.x(time*u.Myr), orbit.y(time*u.Myr), orbit.z(time*u.Myr)], axis=-1) * 1000
    np.testing.assert_allclose(r[0], pos, atol=1e-6, rtol=0)
    if not np.isfinite(r).all():
        raise ValueError("Non-finite trajectory")
    return r


def main():
    stars = json.loads((DATA / "stellar-frames.json").read_text(encoding="utf8"))
    ref = json.loads((DATA / "galactic-potentials.json").read_text(encoding="utf8"))
    with galactocentric_frame_defaults.set("v4.0"):
        frame = Galactocentric()
    z = frame.z_sun.to_value(u.pc)
    sun = np.array([-np.sqrt(frame.galcen_distance.to_value(u.pc)**2 - z**2), 0., z])
    velocity = frame.galcen_v_sun.d_xyz.to_value(u.km/u.s)
    # A basis of unit ICRS position offsets with the translation removed.
    axes = SkyCoord(x=[1, 0, 0]*u.kpc, y=[0, 1, 0]*u.kpc, z=[0, 0, 1]*u.kpc,
                    representation_type="cartesian", frame="icrs").transform_to(frame)
    matrix = (axes.cartesian.xyz.to_value(u.pc) - sun[:, None]) / 1000
    np.testing.assert_allclose(matrix @ matrix.T, np.eye(3), atol=1e-13, rtol=0)
    np.testing.assert_allclose(np.linalg.det(matrix), 1, atol=1e-13, rtol=0)
    states = [(sun, velocity)] + [initial(stars["stars"][name], frame) for name in NAMES]
    results = {"epoch": stars["epoch"], "names": ["Sun", *NAMES],
               "velocityKms": np.round([v for _, v in states], 9).tolist(),
               "icrsToCenter": np.round(matrix, 15).tolist(),
               "units": "Myr from epoch, Galactocentric x,y,z in pc",
               "model": "Astropy v4.0, MWPotential2014"}
    for key, step, nr in [("near", 0.001, 500), ("disk", 0.5, 550)]:
        times = np.arange(nr + 1) * step
        orbits = []
        for pos, vel in states:
            past = integrate(pos, vel, -times)
            future = integrate(pos, vel, times)
            orbit = np.concatenate([past[:0:-1], future])
            if key == "near":
                v = (orbit[nr+1] - orbit[nr-1]) / (2*step) * (u.pc/u.Myr).to(u.km/u.s)
                np.testing.assert_allclose(v, vel, atol=0.0001)
            if key == "disk" and not orbits:
                old = np.array(ref["MWPotential2014"]["samples"][:276])
                expected = np.column_stack([old[:, 1] * -1000 * np.cos(old[:, 3] * 2*np.pi),
                                            old[:, 1] * -1000 * np.sin(old[:, 3] * 2*np.pi), old[:, 2]])
                error = np.linalg.norm(expected - past[::2], axis=1).max()
                print("Maximum deviation from bundled solar track (pc)", error)
                if error > .07:
                    raise ValueError("Check solar trajectory and units")
            orbits.append(orbit)
        positions = np.stack(orbits, axis=1)
        print(key, "maximum relative distance (pc)",
              np.linalg.norm(positions - positions[:, :1], axis=2).max())
        results[key] = {"step": step, "positions": np.round(positions, 5).tolist()}
    np.testing.assert_allclose(np.array(results["near"]["positions"])[::500],
                               np.array(results["disk"]["positions"])[549:552], atol=.00002, rtol=0)
    (DATA / "neighborhood.json").write_text(json.dumps(results, separators=(",", ":")) + "\n",
                                           encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
