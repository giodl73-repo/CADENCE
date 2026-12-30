"""Check BOM RMM phases via IRI. Keep eight near-edge examples, one in each sector."""
from datetime import date
from io import BytesIO
import json
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from scipy.io import netcdf_file

SOURCE = "https://iridl.ldeo.columbia.edu/SOURCES/.BoM/.MJO/.RMM/data.nc"
ROOT = Path(__file__).resolve().parents[1]


def main():
    with urlopen(SOURCE, timeout=60) as response, netcdf_file(BytesIO(response.read()), mmap=False) as nc:
        days, a, b, phase, amp = [nc.variables[k][:].astype(float) for k in ("T", "RMM1", "RMM2", "phase", "amplitude")]
    jdn = 1721425
    if date.fromordinal(int(days[0]) - jdn) != date(1974, 6, 1) or not np.all(np.diff(days) == 1):
        raise ValueError("Unexpected time axis")
    selection = (days <= date(2025, 12, 31).toordinal() + jdn)
    valid = selection & (phase >= 1) & (phase <= 8) & (np.maximum(abs(a), abs(b)) < 100)
    angle = (np.degrees(np.arctan2(b, a)) + 180) % 360
    sectors = (angle // 45) + 1
    if np.any(sectors[valid] != phase[valid]) or not np.allclose(np.hypot(a[valid], b[valid]), amp[valid], atol=1e-4):
        raise ValueError("Daily phase or amplitude mismatch")
    examples = []
    near = np.minimum(angle % 45, 45 - angle % 45)
    for i in range(1, 9):
        subset = valid & (phase == i) & (days >= date(2024, 1, 1).toordinal() + jdn)
        k = np.argmin(np.where(subset, near, np.inf))
        if not subset[k]:
            raise ValueError("No example available")
        examples.append([date.fromordinal(int(days[k]) - jdn).isoformat(),
                         round(a[k], 7), round(b[k], 7), i, round(amp[k], 7)])
    data = {"source": SOURCE, "first": "1974-06-01", "last": "2025-12-31",
            "tested": int(valid.sum()), "excluded": int(selection.sum() - valid.sum()),
            "examples": examples}
    print(data)
    (ROOT / "web/data/rmm-checks.json").write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
