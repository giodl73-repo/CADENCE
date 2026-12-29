"""Bundle NOAA hourly observed and predicted heights for the 2025 harbor comparison."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
import json


API = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter"
STATIONS = {"8443970": "Boston", "9414290": "San Francisco"}
PRODUCTS = {"observed": "hourly_height", "predicted": "predictions"}
START = datetime(2025, 1, 1, tzinfo=timezone.utc)
HOURS = 365 * 24


def fetch(task):
    station, kind = task
    args = dict(begin_date="20250101", end_date="20251231", station=station,
                product=PRODUCTS[kind], datum="MLLW", time_zone="gmt", units="metric",
                application="CADENCE", format="json")
    if kind == "predicted":
        args["interval"] = "h"
    url = API + "?" + urlencode(args)
    with urlopen(url, timeout=60) as response:
        raw = response.read()
    payload = json.loads(raw)
    rows = payload.get("data" if kind == "observed" else "predictions")
    if not rows:
        raise ValueError(f"{station} {kind}: {payload.get('error', 'empty data')}")
    heights = [None] * HOURS
    seen = set()
    for row in rows:
        time = datetime.strptime(row["t"], "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
        index, remainder = divmod(int((time - START).total_seconds()), 3600)
        if not 0 <= index < HOURS or remainder or index in seen:
            raise ValueError(f"Unexpected or duplicate timestamp {row['t']}")
        seen.add(index)
        if row["v"].strip():
            heights[index] = round(float(row["v"]) * 1000)
    return station, kind, dict(source=url, sourceSha256=sha256(raw).hexdigest(), heightsMm=heights)


def main():
    stations = {station: {"name": name} for station, name in STATIONS.items()}
    with ThreadPoolExecutor(max_workers=4) as pool:
        tasks = [(station, kind) for station in STATIONS for kind in PRODUCTS]
        for station, kind, record in pool.map(fetch, tasks):
            stations[station][kind] = record
    path = Path(__file__).resolve().parents[1] / "web/data/harbor-tides-2025.json"
    data = dict(startUtc="2025-01-01T00:00:00Z", intervalHours=1, datum="MLLW", stations=stations)
    path.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
