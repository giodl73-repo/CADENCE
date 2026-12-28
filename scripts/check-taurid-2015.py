"""Summarize the observed Taurid longitude distribution in Spurný et al. Table A.1."""
import argparse
from collections import Counter
from datetime import datetime
from math import floor
from pathlib import Path
import re


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("layout_text", type=Path, help="Paper converted with pdftotext -layout")
    args = parser.parse_args()
    content = args.layout_text.read_text(encoding="utf-8", errors="replace")
    start = content.index("Table A.1. Radiant and orbital data")
    end = content.index("Table A.2. Physical data", start)
    rows = re.findall(r"^\s*EN(\d{6})_\d{6}\s+(SB|S|N)\s+(\d+\.\d+)",
                      content[start:end], re.MULTILINE)
    classes = Counter(branch for _, branch, _ in rows)
    if classes != {"SB": 113, "S": 18, "N": 13}:
        raise ValueError(f"Unexpected class totals {classes}; verify the PDF text layout")
    sample = [(datetime.strptime(day, "%d%m%y").date(), float(angle))
              for day, branch, angle in rows if branch == "SB"]
    days, angles = zip(*sample)
    print(f"{len(rows)} Taurids, {len(sample)} southern-branch detections")
    print(f"{min(days)} to {max(days)}; J2000 solar longitude {min(angles):.3f}–{max(angles):.3f}°")
    for start, count in sorted(Counter(5 * floor(angle / 5) for angle in angles).items()):
        print(f"[{start}, {start + 5})°: {count}")


if __name__ == "__main__":
    main()
