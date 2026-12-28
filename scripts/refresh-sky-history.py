"""Refresh CADENCE's dated Moon, season and eclipse records from USNO and NASA."""

from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from pathlib import Path
import json
import re
import time
from urllib.error import URLError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
FIRST_YEAR, LAST_YEAR = 2001, 2026
USNO = "https://aa.usno.navy.mil"
NASA = "https://eclipse.gsfc.nasa.gov"


def download(url):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=20) as source:
                return source.read().decode("utf-8")
        except (OSError, URLError):
            if attempt == 2:
                raise
            time.sleep(attempt + 1)


def dated_records(year, path, key, label_key, event_names):
    url = f"{USNO}/api/{path}?year={year}"
    data = json.loads(download(url))
    if data.get("error"):
        raise ValueError(f"{url}: {data['error']}")
    rows = data[key]
    records = [
        (event_names[row[label_key]], date(row["year"], row["month"], row["day"]).isoformat(), url)
        for row in rows if row[label_key] in event_names
    ]
    expected = set(event_names.values())
    if {row[0] for row in records} != expected or any(row["year"] != year for row in rows):
        raise ValueError(f"Incomplete or out-of-year events at {url}")
    return records


def eclipse_records(kind, expected):
    prefix = "SE" if kind == "Solar" else "LE"
    url = f"{NASA}/{prefix}cat5/{prefix}2001-2100.html"
    text = re.sub(r"<[^>]*>", "", download(url))
    pattern = r"(?m)^\s*\d{5}\s+(20\d{2}|2100)\s+([A-Z][a-z]{2})\s+(\d{2})\s+(\d{2}:\d{2}:\d{2})\s+(\d+)\b"
    records = []
    for year, month, day, terrestrial, delta_t in re.findall(pattern, text):
        greatest = datetime.strptime(f"{year} {month} {day} {terrestrial}", "%Y %b %d %H:%M:%S")
        universal_day = (greatest - timedelta(seconds=int(delta_t))).date()
        records.append((f"{kind} eclipse", universal_day.isoformat(), url))
    if len(records) != expected:
        raise ValueError(f"Expected {expected} {kind.lower()} eclipses, got {len(records)}")
    return records


tasks = []
for year in range(FIRST_YEAR, LAST_YEAR + 1):
    tasks.append((dated_records, (year, "moon/phases/year", "phasedata", "phase", {
        name: name for name in ("New Moon", "First Quarter", "Full Moon", "Last Quarter")
    })))
    tasks.append((dated_records, (year, "seasons", "data", "phenom", {
        "Perihelion": "Earth perihelion", "Aphelion": "Earth aphelion",
        "Equinox": "Equinox", "Solstice": "Solstice",
    })))
tasks.extend([(eclipse_records, ("Solar", 224)), (eclipse_records, ("Lunar", 228))])

with ThreadPoolExecutor(max_workers=6) as pool:
    futures = [pool.submit(function, *args) for function, args in tasks]
    records = {record for result in futures for record in result.result()}
output = ROOT / "web/data/sky-history.tsv"
rows = sorted(records, key=lambda row: (row[1], row[0]))
output.write_text("event\tdate\tsource\n" + "".join("\t".join(row) + "\n" for row in rows), encoding="utf-8", newline="\n")
print(f"Wrote {len(rows)} dated records to {output.relative_to(ROOT)}")
