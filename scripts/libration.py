"""Reproduce the Q260 lunar orientation check. Requires Skyfield and NumPy.

The first run downloads JPL DE421 files to target/lunar-qa/data. Source
conventions follow https://rhodesmill.org/skyfield/planetary.html .
"""
from pathlib import Path

import numpy as np
from skyfield.api import Loader, PlanetaryConstants


def angles(rotation, earth_direction, north):
    """Geometric sub-Earth longitude, latitude and axis PA east of north."""
    direction = earth_direction / np.linalg.norm(earth_direction)
    x, y, z = rotation @ direction
    los = -direction
    east = np.cross(north, los)
    if np.linalg.norm(east) < 1e-12:
        raise ValueError("Celestial north is undefined at a celestial pole")
    east /= np.linalg.norm(east)
    up = np.cross(los, east)
    pole = rotation.T @ np.array([0., 0., 1.])
    if np.hypot(pole @ east, pole @ up) < 1e-12:
        raise ValueError("Lunar axis has no projected direction")
    return np.degrees([np.arctan2(y, x), np.arctan2(z, np.hypot(x, y)),
                       np.arctan2(pole @ east, pole @ up)])


if __name__ == "__main__":
    cache = Path(__file__).resolve().parents[1] / "target/lunar-qa/data"
    cache.mkdir(parents=True, exist_ok=True)
    load = Loader(str(cache))
    constants = PlanetaryConstants()
    constants.read_text(load("moon_080317.tf"))
    constants.read_binary(load("moon_pa_de421_1900-2050.bpc"))
    frame = constants.build_frame_named("MOON_ME_DE421")
    eph = load("de421.bsp")
    t = load.timescale().utc(2019, 12, 20, 11, 5)
    vector = (eph["earth"] - eph["moon"]).at(t).position.km
    result = angles(frame.rotation_at(t), vector, t.M[2])
    print(t.utc_iso(), "L, B, C (deg)", result.round(6))
    # JPL Horizons, 301 from 500@399, observer quantities 14 and 17.
    np.testing.assert_allclose(result, [1.521564, -6.749909, 22.4539], atol=.003, rtol=0)
