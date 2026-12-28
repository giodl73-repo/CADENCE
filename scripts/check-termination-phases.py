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


def profile_onsets(path):
    """Find threshold entries along forward time on a regular BP age grid."""
    profile = list(rows(path))
    if any(len(row) != 2 for row in profile) or not all(
        abs(new[0] - old[0] - .1) < 1e-6 for old, new in zip(profile, profile[1:])
    ):
        raise ValueError(f"{path.name} requires age and δ18O on an ascending 0.1-kyr grid")
    # A least-squares slope over 11 grid points estimates a centered 1-kyr trend.
    # Age increases into the past, so negate the age slope for forward time.
    candidates = []
    below = False
    for index in range(len(profile) - 6, 4, -1):
        age = profile[index][0]
        slope = -sum(offset * profile[index + offset][1] for offset in range(-5, 6)) / 110
        if slope <= -.02 and not below:
            candidates.append(age)
        below = slope <= -.02
    detected = []
    for nominal in AGES:
        nearby = [age for age in candidates if abs(age - nominal) <= 5]
        if not nearby:
            raise ValueError(f"{path.name} has no threshold entry near {nominal} ka BP")
        detected.append(min(nearby, key=lambda age: abs(age - nominal)))
    return detected


def null_ages(trials, seed):
    import numpy as np

    rng = np.random.default_rng(seed)
    start = rng.uniform(2000, 4000, trials)
    volume = rng.uniform(0, 90, trials)
    cooling = np.zeros(trials, dtype=int)
    count = np.zeros(trials, dtype=int)
    events = np.empty((trials, len(AGES)))
    for elapsed in range(1, 2000):
        active = (cooling == 0) & (count < len(AGES))
        volume[active] += rng.normal(1, 2, active.sum())
        tipped = np.flatnonzero(active & (volume >= 90))
        events[tipped, count[tipped]] = start[tipped] - elapsed
        count[tipped] += 1
        cooling[cooling > 0] -= 1
        cooling[tipped] = 10
        volume[tipped] = 0
        if np.all(count == len(AGES)):
            return events
    raise RuntimeError("Null simulation exceeded the available 2,000-kyr span")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zenodo_directory", type=Path)
    parser.add_argument("la2004", type=Path)
    parser.add_argument("--profiles", type=Path, nargs="+",
                        help="optional sampled isotope profiles on the median 0.1-kyr BP chronology")
    parser.add_argument("--null-trials", type=int, default=0,
                        help="number of biased-random-walk trials (requires NumPy)")
    parser.add_argument("--seed", type=int, default=20261227)
    args = parser.parse_args()
    if args.null_trials and args.null_trials < 40:
        parser.error("--null-trials must be zero or at least 40")

    depths = [row[0] for row in rows(args.zenodo_directory / "NA-stack_depth_composite.txt")]
    age_matrix = list(rows(args.zenodo_directory / "NA-stack_age-samples.txt"))
    if len(depths) != len(age_matrix) or any(len(row) != 1000 for row in age_matrix):
        raise ValueError("Expected matching U1308 depths and 1,000 age samples per depth")
    median_ages = [median(row) for row in age_matrix]
    profiles = [profile_onsets(path) for path in args.profiles] if args.profiles else [AGES]
    depth_sets = [[interpolate(age, median_ages, depths) for age in profile] for profile in profiles]
    samples = [tuple(interpolate(depth, depths, column) for depth in event_depths)
               for column in zip(*age_matrix, strict=True) for event_depths in depth_sets]
    null = null_ages(args.null_trials, args.seed) if args.null_trials else ()

    orbit = [(abs(age) - .05, tilt, eccentricity * sin(perihelion))
             for age, eccentricity, tilt, perihelion in rows(args.la2004)
             if -(4100 if args.null_trials else 810) <= age <= 0]
    ages, tilt, precession = zip(*sorted(orbit))
    for name, series in [("Obliquity", tilt), ("Climatic precession", precession)]:
        phase = phase_function(ages, series)
        for label, indices in [("all nine", tuple(range(len(AGES)))), ("six full", FULL)]:
            observed = concentration([AGES[i] for i in indices], phase)
            draws = [concentration([sample[i] for i in indices], phase) for sample in samples]
            cuts = quantiles(draws, n=40, method="inclusive")
            sample_label = "profile and chronology" if args.profiles else "age-only"
            print(f"{name:20} {label:9}  nominal R={observed:.3f}  "
                  f"{sample_label} median={median(draws):.3f}  central 95% [{cuts[0]:.3f}, {cuts[-1]:.3f}]")
            if args.null_trials and label == "all nine":
                baseline = [concentration(sequence, phase) for sequence in null]
                critical = quantiles(baseline, n=20, method="inclusive")[-1]
                p_value = (1 + sum(score >= observed for score in baseline)) / (1 + len(baseline))
                print(f"  Null 95th percentile={critical:.3f}, nominal p={p_value:.4f}, "
                      f"draws above threshold={sum(score > critical for score in draws) / len(draws):.1%}")


if __name__ == "__main__":
    main()
