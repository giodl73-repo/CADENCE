"""Calendar-day agreement checks for overlapping archive coverage."""
from collections import defaultdict
from csv import DictReader
from datetime import date

# A single USNO label can include two different seasons. Keep the individual
# model labels, so June and December themselves are never treated as duplicates.
SEASONS = {"Equinox": ["March equinox", "September equinox"],
           "Solstice": ["June solstice", "December solstice"]}


def compare_dates(data_dir, series):
    indexed = {row["event"]: row for row in series}
    coverage = [row for row in series if row["file"] == "sky-history.tsv"]
    lower = min(row["first"] for row in coverage)[:4]
    upper = max(row["last"] for row in coverage)[:4]
    dates = defaultdict(list)
    for name in ("sky-history.tsv", "modeled-events.tsv", "eclipses-five-millennia.tsv"):
        with (data_dir / name).open(encoding="utf-8", newline="") as handle:
            for row in DictReader(handle, delimiter="\t"):
                # Only modern overlapping years enter the comparison.
                if len(row["date"]) == 10 and lower <= row["date"][:4] <= upper:
                    dates[row["event"]].append(date.fromisoformat(row["date"]))
    checks = []
    for item in coverage:
        name = item["event"]
        start = int(item["first"][:4])
        end = int(item["last"][:4])
        suffix = " (five-millennium model)" if item["origin"] == "eclipses" else " (ephemeris)"
        other = [event + suffix for event in SEASONS.get(name, [name])]
        if any(label not in indexed for label in other):
            raise ValueError(f"Check comparison labels for {name}")
        reference = sorted(dates[name])
        compared = sorted(day for event in other for day in dates[event] if start <= day.year <= end)
        first, second = set(reference), set(compared)
        if len(reference) != len(first) or len(compared) != len(second):
            raise ValueError(f"Ambiguous multiple occurrences on one calendar date for {name}")
        # Match identical dates first. Only call a difference a one-day shift
        # when the remaining occurrence has a unique neighbor in both directions.
        a, b = first - second, second - first
        pairs = []
        for day in sorted(a):
            neighbors = [candidate for candidate in b if abs((candidate - day).days) == 1]
            if len(neighbors) != 1:
                continue
            neighbor = neighbors[0]
            if sum(abs((neighbor - candidate).days) == 1 for candidate in a) == 1:
                pairs.append((day, neighbor))
        checks.append({
            "reference": name, "origin": item["origin"], "alternatives": other, "from": start, "through": end,
            "sameOrigin": all(indexed[other_name]["origin"] == item["origin"] for other_name in other),
            "matches": len(first & second),
            "shifts": [[day.isoformat(), neighbor.isoformat()] for day, neighbor in pairs],
            "referenceOnly": sorted(day.isoformat() for day in a - {pair[0] for pair in pairs}),
            "otherOnly": sorted(day.isoformat() for day in b - {pair[1] for pair in pairs}),
        })
    return checks
