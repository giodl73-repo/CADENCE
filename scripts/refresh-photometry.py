"""Rebuild Kepler teaching series and the selected binary ephemerides.

Python with astropy, numpy and scipy. A clean cache requests the remote
snapshots. The JSON records the exact input digests for reproducibility.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen
import json
import re

from astropy.io import fits
import numpy as np
from scipy.ndimage import median_filter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "web/data"
KEPLER = "https://stpubdata.s3.amazonaws.com/kepler/public/lightcurves/"
TIDAK = "https://www.as.up.krakow.pl/ephem/"
QUARTERS = ["2009166043257", "2009259160929", "2009350155506", "2010078095331"]
TARGETS = ["RT And", "TW And", "R Ara", "IM Aur", "ZZ Boo", "SV Cam", "R CMa",
           "RZ Cas", "U Cep", "TZ Eri", "TX Her", "AR Lac", "VV Ori", "U Peg",
           "RT Per", "AI Phe", "V Pup", "U Sge", "W UMa"]


def get(cache, name, url, audit):
    path = cache / name
    if not path.exists():
        with urlopen(url, timeout=60) as response:
            path.write_bytes(response.read())
    audit[name] = [url, sha256(path.read_bytes()).hexdigest()]
    return path


def light_curve(cache, kic):
    sources, samples, sizes = {}, [], []
    key = str(kic).zfill(9)
    for q, timestamp in enumerate(QUARTERS, 1):
        name = f"kplr{key}-{timestamp}_llc.fits"
        path = get(cache, name, f"{KEPLER}{key[:4]}/{key}/{name}", sources)
        with fits.open(path) as hdus:
            head, light = hdus[0].header, hdus[1]
            if (head["KEPLERID"], head["QUARTER"], head["DATA_REL"]) != (kic, q, 25):
                raise ValueError(f"Unexpected object, quarter or release in {name}")
            if (light.header["TIMESYS"], light.header["BJDREFI"], light.header["BJDREFF"]) != ("TDB", 2454833, 0):
                raise ValueError(f"Check clock in {name}")
            t, f, flag = (light.data[key] for key in ["TIME", "PDCSAP_FLUX", "SAP_QUALITY"])
            good = np.isfinite(t) & np.isfinite(f) & (f > 0) & (flag == 0)
            t, f = t[good].astype(float), f[good].astype(float)
            if len(t) < 1000 or min(np.diff(t)) <= 0:
                raise ValueError(f"Check samples in {name}")
            if kic == 8644288:
                # Keep the transit time scale short compared to the baseline.
                # Break the filter at gaps larger than three cadence intervals.
                baseline = np.empty_like(f)
                split = np.flatnonzero(np.diff(t) > 3 * light.header["TIMEDEL"]) + 1
                for run in np.split(np.arange(len(t)), split):
                    if len(run) < 49:
                        baseline[run] = np.nan
                    else:
                        baseline[run] = median_filter(f[run], size=97, mode="reflect")
                t, flux = t[np.isfinite(baseline)], (f / baseline)[np.isfinite(baseline)]
            else:
                flux = f / np.median(f)
            samples.extend([round(float(day), 7), int(value), q]
                           for day, value in zip(t, np.rint((flux - 1) * 1e6)))
            sizes.append(len(t))
    if not np.all(np.diff([row[0] for row in samples]) > 0):
        raise ValueError("Quarter order or duplicate time")
    print(kic, sizes, sum(sizes))
    return {"kic": kic, "sources": sources, "counts": sizes, "samples": samples}


def binaries(cache):
    sources = {}
    pos = get(cache, "allstars", TIDAK + "allstars-cat.txt", sources).read_text(encoding="latin1").splitlines()
    els = get(cache, "elements", TIDAK + "EPHEM.TXT", sources).read_text(encoding="latin1").splitlines()
    stars = []
    # Algol is absent under that name in allstars-cat. Use the cited
    # AAVSO VSX position and rounded visual range for this bright example.
    algol = next(t for t in els if t.startswith("PER BET") and "PRI" in t)
    stars.append(["Algol", 47.04221, 40.95567, 1.3, float(algol[14:25]),
                  float(algol.split()[5]), algol.split()[-2]])
    for name in TARGETS:
        var, con = name.split()
        i = next(i for i, text in enumerate(pos) if text.split()[:2] == [var, con])
        peak, faint = map(float, pos[i].split()[2:5:2])
        h, m, s, deg, arcmin, arcsec, epoch = pos[i + 1].split()[:7]
        if epoch != "2000":
            raise ValueError(name)
        ra = 15 * (int(h) + int(m) / 60 + float(s) / 3600)
        dec = (-1 if deg.startswith("-") else 1) * (abs(int(deg)) + int(arcmin) / 60 + float(arcsec) / 3600)
        elems = next(t for t in els if t.upper().split()[:3] in
                     [[con.upper(), var, "PRI"], [con.upper(), var, "ALL"]])
        match = re.search(r"(\d{7}\.\d+)\s*\(.*?\)\s+([\d.]+)\s*\(", elems)
        t0, period = map(float, match.groups())
        if not 0 < faint - peak < 10 or not 0.2 < period < 30 or abs(t0 - 2452500) > 50:
            raise ValueError(name)
        stars.append([name, round(ra, 6), round(dec, 6), round(faint - peak, 3),
                      t0, period, elems.split()[-2]])
    return {"sources": sources, "fields": ["name", "RA_deg", "Dec_deg", "V_range_mag",
                                           "epoch_HJD", "period_d", "fit_years"], "stars": stars}


def main(cache):
    cache.mkdir(exist_ok=True, parents=True)
    photometry = {"fields": ["BJD_TDB-2454833", "relative_flux_ppm", "quarter"],
                  "binary": light_curve(cache, 9832227), "planet": light_curve(cache, 8644288)}
    for name, obj in [("binary-minima", binaries(cache)), ("photometry", photometry)]:
        (OUT / (name + ".json")).write_text(json.dumps(obj, separators=(",", ":")) + "\n",
                                           encoding="utf8", newline="\n")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--cache", type=Path, default=ROOT / "target/photometry")
    main(parser.parse_args().cache)
