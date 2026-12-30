"""Reproduce Q240 with Python, NumPy and public NOAA CO-OPS hourly heights.

Uses the data retrieval API https://api.tidesandcurrents.noaa.gov/api/prod/
and speeds from https://tidesandcurrents.noaa.gov/harcon.html?id=8443970 .
Prints diagnostics only. Does not download data into the site.
"""
import datetime as dt
import json
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np

STATIONS = {"8443970": "Boston", "8418150": "Portland"}
SPEEDS = {"M2": 28.984104, "S2": 30, "N2": 28.43973, "K1": 15.041069, "O1": 13.943035}


def record(station, year):
    query = urlencode(dict(product="hourly_height", application="CADENCE",
                           begin_date=f"{year}0101", end_date=f"{year}1231",
                           datum="NAVD", station=station, time_zone="gmt",
                           units="metric", format="json"))
    with urlopen("https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?" + query,
                 timeout=60) as stream:
        response = json.load(stream)
    if "error" in response or response["metadata"]["id"] != station:
        raise ValueError(response.get("error", "Unexpected station"))
    return response["data"]


def fit(rows, year, month):
    start = dt.datetime(year, month, 1)
    times, obs = [], []
    for row in rows:
        stamp = dt.datetime.fromisoformat(row["t"])
        if stamp.year == year and stamp.month == month and row["v"].strip():
            times.append((stamp - start).total_seconds() / 3600)
            obs.append(float(row["v"]))
    if times != list(range(31 * 24)) or not np.isfinite(obs).all():
        raise ValueError(f"Expected a full January or July ({year}-{month})")
    phase = np.deg2rad(np.outer(times, list(SPEEDS.values())))
    x = np.column_stack((np.ones(len(times)), np.sin(phase), np.cos(phase)))
    coef, _, rank, _ = np.linalg.lstsq(x, obs, rcond=None)
    if rank != x.shape[1]:
        raise ValueError("Singular fit")
    return np.array([np.mean(obs), np.hypot(coef[1], coef[1 + len(SPEEDS)]),
                     np.hypot(coef[2], coef[2 + len(SPEEDS)]),
                     np.sqrt(np.mean((obs - x @ coef) ** 2))])


if __name__ == "__main__":
    print("Metres · mean NAVD88, M2 amplitude, S2 amplitude, residual RMS")
    for code, name in STATIONS.items():
        pairs = []
        for yr in range(2021, 2025):
            data = record(code, yr)
            pair = np.stack([fit(data, yr, m) for m in (1, 7)])
            print(name, yr, "Jan", pair[0].round(4), "Jul", pair[1].round(4))
            pairs.append(pair)
        changes = np.array(pairs)[:, 1] - np.array(pairs)[:, 0]
        print(name, "July minus January · mean and range", changes.mean(0).round(4),
              changes.min(0).round(4), changes.max(0).round(4))
