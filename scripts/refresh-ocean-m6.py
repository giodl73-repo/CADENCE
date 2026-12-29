"""Derive month-wide strong westward flow events from OCEANIA's M6 aggregate."""
from calendar import monthrange
from pathlib import Path
import json
import sys


def main(input_path):
    data = json.loads(Path(input_path).read_text(encoding="utf-8"))
    if (data["schema"], data["station"]["name"], data["station"]["nominal_depth_m"]) != (
        "osw.local-mooring-velocity.v1", "M6", 228
    ):
        raise ValueError("Expected OCEANIA's nominal 228 m M6 monthly means.")
    months = {(row["year"], row["month"]): row for row in data["samples"]
              if row["series_kind"] == "monthly" and 2018 <= row["year"] <= 2020
              and not row["partial_month"]}
    if set(months) != {(year, month) for year in range(2018, 2021) for month in range(1, 13)}:
        raise ValueError("Expected all 36 month labels from the three complete calendar years.")
    lines = ["event\tstart\tend\tsource"]
    source = data["source_url"]
    for (year, month), row in sorted(months.items()):
        speed = row["eastward_mean_cm_s"]
        if speed <= -10:
            stamp = f"{year:04d}-{month:02d}"
            coverage = row["hourly_coverage_fraction"]
            note = f"M6 228 m; mean eastward component {speed:.2f} cm/s; {coverage:.0%} hourly coverage. Darelius et al. (2024), CC BY 4.0; OCEANIA aggregation. {source}"
            lines.append(f"M6 strong westward month\t{stamp}-01\t{stamp}-{monthrange(year, month)[1]:02d}\t{note}")
    output = Path(__file__).resolve().parents[1] / "web/data/m6-westward-months.tsv"
    output.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main(sys.argv[1])
