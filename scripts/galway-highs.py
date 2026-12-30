"""Q229. Test a single M2 clock against held-out Galway Port high waters.

Irish Marine Institute, Irish National Tide Gauge Network, CC BY 4.0.
https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.html
This retrospective comparison is unsuitable for navigation or flood warnings.
"""
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

import numpy as np

CACHE = Path(__file__).resolve().parents[1] / "target" / "ireland"
SOURCE = "https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.csv"
M2_MINUTES = 60 * 360 / 28.9841042
MAX_STEP = 7  # minutes. The record changes from 6- to 5-minute sampling.


def records():
    CACHE.mkdir(parents=True, exist_ok=True)
    digest = sha256()
    times, heights = [], []
    for y in range(2009, 2025):
        path = CACHE / f"{y}.csv"
        if not path.exists():
            end = f"{y+1}-01-01" if y != 2024 else "2024-01-03"
            query = ('time,station_id,Water_Level_LAT,Water_Level_OD_Malin,QC_Flag&station_id="Galway Port"'
                     f'&time>={y}-01-01T00:00:00Z&time<{end}T00:00:00Z')
            with urlopen(SOURCE + "?" + quote(query, safe="&=,"), timeout=120) as response:
                raw = response.read()
            if not raw.startswith(b"time,station_id,Water_Level_LAT,Water_Level_OD_Malin,QC_Flag"):
                raise ValueError(f"Check the response for {y}")
            path.write_bytes(raw)
        digest.update(path.read_bytes())
        with path.open(encoding="utf-8") as f:
            next(f)
            next(f)
            for row in f:
                instant, station, _, value, flag = row.strip().split(",")
                if station != "Galway Port" or not instant.endswith("Z"):
                    raise ValueError("Check station and clock")
                if flag != "1" or value == "NaN":
                    continue
                times.append(datetime.fromisoformat(instant[:-1] + "+00:00").timestamp() / 60)
                heights.append(float(value))
    t, h = np.asarray(times), np.asarray(heights)
    if not np.isfinite(h).all() or np.any(np.diff(t) <= 0):
        raise ValueError("Nonfinite height or time reversal")
    print("Input checksum", digest.hexdigest(), "good readings", len(t),
          "breaks > 7 min", np.sum(np.diff(t) > MAX_STEP))
    return t, h, digest.hexdigest()


def highs(t, h, half_window=180):
    """Pick sampled maxima before consulting any prediction."""
    candidates = 1 + np.flatnonzero((h[1:-1] > h[:-2]) & (h[1:-1] >= h[2:]))
    # Require uninterrupted observations on both sides and a real fall
    # away from each high. Take the earliest time of a tied peak.
    gaps = np.r_[0, np.cumsum(np.diff(t) > MAX_STEP)]
    left = np.searchsorted(t, t[candidates] - half_window, side="right") - 1
    right = np.searchsorted(t, t[candidates] + half_window)
    out = []
    for i, a, b in zip(candidates, left, right):
        if a < 0 or b >= len(t) or gaps[b] != gaps[a]:
            continue
        if h[i] - max(h[a], h[b]) >= .3 and np.argmax(h[a:b+1]) == i - a:
            out.append(t[i])
    return np.asarray(out)


def evaluate(peaks, anchor, end):
    obs = peaks[(peaks > anchor) & (peaks < end)]
    cycles = np.rint((obs - anchor) / M2_MINUTES).astype(int)
    unique, counts = np.unique(cycles, return_counts=True)
    keep = np.isin(cycles, unique[counts == 1]) & (cycles > 0)
    error = obs[keep] - (anchor + cycles[keep] * M2_MINUTES)
    return obs[keep], error, int(sum(~keep))


def label(t):
    return datetime.fromtimestamp(t * 60, timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def main():
    t, h, checksum = records()
    base = highs(t, h)
    anchor = base[0]
    # Compare the next fifteen calendar years after this sample.
    end = datetime.fromtimestamp(anchor * 60, timezone.utc).replace(year=2024).timestamp() / 60
    series = {}
    for width in [180, 150, 210]:
        peaks = base if width == 180 else highs(t, h, width)
        if np.any(peaks != np.rint(peaks)):
            raise ValueError("Keep sub-minute precision for these observations")
        series[str(width)] = peaks[peaks < end].astype(int).tolist()
        obs, errors, excluded = evaluate(peaks, anchor, end)
        absolute = np.abs(errors)
        print("Half-window", width, "anchor", label(anchor), "last", label(obs[-1]))
        print("Tested", len(obs), "ambiguous/excluded", excluded,
              "within 15 min", np.sum(absolute <= 15), "fraction", round(np.mean(absolute <= 15), 5))
        print("Absolute error in minutes (50%, 95%, max)",
              np.round(np.percentile(absolute, [50, 95, 100]), 2),
              "maximum at", label(obs[np.argmax(absolute)]))
        if width == 180:
            years = np.array([datetime.fromtimestamp(x * 60, timezone.utc).year for x in obs])
            print("Yearly median signed errors",
                  {int(y): float(round(np.median(errors[years == y]), 2)) for y in np.unique(years)})
    # Use the same later years for all alternate anchors in January 2009.
    february = datetime(2009, 2, 1, tzinfo=timezone.utc).timestamp() / 60
    rates = [np.mean(np.abs(evaluate(base[base >= february], a, end)[1]) <= 15)
             for a in base[base < february]]
    print("January anchors", len(rates), "range", round(min(rates), 4), round(max(rates), 4))
    result = {"source": SOURCE, "sha256": checksum, "unit": "UTC minutes since 1970-01-01",
              "period": M2_MINUTES, "end": end, "anchors": base[base < february].astype(int).tolist(),
              "peaks": series}
    path = Path(__file__).resolve().parents[1] / "web/data/galway-highs.json"
    path.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
