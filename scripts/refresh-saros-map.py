"""Extract NASA Saros family coordinates, selected path tables, and Natural Earth land."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
import html
import json
from pathlib import Path
import re
from urllib.request import urlopen

BASE = "https://eclipse.gsfc.nasa.gov"
FAMILIES = (136, 139, 145)
PATHS = ("2009Jul22", "2017Aug21", "2024Apr08", "2027Aug02", "2035Sep02", "2042Apr20", "2045Aug12")
LAND = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_110m_land.geojson"
OUTPUT = Path(__file__).resolve().parents[1] / "web/data"


def download(url):
    with urlopen(url, timeout=25) as response:
        return response.read().decode("utf-8")


def plaintext(source):
    return html.unescape(re.sub(r"<[^>]*>", "", source))


def signed(value, hemisphere):
    return -value if hemisphere in "SW" else value


def family(number):
    url = f"{BASE}/SEsaros/SEsaros{number}.html"
    rows = []
    pattern = (r"(?m)^\s*(\d{5})\s+([+-]?\d+)\s+(\d{4})\s+([A-Z][a-z]{2})\s+(\d{2})\s+"
               r"(\d{2}:\d{2}:\d{2})\s+([+-]?\d+)\s+[+-]?\d+\s+([PATH][A-Za-z+-]*)\s+"
               r"[+-]?\d+\.\d+\s+\d+\.\d+\s+(\d+\.\d+)([NS])\s+(\d+\.\d+)([EW])")
    for number_id, member, year, month, day, td, delta, kind, lat, ns, lon, ew in re.findall(pattern, plaintext(download(url))):
        if not 1900 <= int(year) <= 2199:
            continue
        time = datetime.strptime(f"{year} {month} {day} {td}", "%Y %b %d %H:%M:%S")
        utc = time - timedelta(seconds=int(delta))
        rows.append({"id": number_id, "member": int(member), "tdDate": time.date().isoformat(),
                     "utc": utc.isoformat() + "Z", "kind": kind, "lat": signed(float(lat), ns),
                     "lon": signed(float(lon), ew)})
    if not 16 <= len(rows) <= 17 or any(b["member"] != a["member"] + 1 for a, b in zip(rows, rows[1:])):
        raise ValueError(f"Incomplete Saros {number}: {len(rows)} rows")
    return {"source": url, "rows": rows}


def central_path(date):
    url = f"{BASE}/SEpath/SEpath2001/SE{date}Tpath.html"
    rows = []
    for line in plaintext(download(url)).splitlines():
        if not re.match(r"\s*\d{2}:\d{2}\s", line):
            continue
        pairs = re.findall(r"(\d+)\s+(\d+\.\d+)([NS])\s+(\d+)\s+(\d+\.\d+)([EW])", line)
        if len(pairs) != 3:
            continue
        lat, lat_min, ns, lon, lon_min, ew = pairs[-1]
        rows.append([round(signed(int(lon) + float(lon_min) / 60, ew), 5),
                     round(signed(int(lat) + float(lat_min) / 60, ns), 5)])
    if len(rows) < 50:
        raise ValueError(f"Incomplete central line for {date}: {len(rows)} points")
    return datetime.strptime(date, "%Y%b%d").date().isoformat(), {"source": url, "line": rows}


with ThreadPoolExecutor(max_workers=8) as pool:
    family_jobs = {number: pool.submit(family, number) for number in FAMILIES}
    path_jobs = {date: pool.submit(central_path, date) for date in PATHS}
    land_job = pool.submit(download, LAND)
    maps = {"families": {number: job.result() for number, job in family_jobs.items()},
            "paths": dict(job.result() for job in path_jobs.values())}
    land = json.loads(land_job.result())

if any(not feature.get("geometry") for feature in land["features"]):
    raise ValueError("Unexpected missing land geometry")

for file, catalog in (("saros-map.json", maps), ("saros-land.json", {
    "source": LAND, "geometry": [feature["geometry"] for feature in land["features"]],
})):
    path = OUTPUT / file
    path.write_text(json.dumps(catalog, separators=(",", ":")) + "\n", encoding="utf-8")
