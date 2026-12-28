"""Derive persistent daily near-Earth IMF polarity changes from hourly OMNI."""
import argparse
from collections import defaultdict
import csv
from datetime import date, timedelta
from hashlib import sha256
from math import sqrt
from pathlib import Path
from statistics import mean

SOURCE = "https://doi.org/10.48322/1shr-ht18"
NAMES = {1: "OMNI IMF sector shift toward Sun", -1: "OMNI IMF sector shift away from Sun"}


def daily_fields(path):
    fields = defaultdict(dict)
    with path.open() as stream:
        for line in stream:
            row = line.split()
            year, day, hour = map(int, row[:3])
            bx, by = map(float, row[12:14])
            if bx == 999.9 or by == 999.9:
                continue
            when = date(year, 1, 1) + timedelta(days=day - 1)
            fields[when][hour] = (bx - by) / sqrt(2)
    return {when: mean(hours.values()) for when, hours in fields.items() if len(hours) >= 18}


def transitions(daily, threshold):
    direction = {day: (1 if value >= threshold else -1)
                 for day, value in daily.items() if abs(value) >= threshold}
    day_step = timedelta(days=1)
    for first in sorted(direction):
        previous, older, following = first - day_step, first - 2 * day_step, first + day_step
        new = direction[first]
        if direction.get(previous) == direction.get(older) == -new and direction.get(following) == new:
            yield NAMES[new], previous.isoformat(), first.isoformat(), SOURCE


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("annual_omni_files", type=Path, nargs="+")
    args = parser.parse_args()
    daily = {}
    for path in args.annual_omni_files:
        year_days = daily_fields(path)
        if len({day.year for day in year_days}) != 1 or daily.keys() & year_days.keys():
            parser.error("Provide one OMNI2 file per year")
        daily.update(year_days)
        print(path.name, "SHA-256:", sha256(path.read_bytes()).hexdigest())
    if {day.year for day in daily} != {2023, 2024, 2025}:
        parser.error("The bundled edition uses the annual 2023–2025 OMNI2 files.")
    events = list(transitions(daily, .5))
    output = Path(__file__).resolve().parents[1] / "web/data/omni-sector-shifts.tsv"
    with output.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, delimiter="\t", lineterminator="\n")
        writer.writerow(("event", "start", "end", "source"))
        writer.writerows(events)
    print(f"{len(daily)} usable days; {len(events)} persistent shifts")
    print("Counts at 0.25, 0.5 and 1.0 nT:",
          [sum(1 for _ in transitions(daily, limit)) for limit in (.25, .5, 1.)])
    for year in sorted({day.year for day in daily}):
        print(year, sum(day.year == year for day in daily),
              sum(end.startswith(str(year)) for _, _, end, _ in events))


if __name__ == "__main__":
    main()
