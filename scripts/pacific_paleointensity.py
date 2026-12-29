"""Read and average published Pacific relative paleointensity profiles."""
from collections import defaultdict
from statistics import median


def read_rpi(path):
    rows = []
    for line in path.read_text(encoding="utf-8").splitlines():
        columns = line.split()
        if len(columns) != 8:
            continue
        try:
            _, age_ma, _, _, _, reversal_angle, rpi, _ = map(float, columns)
        except ValueError:
            continue
        if 1.7 <= age_ma <= 3.2 and 0 <= reversal_angle <= 180 and rpi > 0:
            rows.append((age_ma * 1000, rpi))
    if not rows or any(b[0] < a[0] for a, b in zip(rows, rows[1:])):
        raise ValueError(f"{path.name}: missing or nonmonotonic records in the expected age range")
    return rows


def distinct_ages(rows):
    by_age = defaultdict(list)
    for age, value in rows:
        by_age[age].append(value)
    return [(age, median(values)) for age, values in by_age.items()]


def mean_rpi(rows, first, last, maximum_gap=25):
    if first < rows[0][0] or last > rows[-1][0]:
        return None
    total = 0.0
    for (a, left), (b, right) in zip(rows, rows[1:]):
        start, end = max(a, first), min(b, last)
        if end <= start:
            continue
        if b - a > maximum_gap:
            return None
        slope = (right - left) / (b - a)
        total += (left + slope * ((start + end) / 2 - a)) * (end - start)
    return total / (last - first)
