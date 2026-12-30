"""Apply Lisiecki's alternative age model to the same LR04 extrema and neighbors."""
import argparse
from bisect import bisect_left, bisect_right
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

from orbital_ages import DATA, formatted

SOURCE = "https://www.lorraine-lisiecki.com/LR04_constsed_Lisiecki2010.txt"
DIGEST = "c7fdf934a025861088ed7a1bee36bc35fc2e9b2d1869930d55b8ce3357838d37"
KEYS = ("lr04High", "lr04Low")


def conversion(data, stack):
    if sha256(data).hexdigest() != DIGEST:
        raise ValueError("The published conversion table changed. Verify it before refreshing.")
    rows = [list(map(Decimal, line.split())) for line in data.decode("ascii").splitlines()
            if line.strip() and not line.startswith("%")]
    # The conversion file uses an oxygen-isotope level 0.64 per mil below
    # Appendix 1. Use it only to verify row identity. Never change stack values.
    lookup = {}
    for (source_age, alternate, isotope), (age, value, _) in zip(rows[:len(stack)], stack, strict=True):
        if source_age != Decimal(str(age)) or Decimal(str(value)) - isotope != Decimal("0.64"):
            raise ValueError(f"Stack and alternative age model disagree at {age} ka BP")
        lookup[round(age * 1000)] = int(alternate * 1000)
    ages = list(lookup.values())
    if len(lookup) != len(stack) or any(b <= a for a, b in zip(ages, ages[1:])):
        raise ValueError("Nonmonotonic or duplicate LR04 ages")
    return lookup


def mapped_records(lookup, primary):
    years = list(lookup)
    results = {}
    for key in KEYS:
        tuned = primary[key]
        entries = []
        for label, younger, older, _ in tuned["entries"]:
            first, last = round(younger * 1e6), round(older * 1e6)
            middle = years[bisect_right(years, first):bisect_left(years, last)]
            if not middle:
                raise ValueError("Expected a peak or trough bracketed by LR04 samples")
            centers = [lookup[t] for t in dict.fromkeys([middle[0], middle[-1]])]
            age = "–".join(f"{year / 1000:.2f}" for year in centers)
            entries.append([f"{label} · untuned age {age} ka BP", lookup[first] / 1e6, lookup[last] / 1e6, SOURCE])
        results[key + "Untuned"] = dict(
            label=tuned["label"] + " (untuned ages)", topic="Glaciation", kind="Alternate chronology",
            clock="Untuned sedimentation ages in ka BP divided by 1,000, on the LR04 BP convention",
            note="The same LR04 extrema and neighboring samples under the 2010 sedimentation age model. "
                 "This reuses the isotope measurements. Compare one chronology at a time.",
            origin="lr04Untuned", entries=entries)
    return results


def check_alignment(groups, primary):
    if groups.keys() != {key + "Untuned" for key in KEYS}:
        raise ValueError("Unexpected LR04 alternate series")
    for key in KEYS:
        alt = groups[key + "Untuned"]["entries"]
        for tuned, alternate in zip(primary[key]["entries"], alt, strict=True):
            if not alternate[0].startswith(tuned[0] + " · untuned age ") or alternate[3] != SOURCE:
                raise ValueError(f"Recheck the LR04 sample mapping for {key}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--table", type=Path, help="Use a local copy of the unmodified author table")
    args = parser.parse_args()
    if args.table:
        content = args.table.read_bytes()
    else:
        with urlopen(SOURCE, timeout=30) as response:
            content = response.read()
    stack = json.loads((DATA / "climate-records.json").read_bytes())["lr04"]
    primary = json.loads((DATA / "orbital-ages.json").read_bytes())
    records = mapped_records(conversion(content, stack), primary)
    check_alignment(records, primary)
    (DATA / "lr04-untuned.json").write_text(formatted(records), encoding="utf-8", newline="\n")
    print(f'Matched {len(stack)} stack rows and mapped {sum(len(v["entries"]) for v in records.values())} features')
