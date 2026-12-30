"""Normalize the named eclipse reports and the selected NAOJ calendar.

The source labels are in selected-calendar.json. Running this file offline
rewrites only these selections in the two TSVs plus the browser fallbacks.
"""
import csv
from datetime import date, datetime, timedelta, timezone
import json
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / "web"
SOURCE = json.loads(Path(__file__).with_name("selected-calendar.json").read_text(encoding="utf-8"))
MONTHS = "January February March April May June July August September October November December".split()
JCST = timezone(timedelta(hours=9))


def julian_date(year, month, day):
    """Convert a Julian civil date using astronomical years to Gregorian ISO."""
    lengths = [31, 29 if year % 4 == 0 else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if not 1 <= month <= 12 or not 1 <= day <= lengths[month - 1]:
        raise ValueError("Invalid Julian calendar date")
    jan_feb = int(month < 3)
    y, m = year + 4800 - jan_feb, month + 12 * jan_feb - 3
    julian_number = day + (153 * m + 2) // 5 + 365 * y + y // 4 - 32083
    # Gregorian ordinal 1 corresponds to JDN 1721426. Five complete 400-year
    # cycles put the BCE selections inside datetime's supported range.
    shifted = date.fromordinal(julian_number - 1721425 + 5 * 146097)
    actual = shifted.year - 2000
    prefix = f"{actual:04d}" if actual >= 0 else f"-{abs(actual):06d}"
    return f"{prefix}-{shifted.month:02d}-{shifted.day:02d}"


def historical_reports():
    for row in SOURCE["reports"]:
        year, month, day = row["julian"]
        era = f"{1 - year} BCE" if year <= 0 else f"{year} CE"
        julian = f"{MONTHS[month - 1]} {day}"
        if row["id"] == "london":
            julian += " (Old Style civil)"
        event = f'{row["place"]} solar eclipse report ({era})'
        yield dict(row, julian=julian, year=era, event=event, date=julian_date(year, month, day))


def planetary_dates():
    for row in SOURCE["planets"]:
        local = datetime.strptime(row["jcst"], "%Y-%m-%dT%H:%M").replace(tzinfo=JCST)
        utc = local.astimezone(timezone.utc)
        yield dict(row, date=utc.date().isoformat(), utc=utc.strftime("%Y-%m-%dT%H:%MZ"),
                   source=SOURCE["naoj"])


def source_groups(filename):
    """Define a series once, including the date convention used by the source."""
    if filename == "cadence-history.tsv":
        for report in historical_reports():
            yield dict(events=[report["event"]], origin=report["origin"], topic="Moon and eclipses",
                       kind="Historical report",
                       clock=f'Julian {report["julian"]}, {report["year"]} converted to proleptic Gregorian')
    if filename == "sky-history.tsv":
        yield dict(events=sorted({row["event"] for row in planetary_dates()}), origin="naoj",
                   topic="Planets", kind="Ephemeris",
                   clock="NAOJ 2026 almanac in Japan Central Standard Time (UTC+9), converted to UTC")


def tsv_text(rows, ranges):
    header = "event\tstart\tend\tsource" if ranges else "event\tdate\tsource"

    def order(row):
        # Negative years require numeric chronological order.
        return int(row[1][:-6]), row[1][-5:], row[0]

    return header + "\n" + "".join("\t".join(row) + "\n" for row in sorted(rows, key=order))


def fallback(name, records):
    return (f"// Generated from the calendar archives by scripts/selected_calendar.py.\n"
            f"export const {name} = [\n" +
            "".join("  " + json.dumps(row, ensure_ascii=False) + ",\n" for row in records) + "];\n")


def history_files(rows):
    reports = list(historical_reports())
    selected = [(r["event"], r["date"], r["date"], r["source"]) for r in reports]
    content = tsv_text([*rows, *selected], True)
    module = fallback("reports", reports) + "\nexport const reportName = report => report.event;\n"
    return {"data/cadence-history.tsv": content, "eclipse-observations.js": module}


def sky_files(rows):
    selected = [(r["event"], r["date"], r["source"]) for r in planetary_dates()]
    content = tsv_text([*rows, *selected], False)
    starter = [dict(event=e, date=d, source=s) for e, d, s in csv.reader(content.splitlines()[1:], delimiter="\t")
               if d.startswith("2026-") and e not in {"First Quarter", "Last Quarter"}]
    return {"data/sky-history.tsv": content, "sky-events.js": fallback("skyEvents", starter)}


def write_files(files):
    for name, text in files.items():
        (WEB / name).write_text(text, encoding="utf-8", newline="\n")
    return next(text.count("\n") - 1 for name, text in files.items() if name.endswith(".tsv"))


def write_history(rows):
    return write_files(history_files(rows))


def write_sky(rows):
    return write_files(sky_files(rows))


def local_rows(filename):
    with (WEB / "data" / filename).open(encoding="utf-8", newline="") as handle:
        rows = csv.reader(handle, delimiter="\t")
        next(rows)
        return [row for row in rows if " solar eclipse report (" not in row[0]
                and not row[-1].startswith("https://eco.mtk.nao.ac.jp/")]


def calendar_selections(output, origins):
    """Check both display and download files against the original civil dates."""
    expected = history_files(local_rows("cadence-history.tsv")) | sky_files(local_rows("sky-history.tsv"))
    for name, text in expected.items():
        if (output / name).read_text(encoding="utf-8") != text:
            raise ValueError(f"Stale {name}. Run scripts/selected_calendar.py before building.")
    with (output / "data/eclipses-five-millennia.tsv").open(encoding="utf-8", newline="") as handle:
        eclipses = {row["date"] for row in csv.DictReader(handle, delimiter="\t")
                    if row["event"] == "Solar eclipse (five-millennium model)"}
    reports = [dict(row, matched=row["date"] in eclipses) for row in historical_reports()]
    planets = list(planetary_dates())
    for row in reports + planets:
        if row["source"] not in origins[row.get("origin", "naoj")]["refs"].values():
            raise ValueError(f'Missing credit for {row["event"]}')
    return dict(reports=reports, planets=planets)


if __name__ == "__main__":
    print("Historical rows", write_history(local_rows("cadence-history.tsv")))
    print("Sky rows", write_sky(local_rows("sky-history.tsv")))
