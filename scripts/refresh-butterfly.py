"""Reduce NASA MSFC sunspot-area data and verify hemisphere orientation and named peaks."""
from argparse import ArgumentParser
from datetime import datetime, timedelta
import json
from pathlib import Path
from urllib.request import urlopen

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
URLS = {
    "bfly.txt": "https://solarscience.msfc.nasa.gov/greenwch/bflydata.txt",
    "sunmonthly.csv": "https://www.sidc.be/SILSO/DATA/SN_m_tot_V2.0.csv",
    "sunsmoothed.csv": "https://www.sidc.be/SILSO/DATA/SN_ms_tot_V2.0.csv",
    "north.txt": "https://solarscience.msfc.nasa.gov/greenwch/sunspot_area_north.txt",
    "south.txt": "https://solarscience.msfc.nasa.gov/greenwch/sunspot_area_south.txt"
}


def main(cache):
    cache.mkdir(exist_ok=True, parents=True)
    for name, url in URLS.items():
        if not (cache / name).exists():
            with urlopen(url, timeout=45) as r:
                (cache / name).write_bytes(r.read())
    text = (cache / "bfly.txt").read_text(encoding="ascii").replace(",", " ")
    table = np.fromstring(text, sep=" ", dtype=int).reshape(-1, 51)
    if not np.array_equal(table[:, 0], np.arange(275, 2182)) or table[:, 1:].min() < 0:
        raise ValueError("Check Carrington rotation sequence and non-negative areas")
    dates = [datetime(2000, 1, 1, 12) + timedelta(days=float(2398167.4 + (n - .5) * 27.2753 - 2451545))
             for n in table[:, 0]]
    north, south = (np.loadtxt(cache / f, skiprows=1) for f in ["north.txt", "south.txt"])
    if not np.array_equal(north[:, :2], south[:, :2]):
        raise ValueError("Different monthly supports")
    contrast = {(y, m): a - b for (y, m, a), (_, _, b) in zip(north, south)}
    expected = [contrast[d.year, d.month] for d in dates]
    measured = table[:, 26:].sum(axis=1) - table[:, 1:26].sum(axis=1)
    corr = np.corrcoef(expected, measured)[0, 1]
    if corr < 0.8:
        raise ValueError("Check latitude ordering against hemispheric monthly totals")
    print("North-south monthly contrast correlation", corr)
    minima = [s.split("\t")[1][:7] for s in (ROOT / "web/data/cadence-history.tsv").read_text(
        encoding="utf8").splitlines() if s.startswith("SILSO sunspot minimum\t")]
    starts = [[i + 1, date] for i, date in enumerate(minima) if "1874" <= date <= "2016"]
    print(starts)
    if starts[0][0] != 12 or starts[-1][0] != 24:
        raise ValueError("Check cycle numbering")
    for name in ["sunmonthly.csv", "sunsmoothed.csv"]:
        counts = np.loadtxt(cache / name, delimiter=";", usecols=(0, 1, 3))
        for first, end in [(1986 + 9/12, 1996 + 8/12), (2019 + 12/12, 2026)]:
            times = counts[:, 0] + counts[:, 1] / 12
            cut = counts[(times >= first) & (times < end)]
            print(name, cut[cut[:, 2].argmax()])
    records = [[int(n), stamp.date().isoformat(), *values] for (n, *values), stamp in zip(table.tolist(), dates)]
    data = {"url": URLS["bfly.txt"], "unit": "millionths of a hemisphere",
            "bins": "50 equal steps of sin(latitude), south to north",
            "rotations": records, "cycleStarts": starts}
    (ROOT / "web/data/butterfly.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n", encoding="utf8")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--cache", type=Path, default=ROOT / "target/butterfly")
    main(parser.parse_args().cache)
