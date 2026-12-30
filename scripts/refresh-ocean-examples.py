"""Build the paired velocities and historical ENSO tables. Standard library only.

Pass the path to the PANGAEA.964717 tab-delimited download (optionally gzipped).
"""

from argparse import ArgumentParser
from datetime import datetime, timedelta
from gzip import decompress
from hashlib import sha256
from html import unescape
import json
from math import isfinite
from pathlib import Path
import re
from urllib.request import urlopen

DATA = Path(__file__).resolve().parents[1] / "web/data"
CPC = "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/"
YEARS = range(1950, 2026)
SEASONS = "DJF JFM FMA MAM AMJ MJJ JJA JAS ASO SON OND NDJ".split()


def write(name, record):
    (DATA / name).write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n",
                             encoding="utf8")


def indices():
    result = {"startYear": YEARS.start, "lastYear": YEARS.stop - 1, "seasons": SEASONS}
    for key, path in (("ONI", "oni/v5/"), ("RONI", "roni/")):
        url = CPC + path
        with urlopen(url, timeout=40) as response:
            raw = response.read().decode("utf-8", errors="replace")
        values = []
        phases = []
        # Preserve the published one-decimal table and the highlight on each cell.
        for row in re.findall("<tr[^>]*>(.*?)</tr>", raw, re.I | re.S):
            cells = re.findall("<t[dh][^>]*>(.*?)</t[dh]>", row, re.I | re.S)
            plain = [unescape(re.sub("<[^>]*>", "", c)).strip() for c in cells]
            if len(plain) != 13 or not plain[0].isdigit() or int(plain[0]) not in YEARS:
                continue
            if int(plain[0]) != YEARS.start + len(values) // 12:
                raise ValueError(f"Unexpected year {plain[0]} in {key}")
            for value, html in zip(plain[1:], cells[1:]):
                values.append(float(value.replace("−", "-")))
                style = re.sub(r"\s+", "", html.lower())
                phases.append(1 if "roni-warm" in style or "color:red" in style
                              else -1 if "roni-cold" in style or "color:blue" in style else 0)
        if len(values) != len(YEARS) * 12 or sum(map(abs, phases)) < 250:
            raise ValueError(f"Check the CPC {key} table format ({len(values)} values)")
        print(key, len(values), "seasons,", phases.count(1), "warm,", phases.count(-1), "cool.")
        result[key] = {"source": url, "values": values, "phases": phases}
    write("enso-seasons.json", result)


def current(path):
    raw = path.read_bytes()
    if raw.startswith(b"\x1f\x8b"):
        raw = decompress(raw)
    source = raw.decode("utf8").split("*/", 1)[1].strip().splitlines()
    columns = source[0].split("\t")
    if columns != ["Date/Time", "Latitude", "Longitude", "Depth water [m]",
                   "Cur vel U [cm/s]", "Cur vel V [cm/s]"]:
        raise ValueError("Check input columns")
    values = []
    start = datetime(2017, 2, 25)
    for line in source[1:]:
        stamp, lat, lon, depth, u, v = line.split("\t")
        if float(depth) != 506:
            continue
        if (float(lat), float(lon)) != (-74.5949, -29.9162):
            raise ValueError("Unexpected mooring")
        if datetime.fromisoformat(stamp) != start + timedelta(hours=2 * len(values)):
            raise ValueError(f"Uneven current series at {stamp}")
        pair = list(map(float, [u, v]))
        if not all(map(isfinite, pair)):
            raise ValueError(f"Missing value at {stamp}")
        values.append(pair)
    if len(values) != 10068:
        raise ValueError("Changed M6 coverage")
    last = start + timedelta(hours=2 * (len(values) - 1))
    print(len(values), start.isoformat(), last.isoformat(), values[:2])
    write("m6-velocity.json", {
        "source": "Darelius, E., Janout, M. A., Fer, I., Sallée, J.-B. (2024), PANGAEA.964717",
        "url": "https://doi.org/10.1594/PANGAEA.964717", "license": "CC BY 4.0",
        "change": "M6 506 m subset, two components in source order, source time zone unspecified",
        "sourceSha256": sha256(raw).hexdigest(), "start": start.isoformat(), "last": last.isoformat(),
        "hours": 2, "columns": ["U cm/s", "V cm/s"], "values": values,
    })


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--m6", type=Path)
    cli.add_argument("--indices", action="store_true")
    args = cli.parse_args()
    if not args.indices and not args.m6:
        cli.error("Supply --indices, --m6 ARCHIVE or both")
    if args.m6:
        current(args.m6)
    if args.indices:
        indices()
