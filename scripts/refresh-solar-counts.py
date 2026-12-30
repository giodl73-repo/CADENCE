"""Daily DE441 Sun-to-barycenter counts. Prepare the excerpts with scripts/de441.py."""
from contextlib import ExitStack
import json

import numpy as np
from jplephem.calendar import compute_julian_date
from de441 import ROOT, kernel, vectors

RADII = np.array([695370, 695700, 696030])
FIRST = -10000
STOP = 2101


def main():
    starts = np.array([compute_julian_date(y) for y in range(FIRST, STOP + 1)])
    results = []
    with ExitStack() as stack:
        files = {k: stack.enter_context(kernel(k)) for k in ("ancient", "historical", "modern")}
        for i in range(0, STOP - FIRST, 50):
            dates = starts[i:i + 51]
            jd = np.arange(dates[0], dates[-1], 0.5)
            distances = np.linalg.norm(vectors(files, 0, 10, jd), axis=0)
            outside = distances[:, None] > RADII
            indices = (dates[:-1] - dates[0]).astype(int)
            counts = np.add.reduceat(outside[::2], indices, axis=0)
            checks = np.add.reduceat(outside[1::2, 1], indices)
            for days, row, noon in zip(np.diff(dates), counts, checks):
                results.append([int(days), *map(int, row), int(noon)])
        # Compare the nominal radius with the separate monthly Horizons table.
        archive = json.loads((ROOT / "web/data/solar-barycenter.json").read_text(encoding="utf8"))
        jd = np.array([row[1] for row in archive["rows"]])
        expected = np.array([row[2:5] for row in archive["rows"]])
        # Horizons exports J2000 ecliptic, while the SPK is equatorial.
        e = np.deg2rad(84381.448 / 3600)
        tilt = np.array([[1, 0, 0], [0, np.cos(e), np.sin(e)], [0, -np.sin(e), np.cos(e)]])
        diff = np.linalg.norm((tilt @ vectors(files, 0, 10, jd)).T - expected, axis=1)
        print("Max monthly difference (km)", diff.max())
        if diff.max() > 5:
            raise ValueError("Check the source kernels or Horizons time scale")
    if len(results) != STOP - FIRST:
        raise ValueError("Incomplete coverage")
    for selected in [results, results[1750 - FIRST:2030 - FIRST]]:
        n, lo, normal, high, noon = np.sum(selected, axis=0)
        print(len(selected), n, normal, 100 * np.array([lo, normal, high, noon]) / n)
    data = {"source": "JPL DE441, Solar System barycenter to Sun, 00 and 12 TDB",
            "firstYear": FIRST, "lastYear": STOP - 1, "radiiKm": RADII.tolist(),
            "columns": ["days", "low", "nominal", "high", "noon nominal"], "years": results}
    (ROOT / "web/data/solar-counts.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
