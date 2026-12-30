"""Build a daily IERS C04 comparison, accepting an archived 0h text file."""
import argparse
from datetime import date, timedelta
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

SOURCE = "https://datacenter.iers.org/data/latestVersion/EOP_20u24_C04_one_file_1962-now.txt"
ROOT = Path(__file__).resolve().parents[1]
START = date(1962, 1, 1)
MJD_ZERO = date(1858, 11, 17)


def reduce_file(raw):
    # The source is tabulated to 10^-7 seconds. Preserve that precision
    # and explicit nulls for gaps. Do not interpolate, fit or smooth LOD.
    data = []
    header = raw.decode("ascii").splitlines()
    if not any("LOD(s)" in row and "LOD Er" in row and "UT1-UTC(s)" in row for row in header[:10]):
        raise ValueError("Expected a C04 table with UT1-UTC, LOD and errors")
    for row in header:
        if not row.strip() or row.startswith("#"):
            continue
        values = row.split()
        if len(values) != 21 or values[3] != "0":
            raise ValueError(f"Expected the 21-column midnight product at {values[:4]}")
        day = date(*map(int, values[:3]))
        if Decimal(values[4]) != (day - MJD_ZERO).days:
            raise ValueError(f"Inconsistent MJD on {day}")
        offset = (day - START).days
        if offset < len(data) or (not data and offset != 0):
            raise ValueError(f"Check the first date or ordering at {day}")
        packed = [Decimal(values[j]) * 10_000_000 for j in (12, 20, 7, 15)]
        if any(not p.is_finite() or p != int(p) for p in packed) or min(packed[1::2]) < 0:
            raise ValueError(f"Invalid values or precision on {day}")
        data.extend([None] * (offset - len(data)))
        data.append(list(map(int, packed)))
    if not data:
        raise ValueError("Empty C04 file")
    return {
        "source": SOURCE, "sha256": sha256(raw).hexdigest(),
        "start": START.isoformat(), "end": (START + timedelta(days=len(data) - 1)).isoformat(),
        "unit": "0.1 microsecond", "columns": ["LOD", "LOD error", "UT1-UTC", "UT1-UTC error"],
        "days": data,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path, help="Local C04 input (default downloads latest)")
    parser.add_argument("--output", type=Path, default=ROOT / "web/data/earth-rotation.json")
    args = parser.parse_args()
    if args.archive:
        content = args.archive.read_bytes()
    else:
        with urlopen(SOURCE, timeout=90) as res:
            content = res.read()
    result = reduce_file(content)
    args.output.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(result["start"], result["end"], "missing", result["days"].count(None), result["sha256"])
