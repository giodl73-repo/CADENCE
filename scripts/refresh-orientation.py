"""Daily nutation contrasts and mean orbital normals for the offline charts."""
from datetime import date
import json
from pathlib import Path

import erfa
import numpy as np

ROOT = Path(__file__).resolve().parents[1]


def main():
    start, end = date(1990, 1, 1), date(2036, 1, 1)
    dates = np.arange((end - start).days) + (start - date(2000, 1, 1)).days - 0.5
    a = np.column_stack(erfa.nut00a(2451545.0, dates))
    b = np.column_stack(erfa.nut00b(2451545.0, dates))
    uas = 3600 * 1e6 * 180 / np.pi
    values = np.rint(np.column_stack((a, b - a)) * uas).astype(int)
    print("Samples, maximum absolute residuals (mas)", len(dates), abs(values[:, 2:]).max(axis=0) / 1000)
    orbital = {}
    stars = json.loads((ROOT / "web/data/stellar-frames.json").read_text(encoding="utf8"))
    for year, rot in stars["rotations"].items():
        plane = erfa.ltecm(float(year))
        if not np.allclose(rot[0], plane[0], atol=2e-13, rtol=0):
            raise ValueError(f"Equinox directions disagree at {year}")
        orbital[year] = plane[2].round(14).tolist()
    result = {"erfa": erfa.__version__, "startTT": start.isoformat(), "endTTExclusive": end.isoformat(),
              "units": "microarcseconds", "fields": ["psiA", "epsilonA", "psiBminusA", "epsilonBminusA"],
              "daily": values.tolist(), "eclipticICRS": orbital}
    (ROOT / "web/data/orientation.json").write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
