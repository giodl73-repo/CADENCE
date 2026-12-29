"""Check dated Pacific paleointensity near three Eltanin reversal ties."""
from statistics import median
import argparse
from pathlib import Path

from pacific_paleointensity import read_rpi


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site851_text", type=Path)
    parser.add_argument("site1021_text", type=Path)
    args = parser.parse_args()
    for site, path in [("851", args.site851_text), ("1021", args.site1021_text)]:
        rows = read_rpi(path)
        print(f"ODP {site}: {len(rows)} dated RPI rows in 1.7–3.2 Ma")
        for name, age in [("Olduvai boundary", 1945), ("Gauss–Matuyama", 2581), ("Kaena boundary", 3032)]:
            flanks = [rpi for time, rpi in rows if 25 < abs(time - age) <= 100]
            if not flanks:
                print(f"  {name}: insufficient flank values")
                continue
            for half_width in (10, 25):
                near = [rpi for time, rpi in rows if abs(time - age) <= half_width]
                if near:
                    print(f"  {name} ±{half_width} kyr: {len(near)} near, {len(flanks)} flank | "
                          f"near median / flank median = {median(near) / median(flanks):.2f}")


if __name__ == "__main__":
    main()
