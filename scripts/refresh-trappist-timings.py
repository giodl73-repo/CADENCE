"""Extract observed transit times from Ducrot et al. 2020 tables A.4 and A.5."""
import csv
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv"
CATALOG = "https://doi.org/10.26093/cds/vizier.36400112"
tables = {"a4": 3.6, "a5": 4.5}
rows = []
sources = []
for table, channel in tables.items():
    url = f"{ROOT}?-source=J/A%2BA/640/A112/table{table}&-out.max=unlimited"
    sources.append(url)
    with urlopen(url, timeout=25) as response:
        lines = response.read().decode("utf-8").splitlines()
    for row in csv.reader(lines, delimiter="\t"):
        if len(row) != 6 or row[0] not in ("b", "c", "d", "e", "f", "g", "h"):
            continue
        planet, epoch, timing, uncertainty, *_ = row
        rows.append([planet, int(epoch), round(2450000 + float(timing), 5), float(uncertainty), channel])

expected = {"b": 54, "c": 39, "d": 20, "e": 17, "f": 13, "g": 9, "h": 7}
if len({(row[0], row[1]) for row in rows}) != len(rows) or any(
    sum(row[0] == planet for row in rows) != count for planet, count in expected.items()
):
    raise ValueError("The timing archive differs from the expected 159 distinct planet epochs.")
rows.sort(key=lambda row: row[2])
if not all(2457000 < time < 2459000 and uncertainty > 0 for _, _, time, uncertainty, _ in rows):
    raise ValueError("Timing or uncertainty out of bounds.")
target = Path(__file__).resolve().parents[1] / "web/data/trappist-timings.json"
target.write_text(json.dumps({"source": CATALOG, "tables": sources, "columns": [
    "planet", "transit_epoch", "observed_bjd_tdb", "timing_sigma_days", "spitzer_microns",
], "rows": rows}, separators=(",", ":")) + "\n", encoding="utf-8")
