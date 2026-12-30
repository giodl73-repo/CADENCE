"""Compare all 648 Mars settings with independent calendar and Decimal arithmetic.

Run after scripts/build.py. Requires Python 3.10+ and Node. Uses the packaged
data and JS model, never the network. Tests pattern counting, not the orbit.
"""
from datetime import date, timedelta
from decimal import Decimal, ROUND_FLOOR
from functools import lru_cache
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
ERAS = {"earlier": (1000, 1876), "reported": (1877, 2035), "later": (2036, 2999), "entire": (1000, 2999)}
TARGET = [8, 7, 7, 8, 7]
ROTATIONS = [TARGET[i:] + TARGET[:i] for i in range(5)]
DURATION = Decimal("365.25636") * 79
MODEL = """
import { readFileSync } from "node:fs";
import { crossings, compareEpoch } from "./dist/mars-crossings-model.js";
const data = JSON.parse(readFileSync("dist/data/mars-crossings.json", "utf8"));
const result = [];
for (const [id, input] of Object.entries(data)) {
  for (const loop of ["all", "middle"]) for (const band of ["date", "elapsed", "wide"]) {
    const rows = crossings(input.events, loop, band);
    for (const era of ["earlier", "reported", "later", "entire"]) for (const days of [1, 7, 30]) {
      const a = compareEpoch(rows, era, days);
      result.push([[id, loop, band, era, days], a.marks.map(r => r.date), a.windows.map(w => w.match), a.pairs]);
    }
  }
}
console.log(JSON.stringify(result));
"""


@lru_cache(maxsize=None)
def stamp(jd):
    days = (jd - Decimal("2451544.5")).to_integral_value(rounding=ROUND_FLOOR)
    return date(2000, 1, 1) + timedelta(days=int(days))


def middle(times):
    # Independently group the triples by elapsed time instead of direction.
    clusters = []
    for t in times:
        if not clusters or t - clusters[-1][-1] > 180:
            clusters.append([])
        clusters[-1].append(t)
    if not all(len(c) in (1, 3) for c in clusters):
        raise ValueError("Inspect an incomplete or unexpected group of crossings")
    return [c[len(c) // 2] for c in clusters]


def classify(times, band, era, allowance):
    start, end = ERAS[era]
    low, high = (500, 600) if band == "wide" else (543, 553)
    marked = []
    for i, (before, t) in enumerate(zip(times, times[1:]), 1):
        if not start <= stamp(t).year <= end or (era != "reported" and stamp(before).year < start):
            continue
        dt = (stamp(t) - stamp(before)).days if band == "date" else t - before
        if low <= dt <= high:
            marked.append((i, t))

    counts = [after[0] - before[0] - 1 for before, after in zip(marked, marked[1:])]
    result = [[stamp(t).isoformat() for _, t in marked]]
    # Compare ten successive counts directly with each repeated rotation.
    for n in (5, 10):
        tests = []
        for i in range(len(marked) - n):
            fit = any(counts[i:i+n] == r * (n // 5) for r in ROTATIONS)
            spans = [marked[j+5][1] - marked[j][1] for j in range(i, i+n, 5)]
            tests.append(fit and all(abs(t - DURATION) <= allowance for t in spans))
        result.append(tests)
    return result


def main():
    data = json.loads((ROOT / "dist/data/mars-crossings.json").read_text(encoding="utf8"), parse_float=Decimal)
    output = subprocess.check_output(["node", "--input-type=module", "-e", MODEL], cwd=ROOT)
    choices = json.loads(output)
    total = 0
    for settings, *actual in choices:
        key, mode, band, era, allowance = settings
        times = [r[0] for r in data[key]["events"]]
        if mode == "middle":
            times = middle(times)
        expected = classify(times, band, era, allowance)
        if actual != expected:
            raise ValueError(f"Review the marked dates and matching windows for {settings}")
        total += len(expected[1]) + len(expected[2])
    if len(choices) != 648 or total != 40956:
        raise ValueError("Inspect changes to the tested configuration space")
    print(f"Reproduced {total:,} single and double pattern tests for {len(choices)} settings.")


if __name__ == "__main__":
    main()
