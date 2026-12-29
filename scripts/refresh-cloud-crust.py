"""Build the VA13/2-237KD sample geometry from Koll et al. Supplementary Table 1."""
import argparse
import json
import math
from pathlib import Path
import re
from statistics import linear_regression

SOURCE = "https://doi.org/10.1038/s41467-024-55662-4"
HALF_LIFE_KYR = 1390
ROW = re.compile(r"^\s*(?:\(([ab])\))?\s*(\d+)\s*[-–]\s*(\d+)\s+\d+\s+\d+"
                 r"\s+[\d.]+\s*±\s*[\d.]+\s+([\d.]+)\s*±\s*([\d.]+)\s*$")


def read_profiles(path):
    profiles = {"a": [], "b": []}
    hole = None
    for line in path.read_text(encoding="utf-8").splitlines():
        if hole == "b" and line.lstrip().startswith("4DR"):
            break
        match = ROW.fullmatch(line)
        if match:
            label, *values = match.groups()
            hole = label or hole
            if hole:
                profiles[hole].append(tuple(map(float, values)))
    for hole, samples in profiles.items():
        if len(samples) < 20 or any(first[1] > second[0] for first, second in zip(samples, samples[1:])):
            raise ValueError(f"Unexpected table structure for drill-hole {hole}")
    return profiles


def fit_rate(samples, shallow, deep):
    section = [row for row in samples if shallow <= row[0] and row[1] <= deep]
    trend = linear_regression([(lo + hi) / 2 for lo, hi, _, _ in section],
                              [math.log(value) for _, _, value, _ in section])
    return -math.log(2) / (HALF_LIFE_KYR * trend.slope)


def summarize(hole, samples):
    upper = fit_rate(samples, 2, 8)
    lower = fit_rate(samples, 8, 28 if hole == "a" else 23)

    def age(depth):
        return min(depth, 8) / upper + max(0, depth - 8) / lower

    return {
        "hole": hole,
        "ratesMmPerMyr": [round(1000 * rate, 4) for rate in (upper, lower)],
        "samples": [
            {"depthMm": [lo, hi], "youngerKyr": round(age(lo), 3),
             "olderKyr": round(age(hi), 3), "relativeError": round(error / value, 6)}
            for lo, hi, value, error in samples if age(hi) >= 1000 and age(lo) <= 4000
        ],
    }


def pulse_excess(sample, center, duration, multiplier):
    first, last = sample["youngerKyr"], sample["olderKyr"]
    start = max(first, center - duration / 2)
    end = min(last, center + duration / 2)
    if end <= start:
        return 0.0
    decay = math.log(2) / HALF_LIFE_KYR
    fraction = math.exp(-decay * (start - first)) * math.expm1(-decay * (end - start))
    return (multiplier - 1) * fraction / math.expm1(-decay * (last - first))


def log_background(samples):
    trend = linear_regression([(lo + hi) / 2 for lo, hi, _, _ in samples],
                              [math.log(value) for _, _, value, _ in samples])
    return lambda row: trend.intercept + trend.slope * (row[0] + row[1]) / 2


def recovery_check(profile, raw_samples):
    # Fit a local trend in the upper growth segment, excluding every layer
    # that could contain a trial pulse of the duration being tested.
    raw = {(lo, hi): (lo, hi, value, error) for lo, hi, value, error in raw_samples}
    geometry = [s for s in profile["samples"] if 2 <= s["depthMm"][0] and s["depthMm"][1] <= 8]
    for duration in (10, 100):
        younger, older = 2000 - duration / 2, 3000 + duration / 2
        controls = [raw[tuple(s["depthMm"])] for s in geometry
                    if s["olderKyr"] <= younger or s["youngerKyr"] >= older]
        targets = [s for s in geometry if s["olderKyr"] > younger and s["youngerKyr"] < older]
        print(f"Hole {profile['hole']}, {duration} kyr: {len(controls)} controls, {len(targets)} target slices")
        if len(controls) < 3 or not targets:
            print("  Too few controls to fit and leave one out.")
            continue
        threshold = max(abs(math.log(row[2]) - log_background(controls[:i] + controls[i + 1:])(row))
                        for i, row in enumerate(controls))
        background = log_background(controls)
        residuals = [math.log(raw[tuple(s["depthMm"])][2]) - background(raw[tuple(s["depthMm"])])
                     for s in targets]
        print(f"  Threshold +{math.expm1(threshold):.1%}, "
              f"largest observed residual {math.expm1(max(residuals)):+.1%}")
        for multiplier in (3, 9):
            recovered = sum(any(
                math.log1p(excess) + residual > threshold
                for sample, residual in zip(targets, residuals, strict=True)
                if (excess := pulse_excess(sample, center, duration, multiplier)) > 0
            ) for center in range(2000, 3001))
            print(f"  {multiplier}x background: {recovered}/1001 trial centers flagged")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("supplement_text", type=Path)
    parser.add_argument("--check-recovery", action="store_true",
                        help="print a fixed-age exploratory injection and recovery check")
    args = parser.parse_args()
    profiles = read_profiles(args.supplement_text)
    result = {"source": SOURCE, "halfLifeKyr": HALF_LIFE_KYR,
              "profiles": [summarize(hole, rows) for hole, rows in profiles.items()]}
    if args.check_recovery:
        for profile in result["profiles"]:
            recovery_check(profile, profiles[profile["hole"]])
        return
    output = Path(__file__).resolve().parents[1] / "web/data/cloud-crust-samples.json"
    output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8", newline="\n")
    for profile in result["profiles"]:
        print(profile["hole"], profile["ratesMmPerMyr"], len(profile["samples"]))


if __name__ == "__main__":
    main()
