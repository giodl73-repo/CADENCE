"""Build the 2026 lunar limb survey. Python 3.10+, standard library only."""

import csv
import json
from pathlib import Path
import time
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SITES = {
    "Greenwich": (0, 51.48),
    "San Francisco": (-122.42, 37.77),
    "Sydney": (151.21, -33.87),
}
API = "https://ssd.jpl.nasa.gov/api/horizons.api"


def request(lon, lat):
    options = {
        "COMMAND": "301", "CENTER": "coord@399", "COORD_TYPE": "GEODETIC",
        "SITE_COORD": f"{lon},{lat},0", "EPHEM_TYPE": "OBSERVER",
        "QUANTITIES": "4,14,15,20,10", "CSV_FORMAT": "YES", "RANGE_UNITS": "KM",
        "START_TIME": "2026-01-01", "STOP_TIME": "2027-01-01", "STEP_SIZE": "2h",
        "APPARENT": "AIRLESS", "TIME_DIGITS": "MINUTES",
    }
    params = {"format": "json", **{k: f"'{v}'" for k, v in options.items()}}
    for attempt in range(4):
        try:
            with urlopen(API + "?" + urlencode(params), timeout=90) as response:
                result = json.load(response)
            break
        except OSError:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)
    data = result.get("result", "")
    if "$$SOE" not in data or "ObsSub-LON" not in data or "SunSub-LON" not in data:
        raise ValueError(result.get("error") or data[-600:])
    raw = data.split("$$SOE")[1].split("$$EOE")[0].strip()
    samples = list(csv.reader(raw.splitlines(), skipinitialspace=True))
    if len(samples) != 4381 or not samples[-1][0].startswith("2027-Jan-01 00:00"):
        raise ValueError("Expected two-hourly data for all of 2026")
    rows = []
    for i, row in enumerate(samples[:-1]):
        # Sun at or below nautical twilight (no daytime or civil twilight).
        if row[1].strip() not in ("N", "A", "") or float(row[4]) < 10:
            continue
        rows.append([2 * i, *[round(float(row[j]), 4) for j in range(4, 9)],
                     round(float(row[9]), 1), round(float(row[11]), 2)])
    if len(rows) < 300:
        raise ValueError("Insufficient sky samples")
    return rows


def main():
    result = {
        "source": "NASA/JPL Horizons · 301 · site@399 · 4,14,15,20,10",
        "epoch": "2026-01-01T00:00:00Z", "stepHours": 2,
        "columns": ["UT hours", "Moon altitude", "ObsSub-LON", "ObsSub-LAT",
                    "SunSub-LON", "SunSub-LAT", "range km", "illuminated %"],
        "sites": {},
    }
    for name, (lon, lat) in SITES.items():
        samples = request(lon, lat)
        result["sites"][name] = {"east": lon, "north": lat, "samples": samples}
        print(name, len(samples), samples[0])
    (ROOT / "web/data/lunar-sites.json").write_text(
        json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
