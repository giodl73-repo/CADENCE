"""Compare fixed groups of seven eclipses using NASA's solar Saros tables.

Requires Python 3.10+ and pyproj. The catalog timescale is TD, modeled UT = TD - delta T.
"""

import json
from pathlib import Path
import re
import runpy
from statistics import median
from urllib.request import urlopen

from pyproj import Geod

ROOT = Path(__file__).resolve().parents[1]
CALENDAR = runpy.run_path(str(ROOT / "scripts/refresh-deep-eclipses.py"))
GEOD = Geod(ellps="WGS84")
URL = "https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros{:03}.html"


def signed(value):
    return float(value[:-1]) * (-1 if value[-1] in "SW" else 1)


def table(series):
    with urlopen(URL.format(series), timeout=40) as response:
        text = re.sub(r"<[^>]*>", "", response.read().decode(errors="replace"))
    wanted = [-40001 + (series - 42) // 38 * 14273 + i * 223 for i in range(7)]
    found = {}
    for line in text.splitlines():
        row = line.split()
        if len(row) < 16 or row[3] not in CALENDAR["MONTHS"] or row[7] not in map(str, wanted):
            continue
        ymd = int(row[2]), CALENDAR["MONTHS"].index(row[3]) + 1, int(row[4])
        jdn = CALENDAR["julian_day"](*ymd, ymd >= (1582, 10, 15))
        h, m, s = map(int, row[5].split(":"))
        minutes, seconds = map(int, re.fullmatch(r"(\d+)m(\d+)s", row[15]).groups())
        found[int(row[7])] = {
            "date": " ".join(row[2:5]), "td": jdn * 86400 + h * 3600 + m * 60 + s,
            "deltaT": int(row[6]), "kind": row[8], "gamma": float(row[9]),
            "magnitude": float(row[10]), "lat": signed(row[11]), "lon": signed(row[12]),
            "duration": minutes * 60 + seconds,
        }
    if len(found) != 7:
        raise ValueError(f"Unexpected eclipse selection in series {series}: {list(found)}")
    return [found[n] for n in wanted]


def pair(a, b):
    # Positive offset in the earlier delta T moves its model longitude east.
    distances = {}
    for seconds in (-600, -300, 0, 300, 600):
        _, _, distance = GEOD.inv(a["lon"] + seconds / 240, a["lat"], b["lon"], b["lat"])
        distances[seconds] = round(distance / 1000, 2)
    elapsed = b["td"] - a["td"]
    correction = a["deltaT"] - b["deltaT"]
    if a["kind"] != b["kind"]:
        raise ValueError("Different eclipse types")
    return {
        "dates": [a["date"], b["date"]], "kind": a["kind"],
        "gamma": round(b["gamma"] - a["gamma"], 4),
        "magnitude": round(b["magnitude"] - a["magnitude"], 4),
        "duration": b["duration"] - a["duration"],
        "tdDays": round(elapsed / 86400, 6), "correction": correction,
        "utMinutes": round(((elapsed + correction + 43200) % 86400 - 43200) / 60, 2),
        "latitude": round(b["lat"] - a["lat"], 1),
        "longitude": round((b["lon"] - a["lon"] + 180) % 360 - 180, 1),
        "distances": distances,
    }


def main():
    groups = {s: table(s) for s in (4, 42, 80, 118, 156)}
    result = {}
    for s in (4, 42, 80):
        pairs = [pair(a, b) for a, b in zip(groups[s], groups[s + 76])]
        result[f"{s}–{s + 76}"] = pairs
        print(s, {key: median(abs(p[key]) for p in pairs) for key in pairs[0]
                  if key not in ("kind", "dates", "distances")})
        print("Distances", [p["distances"][0] for p in pairs])
    (ROOT / "web/data/saros-pairs.json").write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
