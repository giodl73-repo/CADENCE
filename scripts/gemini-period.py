"""Q300. Independent ZTF checks of ATO J099.9957+19.9982.

Optional Astropy and NumPy. Photometry is downloaded to target/ only.
Source and credit: Zwicky Transient Facility, NASA/IPAC IRSA.
https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html
"""
from collections import defaultdict
import csv
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from astropy.timeseries import LombScargle

SOURCE = "https://irsa.ipac.caltech.edu/cgi-bin/ZTF/nph_light_curves?POS=CIRCLE+99.99579+19.99825+0.0125&FORMAT=csv"
CACHE = Path(__file__).resolve().parents[1] / "target/gemini/gemini.csv"
P = 0.780466  # hypothesis from the public question, days
SPLIT = 2459945.5  # 2023 Jan 1
COORDS = (99.99579, 19.99825)


def grouped(path):
    groups = defaultdict(list)
    with path.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if int(row["catflags"]) == 0 and 0 < float(row["magerr"]) < .1:
                groups[row["filtercode"], row["oid"]].append(
                    [float(row[k]) for k in ("hjd", "mag", "magerr", "ra", "dec")])
    for (band, oid), records in groups.items():
        data = np.array(records)
        ra, dec = np.median(data[:, 3:], axis=0)
        distance = 3600 * np.hypot((ra - COORDS[0]) * np.cos(np.deg2rad(COORDS[1])), dec - COORDS[1])
        yield band, oid, distance, data


def fit(t, y, errors, fields, train, harmonics):
    # HJD times, one independent zero point for each field-specific object
    # ID, and either two harmonics of P or four harmonics of 2P. The second
    # fit adds the odd terms that distinguish successive short cycles.
    phase = 2 * np.pi * (t - 2458882.924) / (2 * P)
    design = np.column_stack(
        [fields == k for k in np.unique(fields)] +
        [fn(j * phase) for j in harmonics for fn in [np.cos, np.sin]])
    beta, _, rank, _ = np.linalg.lstsq(design[train] / errors[train, None],
                                        y[train] / errors[train], rcond=None)
    if rank < design.shape[1]:
        raise ValueError("Check object IDs in training split")
    test = ~train
    predicted = design[test] @ beta
    return 1000 * np.sqrt(np.mean((y[test] - predicted) ** 2))


def main():
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        with urlopen(SOURCE, timeout=180) as response:
            data = response.read()
        if not data.startswith(b"oid,expid,hjd"):
            raise ValueError("Unexpected IRSA table")
        CACHE.write_bytes(data)
    print("Input checksum", sha256(CACHE.read_bytes()).hexdigest())
    records = list(grouped(CACHE))
    for band in ["zg", "zr", "zi"]:
        targets = [(oid, a) for b, oid, r, a in records if b == band and r <= 1]
        data = np.vstack([a for _, a in targets])
        t, y, error = data[:, :3].T
        fields = np.concatenate([np.repeat(oid, len(a)) for oid, a in targets])
        normalized = np.concatenate([a[:, 1] - np.median(a[:, 1]) for _, a in targets])
        order = np.argsort(t)
        model = LombScargle(t[order], normalized[order], dy=error[order])
        freq, power = model.autopower(minimum_frequency=.2, maximum_frequency=5, samples_per_peak=8)
        train = t < SPLIT
        print(band, "n", len(data), "peak d", round(1 / freq[np.argmax(power)], 8),
              "test n", np.sum(~train))
        for js in [(2, 4), (1, 2, 3, 4)]:
            print("Harmonics of 2P", js, "test RMS (mmag)",
                  round(fit(t, y, error, fields, train, js), 4))
        # A neighbor can leak light into a large aperture. Check the
        # closest well-sampled resolved neighbor in the same filter.
        neighbors = [(r, oid, a) for b, oid, r, a in records if b == band and r > 1 and len(a) >= 60]
        distance, oid, a = min(neighbors, key=lambda x: (round(x[0]), -len(x[2])))
        control = LombScargle(a[:, 0], a[:, 1], dy=a[:, 2])
        print("Neighbor", oid, f"{distance:.1f} arcsec", len(a),
              "power at P vs target", round(control.power(1 / P), 5), round(model.power(1 / P), 5))
    print("Closest other catalog track",
          min((r, b, oid, len(a)) for b, oid, r, a in records if r > 1))


if __name__ == "__main__":
    main()
