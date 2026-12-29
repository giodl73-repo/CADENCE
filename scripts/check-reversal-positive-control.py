"""Measure averaging loss in the published MD90-0961 reversal positive control."""
import argparse
from bisect import bisect_right
from pathlib import Path
from reversal_template import read_ratios, reversal_background


def averaged_ratio(ages, values, first, last):
    if not ages[0] <= first < last <= ages[-1]:
        raise ValueError("Sample window lies outside the measured age range")
    total = 0.0
    for i in range(bisect_right(ages, first) - 1, len(ages) - 1):
        left, right = ages[i:i + 2]
        if left >= last:
            break
        start, end = max(first, left), min(last, right)
        slope = (values[i + 1] - values[i]) / (right - left)
        total += (values[i] + slope * ((start + end) / 2 - left)) * (end - start)
    return total / (last - first)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("simon_xlsx", type=Path)
    args = parser.parse_args()
    rows = read_ratios(args.simon_xlsx)
    ages, values = zip(*rows)
    reversal = 772
    background = reversal_background(rows)
    peak_age, peak = max((row for row in rows if abs(row[0] - reversal) <= 10),
                        key=lambda row: row[1])
    print(f"{len(rows)} measured points; reference ratio {background:.3f} x 10^-8")
    print(f"Measured reversal peak at {peak_age:g} ka: {peak / background:.2f}x reference")
    for width in (10, 30, 50):
        moving = [(center, averaged_ratio(ages, values, center - width / 2, center + width / 2))
                  for center in range(reversal - 10, reversal + 11)]
        center, ratio = max(moving, key=lambda row: row[1])
        print(f"{width} kyr sample: peak at {center} ka, {ratio / background:.2f}x reference; "
              f"{(ratio - background) / (peak - background):.0%} of measured peak excess")


if __name__ == "__main__":
    main()
