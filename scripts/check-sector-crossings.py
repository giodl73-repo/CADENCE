"""Compare CADENCE's OMNI polarity shifts with the public SBCross edition."""
import argparse
import csv
from datetime import date, datetime, timedelta
from hashlib import sha256
from pathlib import Path

POLARITIES = {"toward Sun": "+,-", "away from Sun": "-,+"}


def matched_count(candidates, reference, padding):
    edges = [[index for index, (low, high, direction) in enumerate(reference)
              if direction == polarity and first - padding <= high and last + padding >= low]
             for first, last, polarity in candidates]
    assignment = {}

    def assign(candidate, visited):
        for index in edges[candidate]:
            if index in visited:
                continue
            visited.add(index)
            if index not in assignment or assign(assignment[index], visited):
                assignment[index] = candidate
                return True
        return False

    return sum(assign(candidate, set()) for candidate in range(len(candidates)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sbcross_csv", type=Path)
    args = parser.parse_args()
    path = Path(__file__).resolve().parents[1] / "web/data/omni-sector-shifts.tsv"
    with path.open(encoding="utf-8", newline="") as stream:
        candidates = [(date.fromisoformat(row["start"]), date.fromisoformat(row["end"]),
                       POLARITIES[row["event"].removeprefix("OMNI IMF sector shift ")])
                      for row in csv.DictReader(stream, delimiter="\t")]
    begin, end = datetime(2023, 1, 1).date(), datetime(2025, 12, 31).date()
    with args.sbcross_csv.open(encoding="utf-8-sig", newline="") as stream:
        records = [(datetime.fromisoformat(row["Start Time"]).date(),
                    datetime.fromisoformat(row["End Time"]).date(),
                    row["Polarity"], row["Confidence"])
                   for row in csv.DictReader(stream)]
    records = [record for record in records if begin <= record[0] <= end]
    print("SBCross input SHA-256:", sha256(args.sbcross_csv.read_bytes()).hexdigest())
    for title, eligible in [("All", records),
                            ("Electron-supported", [row for row in records if row[3] in {"high", "moderate"}]),
                            ("Electron-only", [row for row in records if row[3] == "moderate"])]:
        reference = [row[:3] for row in eligible]
        print(f"{title}: {len(candidates)} CADENCE candidates, {len(reference)} SBCross events")
        for days in (0, 1):
            print(f"  Padding {days} day: {matched_count(candidates, reference, timedelta(days=days))} paired")


if __name__ == "__main__":
    main()
