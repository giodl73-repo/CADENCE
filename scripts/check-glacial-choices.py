"""Verify each 36-choice browser CSV with whole-year grids and circular correlation.

Run with NumPy installed. The downloaded CSV identifies the settings. All
expected counts are rebuilt from the two source files in web/data.
"""
import argparse
import csv
from itertools import product
from pathlib import Path
import json

import numpy as np

DATA = Path(__file__).resolve().parents[1] / "web/data"
LAGS = range(-10000, 10001, 1000)
DIRECTIONS = ("Low", "High")
ORBIT = ("precession", "tilt", "ecc")
SUN = ("juneFlux", "summerTotal", "summerExcess", "brightEnergy", "brightDays")


def choices():
    for directions in product(("", *DIRECTIONS), repeat=3):
        ids = [key + suffix for key, suffix in zip(ORBIT, directions, strict=True) if suffix]
        if ids:
            yield "+".join(ids)
    for key, direction in product(SUN, DIRECTIONS):
        yield key + direction


def allowed_starts(entries, younger, older, width, strict):
    """Mark possible window STARTS on the positive BP axis at one-year spacing."""
    starts = np.zeros(older - younger + 1, dtype=bool)
    for _, a, b, _ in entries:
        low, high = round(a * 1e6), round(b * 1e6)
        if strict:
            if low < younger or high > older or high - low > width:
                continue
            first, last = high - width, low
        else:
            if low > older or high < younger:
                continue
            first, last = low - width, high
        starts[max(first, younger) - younger:min(last, older) - younger + 1] = True
    return starts


def event_histogram(onsets, younger, older):
    """Independently compare the turn number of both ends of each spread."""
    n = older - younger + 1
    rotations = np.arange(n)
    keep = np.ones(n, dtype=bool)
    histogram = np.zeros(n, dtype=np.int64)
    for event in onsets:
        ages = np.asarray(event["drawsBP"]) - younger
        ages = ages[(ages + min(LAGS) >= 0) & (ages + max(LAGS) < n)]
        if not len(ages):
            continue
        low = (rotations + min(LAGS) + ages.min()) // n
        high = (rotations + max(LAGS) + ages.max()) // n
        keep &= low == high
        histogram += np.bincount(ages, minlength=n)
    return keep, histogram


def correlate(spectrum, positions):
    """Count hits after every circular shift. The output must be integral."""
    counts = np.fft.irfft(spectrum * np.fft.rfft(positions), n=len(positions))
    rounded = np.rint(counts)
    if np.max(np.abs(counts - rounded)) > 1e-5:
        raise ValueError("Circular correlation lost integer precision")
    return rounded.astype(np.int32)


def expected(onsets, orbit, younger, older, width, strict):
    keep, histogram = event_histogram(onsets, younger, older)
    n = len(histogram)
    allowed = {key: allowed_starts(row["entries"], younger, older, width, strict)
               for key, row in orbit.items() if key.startswith(ORBIT + SUN)}
    spectrum = np.conj(np.fft.rfft(histogram))
    usable = int(keep.sum())
    minimum = {key: np.full(usable, usable, dtype=np.int32) for key in ("zero", "best")}
    output = {}
    for choice in choices():
        starts = np.logical_and.reduce([allowed[key] for key in choice.split("+")])
        prefix = np.cumsum(starts, dtype=np.int32)
        # Any start in [age - width, age] qualifies the point.
        inside = prefix.copy()
        if width + 1 < n:
            inside[width + 1:] -= prefix[:-width - 1]
        scores = correlate(spectrum, inside > 0)
        maximum = scores.copy()
        for lag in LAGS:
            np.maximum(maximum, np.roll(scores, -lag), out=maximum)
        lags = [lag for lag in LAGS if scores[lag % n] == maximum[0]]
        result = dict(eligible_estimates=int(histogram.sum()), usable_rotations=usable, total_rotations=n,
                      best_lags_years_positive_later=" ".join(map(str, lags)))
        for key, values in [("zero", scores[keep]), ("best", maximum[keep])]:
            # Equal scores receive the least favorable ordinal rank.
            ranks = len(values) - np.searchsorted(np.sort(values), values, side="left")
            np.minimum(minimum[key], ranks, out=minimum[key])
            result[key + "_fits"] = int(values[0])
            result[key + "_this_choice"] = int(ranks[0])
        output[choice] = result
    for row in output.values():
        for key, best_ranks in minimum.items():
            row[key + "_any_choice"] = int((best_ranks <= row[key + "_this_choice"]).sum())
    return output


def check(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    settings = {(r["onsets"], int(r["younger_yr_BP"]), int(r["older_yr_BP"]), int(r["span_years"]), r["rule"])
                for r in rows}
    if len(rows) != 36 or len(settings) != 1 or {r["conditions"] for r in rows} != set(choices()):
        raise ValueError("Expected 36 different conditions at the same settings")
    name, younger, older, width, rule = settings.pop()
    if not 0 <= younger < older <= 654000 or width < 0 or rule not in ("possible", "guaranteed"):
        raise ValueError("Invalid search bounds or rule")
    onsets = json.loads((DATA / "glacial-onsets.json").read_bytes())[name]["onsets"]
    orbit = json.loads((DATA / "orbital-ages.json").read_bytes())
    answers = expected(onsets, orbit, younger, older, width, rule == "guaranteed")
    for row in rows:
        choice = row["conditions"]
        for key, value in answers[choice].items():
            if row[key] != str(value):
                raise ValueError(f"{choice} {key} reported {row[key]}, expected {value}")
    top = min(answers, key=lambda x: answers[x]["best_this_choice"])
    print(f"{path.name} verified all 36 choices and 21 offsets. First by rank {top}, "
          f'{answers[top]["best_any_choice"]} of {answers[top]["usable_rotations"]} rotations.')


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path, nargs="+", help="CSV downloaded from the 36-choice test")
    for path in parser.parse_args().csv:
        check(path)
