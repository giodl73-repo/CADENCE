"""Download NASA's 100 century tables and normalize the eclipse dates."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import time
from urllib.request import urlopen

NASA = "https://eclipse.gsfc.nasa.gov"
ROOT = Path(__file__).resolve().parents[1]
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
ROW = re.compile(
    r"^\s*(\d{5})\s+(-?\d{4})\s+([A-Z][a-z]{2})\s+(\d{2})"
    r"\s+(\d{2}):(\d{2}):(\d{2})\s+(-?\d+)\b",
    re.MULTILINE,
)


def julian_day(year, month, day, gregorian):
    adjustment = (14 - month) // 12
    y = year + 4800 - adjustment
    m = month + 12 * adjustment - 3
    base = day + (153 * m + 2) // 5 + 365 * y + y // 4
    return base - y // 100 + y // 400 - 32045 if gregorian else base - 32083


def format_gregorian(jdn):
    # Invert the Gregorian Julian-day conversion, including astronomical year zero.
    a = jdn + 32044
    b = (4 * a + 3) // 146097
    c = a - (146097 * b) // 4
    d = (4 * c + 3) // 1461
    e = c - (1461 * d) // 4
    m = (5 * e + 2) // 153
    year = 100 * b + d - 4800 + m // 10
    month = m + 3 - 12 * (m // 10)
    day = e - (153 * m + 2) // 5 + 1
    year_text = f"{year:04d}" if year >= 0 else f"-{abs(year):06d}"
    return f"{year_text}-{month:02d}-{day:02d}"


def eclipse_date(year, month, day, hour, minute, second, delta_t):
    gregorian = (year, month, day) >= (1582, 10, 15)
    offset = (3600 * hour + 60 * minute + second - delta_t) // 86400
    return format_gregorian(julian_day(year, month, day, gregorian) + offset)


def century(prefix, start):
    def field(year):
        return ("-" if year < 0 else "") + f"{abs(year):04d}"

    url = f"{NASA}/{prefix}cat5/{prefix}{field(start)}-{field(start + 99)}.html"
    for attempt in range(3):
        try:
            with urlopen(url, timeout=16) as response:
                raw = response.read().decode("utf-8", errors="replace")
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(attempt + 1)
    text = re.sub(r"<[^>]*>", "", raw)
    records = []
    for number, year, month, day, hour, minute, second, delta in ROW.findall(text):
        if start <= int(year) <= start + 99:
            date = eclipse_date(int(year), MONTHS.index(month) + 1, int(day),
                                int(hour), int(minute), int(second), int(delta))
            records.append((int(number), date, url))
    if not records:
        raise ValueError(f"No eclipse rows at {url}")
    return prefix, records


def main():
    counts = {"SE": 11898, "LE": 12064}
    names = {"SE": "Solar eclipse (five-millennium model)", "LE": "Lunar eclipse (five-millennium model)"}
    results = {key: [] for key in counts}
    tasks = [(kind, year) for kind in counts for year in range(-1999, 3000, 100)]
    with ThreadPoolExecutor(max_workers=8) as pool:
        for kind, rows in pool.map(lambda task: century(*task), tasks):
            results[kind].extend(rows)
    rows = []
    for kind, expected in counts.items():
        records = sorted(results[kind])
        if [record[0] for record in records] != list(range(1, expected + 1)):
            raise ValueError(f"{kind}: incomplete catalog ({len(records)} rows)")
        rows.extend((names[kind], date, source) for _, date, source in records)
    path = ROOT / "web/data/eclipses-five-millennia.tsv"
    path.write_text("event\tdate\tsource\n" + "".join("\t".join(row) + "\n" for row in rows),
                    encoding="utf-8", newline="\n")
    print(f"Wrote {len(rows)} calculated eclipse dates to {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
