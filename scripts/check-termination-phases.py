"""Independent Hobart et al. phase check using the published age-depth draws."""
import argparse
from bisect import bisect_right
from cmath import exp
from pathlib import Path
from math import pi, sin
from statistics import median, quantiles

AGES = (17.5, 133.0, 219.9, 246.3, 336.7, 429.9, 533.5, 585.1, 629.4)
FULL = (0, 1, 3, 4, 5, 8)


def interpolate(x, axis, values):
    upper = bisect_right(axis, x)
    if upper == len(axis) and x == axis[-1]:
        return values[-1]
    if upper == 0 or upper == len(axis):
        raise ValueError(f"{x} is outside the interpolation grid")
    lower = upper - 1
    fraction = (x - axis[lower]) / (axis[upper] - axis[lower])
    return values[lower] + fraction * (values[upper] - values[lower])


def phase_function(ages, series):
    extrema = []
    phases = []
    for index in range(1, len(series) - 1):
        left, center, right = series[index - 1:index + 2]
        if not (left < center > right or left > center < right):
            continue
        # Quadratic interpolation locates each extremum between 1-kyr samples.
        offset = 0.5 * (left - right) / (left - 2 * center + right)
        extrema.append(ages[index] + offset)
        first_phase = 0 if left < center else pi
        phases.append(phases[-1] + pi if phases else first_phase)
    return lambda age: interpolate(age, extrema, phases)


def concentration(ages, phase):
    return abs(sum(exp(1j * phase(age)) for age in ages)) / len(ages)


def rows(path):
    with path.open(encoding="utf-8") as stream:
        for line in stream:
            if line.strip() and not line.lstrip().startswith("%"):
                yield list(map(float, line.replace("D", "E").split()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zenodo_directory", type=Path)
    parser.add_argument("la2004", type=Path)
    args = parser.parse_args()

    depths = [row[0] for row in rows(args.zenodo_directory / "NA-stack_depth_composite.txt")]
    age_matrix = list(rows(args.zenodo_directory / "NA-stack_age-samples.txt"))
    if len(depths) != len(age_matrix) or any(len(row) != 1000 for row in age_matrix):
        raise ValueError("Expected matching U1308 depths and 1,000 age samples per depth")
    median_ages = [median(row) for row in age_matrix]
    event_depths = [interpolate(age, median_ages, depths) for age in AGES]
    samples = [tuple(interpolate(depth, depths, column) for depth in event_depths)
               for column in zip(*age_matrix, strict=True)]

    orbit = [(abs(age) - .05, tilt, eccentricity * sin(perihelion))
             for age, eccentricity, tilt, perihelion in rows(args.la2004)
             if -810 <= age <= 0]
    ages, tilt, precession = zip(*sorted(orbit))
    for name, series in [("Obliquity", tilt), ("Climatic precession", precession)]:
        phase = phase_function(ages, series)
        for label, indices in [("all nine", tuple(range(len(AGES)))), ("six full", FULL)]:
            observed = concentration([AGES[i] for i in indices], phase)
            draws = [concentration([sample[i] for i in indices], phase) for sample in samples]
            cuts = quantiles(draws, n=40, method="inclusive")
            print(f"{name:20} {label:9}  nominal R={observed:.3f}  "
                  f"age-only median={median(draws):.3f}  central 95% [{cuts[0]:.3f}, {cuts[-1]:.3f}]")


if __name__ == "__main__":
    main()
