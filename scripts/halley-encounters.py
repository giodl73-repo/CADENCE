"""Recalculate a bounded search along Halley's 1986 path (Q228).

Python with NumPy and Skyfield. Work files remain under target/. Reuse the
raw downloads with --cached. Only derived encounter parameters go to web/.
Skyfield's DE421 supplies the observer and solar altitude. JPL Horizons
supplies the topocentric astrometric comet track, VizieR the Hipparcos stars.
"""
import argparse
import csv
from datetime import datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
from skyfield.api import Loader, wgs84

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "target/qa"
START = datetime(1986, 4, 4, tzinfo=timezone.utc)
STEP = 300
RADIUS = 150_000
AU = 149597870.7
MAS = np.pi / 648000000


def sources(cached):
    hp, sp = CACHE / "halley-horizons.txt", CACHE / "hip-band.tsv"
    if not cached:
        CACHE.mkdir(parents=True, exist_ok=True)
        q = dict(COMMAND="DES=1P;CAP;", CENTER="coord@399", OBJ_DATA="NO", EPHEM_TYPE="OBSERVER",
                 START_TIME="1986-04-04", STOP_TIME="1986-04-14", STEP_SIZE="5m",
                 QUANTITIES="1,4,20", CSV_FORMAT="YES", EXTRA_PREC="YES", ANG_FORMAT="DEG",
                 SITE_COORD="149.07,-31.27,1.1", COORD_TYPE="GEODETIC")
        url = "https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode({
            "format": "json", **{k: "'" + v + "'" for k, v in q.items()}})
        with urlopen(url, timeout=120) as stream:
            h = json.load(stream)["result"]
        if "$$SOE" not in h or "1P/Halley" not in h:
            raise ValueError("Check the Horizons comet identity")
        hp.write_text(h, encoding="utf-8", newline="\n")
        url = "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?" + urlencode({
            "-source": "I/239/hip_main", "-out.max": "unlimited",
            "-out": "HIP,Vmag,RAICRS,DEICRS,pmRA,pmDE,Plx,_RA.icrs,_DE.icrs",
            "RAICRS": "205..267", "DEICRS": "-51..-40", "Vmag": "<10.01"}, safe="/,")
        with urlopen(url, timeout=120) as stream:
            data = stream.read()
        if b"HIP\tVmag" not in data or b"truncated" in data.lower():
            raise ValueError("Check VizieR response and row limit")
        sp.write_bytes(data)
    track = hp.read_text(encoding="utf-8").split("$$SOE")[1].split("$$EOE")[0].strip().splitlines()
    catalog = [r for r in sp.read_text(encoding="utf-8").splitlines() if r.strip() and not r.startswith("#")][3:]
    return track, catalog


def unit(ra, dec):
    ra, dec = np.radians(ra), np.radians(dec)
    return np.array([np.cos(ra)*np.cos(dec), np.sin(ra)*np.cos(dec), np.sin(dec)]).T


def digest(rows):
    return hashlib.sha256("\n".join(rows).encode("utf-8")).hexdigest()


def calculate(track, catalog):
    records = list(csv.reader(track))
    if len(records) != 2881:
        raise ValueError("Expected ten days with both endpoints")
    for i, record in enumerate(records):
        t = START + timedelta(seconds=i * STEP)
        if record[0].strip() != t.strftime("%Y-Apr-%d %H:%M"):
            raise ValueError("Nonuniform timestamps")
    ra, dec, alt, distance = np.array([[float(r[j]) for j in (3, 4, 6, 7)] for r in records]).T
    path = unit(ra, dec)
    if not (205.5 < ra.min() < ra.max() < 266.5 and -50.5 < dec.min() < dec.max() < -40.5):
        raise ValueError("Query a wider star catalog region")
    stars = []
    for row in catalog:
        cells = row.split("\t")[:7]
        if len(cells) == 7 and all(s.strip() for s in cells):
            stars.append(list(map(float, cells)))
    data = np.array(stars)
    if not np.isfinite(data).all() or data[:, 1].max() > 10 or len(set(data[:, 0])) != len(data):
        raise ValueError("Invalid or duplicated stars")
    # Coarse dot-product screen, then include stellar motion and parallax.
    dots = unit(data[:, 2], data[:, 3]) @ path.T
    idx = np.argmax(dots, axis=1)
    mask = dots.max(axis=1) > np.cos(np.radians(.25))
    candidates, idx = data[mask], idx[mask]
    cache = ROOT / "target/lunar-qa/data"
    cache.mkdir(parents=True, exist_ok=True)
    load = Loader(str(cache))
    eph = load("de421.bsp")
    clock = load.timescale()
    observer = eph["earth"] + wgs84.latlon(-31.27, 149.07, elevation_m=1100)
    at = clock.utc(1986, 4, 4, second=np.arange(len(records)) * STEP)
    position = observer.at(at)
    sun_alt = position.observe(eph["sun"]).apparent().altaz()[0].degrees
    results = []
    for (hip, mag, alpha, delta, pma, pmd, plx), j in zip(candidates, idx):
        # Linear tangential motion from J1991.25. No radial velocities.
        east = unit(alpha + 90, 0)
        base = unit(alpha, delta)
        motion = MAS * (pma * east + pmd * np.cross(base, east))
        star = base + np.outer(at.J - 1991.25, motion) - max(plx, 0) * MAS * position.position.au.T
        star /= np.linalg.norm(star, axis=1)[:, None]
        gap = (path - star) * (distance * AU)[:, None]
        j = np.linalg.norm(gap, axis=1).argmin()
        if j == 0 or j + 1 == len(records):
            continue
        # Interpolate the relative vector over the nearest three samples.
        r = gap[j]
        velocity = (gap[j + 1] - gap[j - 1]) / (2 * STEP)
        acceleration = (gap[j + 1] + gap[j - 1] - 2 * r) / STEP**2
        dt = 0.
        for _ in range(5):
            x = r + velocity * dt + .5 * acceleration * dt**2
            v = velocity + acceleration * dt
            dt -= (x @ v) / (v @ v + x @ acceleration)
        miss = np.linalg.norm(x)
        if miss > RADIUS:
            continue
        if abs(dt) > STEP:
            raise ValueError("Minimum outside bracket")
        stamp = START + timedelta(seconds=float(j * STEP + dt))
        def altitude(values):
            return round(float(np.interp(dt / STEP, [-1, 0, 1], values[j-1:j+2])), 3)
        results.append([int(hip), mag, stamp.strftime("%Y-%m-%dT%H:%M:%SZ"), round(float(miss), 2),
                        round(float(np.linalg.norm(v)), 4), altitude(alt), altitude(sun_alt)])
    if len(stars) < 1000 or not results:
        raise ValueError("No matching track sample")
    return {"clock": "UTC", "start": "1986-04-04", "end": "1986-04-14", "site": [-31.27, 149.07, 1.1],
            "stepSeconds": STEP, "maxRadiusKm": RADIUS, "samples": len(track),
            "stars": len(stars), "incomplete": len(catalog) - len(stars),
            "trackDigest": digest(track), "catalogDigest": digest(catalog),
            "columns": ["HIP", "V", "closest", "missKm", "speedKmS", "altDeg", "sunDeg"],
            "rows": sorted(results, key=lambda r: r[2])}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cached", action="store_true")
    config = parser.parse_args()
    result = calculate(*sources(config.cached))
    print(result["stars"], "stars,", len(result["rows"]), "minima. Closest:", min(result["rows"], key=lambda r: r[3]))
    (ROOT / "web/data/halley-passes.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
