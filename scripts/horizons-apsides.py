"""Find Sun-centered distance extrema in a bounded JPL Horizons vector table.

Examples (Julian dates, TDB):
  python scripts/horizons-apsides.py 3 2459580.5 2459588.5
  python scripts/horizons-apsides.py 399 -1716990.5 -1716960.5
"""
import argparse
import csv
import json
import math
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

API = "https://ssd.jpl.nasa.gov/api/horizons.api"


def january_first(year):
    """TDB Julian date at proleptic Gregorian midnight, astronomical year numbering."""
    prior = year - 1
    return 1721425.5 + 365 * prior + prior // 4 - prior // 100 + prior // 400


def gregorian(jd):
    """Proleptic Gregorian date for a Julian day, including negative JDs."""
    year = math.floor((jd - 1721425.5) / 365.2425) + 1
    while jd < january_first(year):
        year -= 1
    while jd >= january_first(year + 1):
        year += 1
    day = math.floor(jd - january_first(year)) + 1
    feb = 29 if january_first(year + 1) - january_first(year) == 366 else 28
    for month, count in enumerate([31, feb, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], 1):
        if day <= count:
            return f"{year:04d}-{month:02d}-{day:02d}"
        day -= count


def kernel_extrema(target, start, end, step, local):
    """Vectorized bisection using a bounded extract of the original JPL kernel."""
    import numpy as np
    from de441 import interval, vectors

    targets = {3, 399, 10} if target == 399 else {target, 10}
    with interval(start - 2 * step, end + 3 * step, targets, local) as files:
        def speed(jd):
            state = vectors(files, 0, 3 if target == 399 else target, jd, velocity=True)
            if target == 399:
                state += vectors(files, 3, 399, jd, velocity=True)
            position, velocity = state - vectors(files, 0, 10, jd, velocity=True)
            return np.sum(position * velocity, axis=0)

        grid = np.arange(start - step, end + 2 * step, step)
        inward = speed(grid) < 0
        changes = inward[1:] != inward[:-1]
        lo, hi = grid[:-1][changes], grid[1:][changes]
        perihelion = inward[:-1][changes]
        while len(lo) and (hi - lo).max() * 86400 > 1:
            mid = (lo + hi) / 2
            before = (speed(mid) < 0) == perihelion
            lo = np.where(before, mid, lo)
            hi = np.where(before, hi, mid)
        for a, b, peri in zip(lo, hi, perihelion, strict=True):
            jd = (a + b) / 2
            if start <= jd <= end:
                yield "perihelion" if peri else "aphelion", jd, a, b


def rates(target, **times):
    params = {"COMMAND": target, "CENTER": "500@10", "EPHEM_TYPE": "VECTORS", "TIME_TYPE": "TDB",
              "VEC_TABLE": "6", "VEC_CORR": "NONE", "OUT_UNITS": "KM-S", "CSV_FORMAT": "YES", **times}
    url = API + "?format=json&" + urlencode({key: f"'{value}'" for key, value in params.items()})
    with urlopen(url, timeout=60) as response:
        data = json.load(response)
    text = data.get("result", "")
    if "$$SOE" not in text or "$$EOE" not in text:
        raise ValueError(data.get("error", text[-600:] or "Missing Horizons vector table"))
    if "Sun (10)" not in text or "JDTDB" not in text or "RR," not in text:
        raise ValueError("Check Horizons center, clock and range-rate column")
    rows = csv.reader(text.split("$$SOE")[1].split("$$EOE")[0].strip().splitlines())
    return [(float(row[0]), float(row[4])) for row in rows]


def extrema(target, start, end, step):
    if not 0 < (end - start) / step <= 9000:
        raise ValueError("Use ordered dates covering at most 9,000 sample intervals per request")
    # Include a step beyond the boundaries to handle endpoints and a partial last step.
    rows = rates(target, START_TIME=f"JD{start-step}", STOP_TIME=f"JD{end+step}", STEP_SIZE=f"{step}d")
    brackets = []
    for (a, va), (b, vb) in zip(rows, rows[1:]):
        if (va < 0) != (vb < 0) and a <= end and b >= start:
            brackets.append((a, va, b, vb))
    if len(brackets) > 60:
        raise ValueError("Choose a shorter interval with at most 60 extrema for refinement")
    # Refine all crossings in one Horizons request per round.
    for _ in range(8):
        pending = [bracket for bracket in brackets if (bracket[2] - bracket[0]) * 86400 > 60]
        if not pending:
            break
        dates = []
        for a, va, b, vb in pending:
            root = a - (b - a) * va / (vb - va)
            margin = max((b - a) / 100, 20 / 86400)
            dates.extend([max(a, root - margin), min(b, root + margin)])
        samples = rates(target, TLIST_TYPE="JD", TLIST=",".join(f"{d:.9f}" for d in sorted(set(dates))))
        for a, va, b, vb in pending:
            index = brackets.index((a, va, b, vb))
            for time, velocity in samples:
                if a < time < b:
                    if (velocity < 0) == (va < 0):
                        a, va = time, velocity
                    else:
                        b, vb = time, velocity
            brackets[index] = a, va, b, vb
    for a, va, b, vb in brackets:
        root = a - (b - a) * va / (vb - va)
        if start <= root <= end:
            yield "perihelion" if va < 0 else "aphelion", root, a, b


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=int, choices=[*range(1, 10), 399])
    parser.add_argument("start", type=float, help="First Julian date TDB")
    parser.add_argument("end", type=float, help="Last Julian date TDB")
    parser.add_argument("--step", type=int, default=1, choices=range(1, 31), metavar="DAYS")
    parser.add_argument("--years", action="store_true",
                        help="Use inclusive astronomical Gregorian years instead of Julian dates")
    parser.add_argument("--de441", action="store_true", help="Fetch the required parts of DE441 directly")
    parser.add_argument("--file", type=Path, help="Use an existing complete JPL de441.bsp")
    args = parser.parse_args()
    if not all(map(math.isfinite, [args.start, args.end])):
        parser.error("Julian dates must be finite")
    if args.years:
        if not args.start.is_integer() or not args.end.is_integer():
            parser.error("Use integer astronomical year numbers")
        args.start = january_first(int(args.start))
        args.end = january_first(int(args.end) + 1) - 1 / 86400
    if not 0 < (args.end - args.start) / args.step <= 9000:
        parser.error("Choose an ordered interval with at most 9,000 sample steps")
    native = args.de441 or args.file
    source = "DE441" if native else "JPL Horizons"
    print(f"{source} | target {args.target} relative to Sun (10) | TDB | {args.step}-day scan")
    try:
        parameters = (args.target, args.start, args.end, args.step)
        matches = list(kernel_extrema(*parameters, args.file) if native else extrema(*parameters))
    except (ValueError, OSError, ImportError) as error:
        parser.error(str(error))
    if not matches:
        print("No range-rate sign change found within the selected interval.")
    for kind, jd, low, high in matches:
        print(f"{kind} {gregorian(jd)} | JD {jd:.6f} | bracket [{low:.7f}, {high:.7f}] | {(high-low)*86400:.1f} s")
