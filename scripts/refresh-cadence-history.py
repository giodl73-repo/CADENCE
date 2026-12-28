"""Build source-linked date ranges for historical cadence examples."""

from calendar import isleap, monthrange
from pathlib import Path
from urllib.request import urlopen
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SILSO = "https://www.sidc.be/SILSO/cyclesmm"
HALLEY = "https://www.rocketstem.org/wp-content/uploads/2020/03/Ice-And-Stone-2020-Week-11.pdf#page=9"
TIDES = ("https://api.tidesandcurrents.noaa.gov/api/prod/datagetter"
         "?product=high_low&begin_date=20260101&end_date=20260131"
         "&station=9414290&datum=MLLW&time_zone=gmt&units=metric&application=CADENCE&format=json")
CALENDAR = "https://eclipse.gsfc.nasa.gov/SEhelp/calendars.html"


def read(url):
    with urlopen(url, timeout=25) as response:
        return response.read().decode()


def solar_cycles():
    body = re.sub(r"<[^>]*>", "", read(SILSO))
    pattern = r"(?m)^[ \t]*(\d{2})[ \t]+(\d{4}) (\d{2})[ \t]+[\d.]+(?:[ \t]+(\d{4}) (\d{2})[ \t]+[\d.]+)?"
    rows = re.findall(pattern, body)
    if [int(row[0]) for row in rows] != list(range(1, 26)):
        raise ValueError("Unexpected SILSO solar-cycle table")
    for _, min_year, min_month, max_year, max_month in rows:
        for event, year, month in (
            ("SILSO sunspot minimum", min_year, min_month),
            ("SILSO sunspot maximum", max_year, max_month),
        ):
            if year:
                last = monthrange(int(year), int(month))[1]
                yield event, f"{year}-{month}-01", f"{year}-{month}-{last:02d}", SILSO


def tidal_peaks():
    station = json.loads(read(TIDES))
    if not station.get("data"):
        raise ValueError("Missing NOAA observations")
    daily = {}
    for row in station["data"]:
        if row["f"] == "0,0":
            daily.setdefault(row["t"][:10], []).append(float(row["v"]))
    dates = [f"2026-01-{day:02d}" for day in range(1, 32)]
    if sorted(daily) != dates or any(len(values) < 2 for values in daily.values()):
        raise ValueError("Incomplete daily tidal coverage")
    spans = [max(daily[day]) - min(daily[day]) for day in dates]
    for index in range(1, len(dates) - 1):
        if spans[index - 1] < spans[index] > spans[index + 1]:
            day = dates[index]
            yield "San Francisco daily tidal-range peak", day, day, TIDES


# Published perihelion epochs in the Gregorian part of the historical table.
halley = ["1607-10-27", "1682-09-15", "1759-03-13", "1835-11-16", "1910-04-20", "1986-02-09"]
rows = list(solar_cycles()) + list(tidal_peaks())
rows.append((
    "Babylon solar eclipse report (136 BCE)", "-000135-04-12", "-000135-04-12",
    "https://web.astronomicalheritage.org/images/astronomicalheritage.org/thematic-study/ch07.pdf#page=2",
))
rows += [("Halley perihelion", day, day, HALLEY) for day in halley]
rows += [("Gregorian leap day (calendar rule)", f"{year}-02-29", f"{year}-02-29", CALENDAR)
         for year in range(1584, 2101) if isleap(year)]
rows.sort(key=lambda row: (row[1], row[0]))
path = ROOT / "web/data/cadence-history.tsv"
path.write_text("event\tstart\tend\tsource\n" + "".join("\t".join(row) + "\n" for row in rows),
                encoding="utf-8", newline="\n")
print(f"Wrote {len(rows)} date records to {path.relative_to(ROOT)}")
