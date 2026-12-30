"""Reproduce the Mars–star crossings for question 154.

Get both excerpts with scripts/de441.py --part mars-early --part mars-late.
The VizieR table stays in target/. Run this script without --write to
validate an existing build input. Dependencies: NumPy and jplephem 2.24.
"""
import argparse
from contextlib import ExitStack
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
from jplephem.calendar import compute_julian_date

from de441 import ROOT, kernel, vectors

QUERY = ("https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=V/137D/XHIP&Vmag=%3C%3D3.5"
         "&-out=HIP,RAJ2000,DEJ2000,Plx,pmRA,pmDE,RV,e_Plx,e_pmRA,e_pmDE,e_RV,Vmag&-out.max=2000")
CATALOG = ROOT / "target/de441/xhip-bright.tsv"
OUTPUT = ROOT / "web/data/mars-crossings.json"
TARGET = 107556
MAS = np.deg2rad(1 / 3600000)
OBLIQUITY = np.deg2rad(84381.448 / 3600)
AU = 149597870.7
C = 299792.458 * 86400
START, STOP = compute_julian_date(1000), compute_julian_date(3000)


def ecliptic(vector):
    x, y, z = vector
    c, s = np.cos(OBLIQUITY), np.sin(OBLIQUITY)
    return np.array([x, c * y + s * z, c * z - s * y])


def catalogue(path):
    """Pick every V <= 3.50 star within one degree of the target's catalog latitude."""
    if path.is_file():
        raw = path.read_bytes()
    else:
        with urlopen(QUERY, timeout=60) as response:
            raw = response.read()
    text = raw.decode("utf-8", errors="replace")
    if "#Name: V/137D/XHIP" not in text or "Epoch=J1991.25" not in text:
        raise ValueError("Expected XHIP V/137D with positions at J1991.25")
    rows = sorted(line.rstrip() for line in text.splitlines() if line.split("\t")[0].strip().isdigit())
    digest = sha256("\n".join(rows).encode()).hexdigest()
    if len(rows) != 288 or digest != "aaff07444db9acdc6fa016f3201387634736b7980a12371d844d9fd9bd19e8f0":
        raise ValueError(f"Inspect the updated XHIP sample before using it: {digest}")
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
    entries = {}
    for row in rows:
        fields = row.split("\t")
        ra, dec = np.deg2rad(list(map(float, fields[1:3])))
        n = np.array([np.cos(dec)*np.cos(ra), np.cos(dec)*np.sin(ra), np.sin(dec)])
        east = np.array([-np.sin(ra), np.cos(ra), 0.0])
        lat = np.rad2deg(np.arcsin(ecliptic(n)[2]))
        entries[int(fields[0])] = (lat, n, east, fields)
    selected = {}
    for hip, (lat, n, east, fields) in entries.items():
        if abs(lat - entries[TARGET][0]) > 1:
            continue
        px, pm_ra, pm_dec, rv = map(float, fields[3:7])
        radius = AU / (px * MAS)
        velocity = (pm_ra*east + pm_dec*np.cross(n, east))*radius*MAS + rv*31557600*n
        selected[hip] = (lat, n*radius, velocity)
    if sorted(selected) != [26451, 65474, 78401, 84970, 90496, 92855, TARGET]:
        raise ValueError("Changed comparison sample")
    return selected


def sightlines(files, times):
    earth = vectors(files, 0, 3, times) + vectors(files, 3, 399, times)
    delay = np.zeros_like(times)
    for _ in range(4):
        mars = vectors(files, 0, 4, times - delay) - earth
        delay = np.linalg.norm(mars, axis=0) / C
    return earth, mars


def target(star, mode, times, earth):
    _, position, velocity = star
    years = (times - 2451545.0) / 365.25 + 8.75
    # Freeze the barycentric position at the catalog epoch for the motion check.
    drift = 0.0 if mode == "frozen" else velocity[:, None] * years
    return position[:, None] + drift - earth


def delta(mars, star, mode):
    if mode != "ra":
        mars, star = ecliptic(mars), ecliptic(star)
    return np.arctan2(mars[1]*star[0] - mars[0]*star[1], mars[0]*star[0] + mars[1]*star[1])


def difference(files, spec, times):
    star, mode = spec
    earth, mars = sightlines(files, times)
    return delta(mars, target(star, mode, times, earth), mode)


def sample(files, cases, step):
    """Share the costly Earth and light-time evaluations across comparison stars."""
    times = np.arange(START - 2 + (0.25 if step < 1 else 0), STOP + 2, step)
    angles = np.empty((len(cases), len(times)))
    for i in range(0, len(times), 32768):
        block = slice(i, i + 32768)
        jd = times[block]
        earth, mars = sightlines(files, jd)
        for j, (star, mode) in enumerate(cases.values()):
            angles[j, block] = delta(mars, target(star, mode, jd, earth), mode)
    return times, angles


def brackets(files, spec, times, a):
    # A near-stationary pair could cross twice inside one sampling step.
    # Insert each nearby extremum before testing signs. Ignore the ±pi wrap.
    slopes = np.diff(a)
    turns = np.flatnonzero((slopes[:-1] * slopes[1:] <= 0) &
                           (np.abs(a[1:-1]) < np.deg2rad(1))) + 1
    if turns.size:
        lo, hi = times[turns - 1], times[turns + 1]
        positive = slopes[turns - 1] > 0
        for _ in range(25):
            mid = (lo + hi) / 2
            rising = difference(files, spec, mid + .001) > difference(files, spec, mid - .001)
            lo, hi = np.where(rising == positive, mid, lo), np.where(rising == positive, hi, mid)
        extra = (lo + hi) / 2
        times = np.r_[times, extra]
        a = np.r_[a, difference(files, spec, extra)]
        order = np.argsort(times)
        times, a = times[order], a[order]
    crossed = ((a[:-1] < 0) != (a[1:] < 0)) & (np.abs(np.diff(a)) < np.pi)
    return times[:-1][crossed], times[1:][crossed], a[:-1][crossed] < 0


def crossings(files, spec, times, angles):
    lo, hi, rising = brackets(files, spec, times, angles)
    for _ in range(27):
        mid = (lo + hi) / 2
        left = (difference(files, spec, mid) < 0) == rising
        lo, hi = np.where(left, mid, lo), np.where(left, hi, mid)
    mid = (lo + hi) / 2
    include = (mid >= START) & (mid < STOP)
    jd = mid[include]
    star, mode = spec
    earth, mars = sightlines(files, jd)
    line = target(star, mode, jd, earth)
    if np.max(np.abs(delta(mars, line, mode))) > 1e-8:
        raise ValueError("Unresolved crossing")
    chord = mars / np.linalg.norm(mars, axis=0) - line / np.linalg.norm(line, axis=0)
    separation = np.rad2deg(2 * np.arcsin(np.linalg.norm(chord, axis=0) / 2))
    return jd, np.where(rising[include], 1, -1), separation


def generate(files, stars):
    cases = {str(hip): (stars[hip], "longitude") for hip in [TARGET, *sorted(stars.keys() - {TARGET})]}
    cases.update({mode: (stars[TARGET], mode) for mode in ("ra", "frozen")})
    first, check = sample(files, cases, 1), sample(files, cases, .5)
    result = {}
    for i, (key, spec) in enumerate(cases.items()):
        jd, sign, sep = crossings(files, spec, first[0], first[1][i])
        jd2, sign2, sep2 = crossings(files, spec, check[0], check[1][i])
        np.testing.assert_array_equal(sign, sign2)
        np.testing.assert_allclose(jd, jd2, atol=1e-7, rtol=0)
        np.testing.assert_allclose(sep, sep2, atol=1e-7, rtol=0)
        print(f"{key}: {len(jd)} events, {(sign < 0).sum()} westward, "
              f"max change {np.abs(jd - jd2).max()*86400:.6f} seconds", flush=True)
        result[key] = {"latitude": round(float(spec[0][0]), 3), "mode": spec[1],
                       "events": [[round(float(t), 6), int(d), round(float(s), 5)]
                                  for t, d, s in zip(jd, sign, sep, strict=True)]}
    return json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n"


def check_horizons(files, text):
    """Request light-time-corrected Mars vectors, including the near-cutoff example."""
    events = np.array(json.loads(text)[str(TARGET)]["events"])
    times, signs = events[:, 0], events[:, 1]
    near = (times > 2417600) & (times < 2418500)
    picks = np.unique(np.r_[np.linspace(0, len(times) - 1, 21, dtype=int),
                            np.flatnonzero(signs < 0), np.flatnonzero(near)])
    jd = times[picks]
    fields = dict(COMMAND="4", CENTER="500@399", EPHEM_TYPE="VECTORS", REF_PLANE="FRAME",
                  VEC_TABLE="1", TIME_TYPE="TDB", VEC_CORR="LT", OUT_UNITS="KM-S", CSV_FORMAT="YES",
                  TLIST_TYPE="JD", OBJ_DATA="NO")
    query = {k: f"'{v}'" for k, v in fields.items()}
    query["TLIST"] = ",".join(f"'{t:.6f}'" for t in jd)
    url = "https://ssd.jpl.nasa.gov/api/horizons.api?format=json&" + urlencode(query)
    with urlopen(url, timeout=90) as response:
        doc = json.load(response)
    result = doc.get("result", "")
    if "Mars Barycenter (4)" not in result or "Earth (399)" not in result or "$$SOE" not in result:
        raise ValueError(doc.get("error", "Unexpected Horizons response"))
    rows = [line.split(",") for line in result.split("$$SOE")[1].split("$$EOE")[0].strip().splitlines()]
    np.testing.assert_allclose([float(r[0]) for r in rows], jd, atol=1e-8, rtol=0)
    reference = np.array([r[2:5] for r in rows], dtype=float).T
    _, mars = sightlines(files, jd)
    error = np.linalg.norm(reference - mars, axis=0)
    if not np.all(error < .001):
        raise ValueError(f"Inspect {error.max():.6f} km disagreement and current reference solution")
    print(f"Horizons checked {len(jd)} Mars vectors. Largest difference {1000*error.max():.3f} m.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--xhip", type=Path, default=CATALOG)
    parser.add_argument("--write", action="store_true", help="replace the checked crossing series")
    parser.add_argument("--horizons", action="store_true", help="also compare 38 vectors with the JPL API")
    args = parser.parse_args()
    with ExitStack() as stack:
        files = {k: stack.enter_context(kernel("mars-" + k)) for k in ("early", "late")}
        text = generate(files, catalogue(args.xhip))
        if args.horizons:
            check_horizons(files, text)
    if args.write:
        OUTPUT.write_text(text, encoding="utf-8", newline="\n")
    elif text != OUTPUT.read_text(encoding="utf-8"):
        raise ValueError("Review changes to mars-crossings.json before using --write")


if __name__ == "__main__":
    main()
