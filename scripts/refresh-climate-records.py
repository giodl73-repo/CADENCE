"""Build the offline records from named source releases. Needs NumPy and netCDF4."""
from argparse import ArgumentParser
import csv
from hashlib import sha256
from io import StringIO
import json
from pathlib import Path
from urllib.request import urlopen

from netCDF4 import Dataset
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "lr04-pangaea.tsv": "https://doi.pangaea.de/10.1594/PANGAEA.701576?format=textfile",
    "gistemp.csv": "https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv",
    "co2.txt": "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt",
    "lgmr.nc": "https://www.ncei.noaa.gov/pub/data/paleo/reconstructions/osman2021/LGMR_GMST_ens.nc",
    "ngtemp.txt": "https://www.ncei.noaa.gov/pub/data/paleo/icecore/greenland/summit/ngrip/ngrip2014temp.txt",
    "la04.asc": "https://ssp.imcce.fr/insola/earth/online/earth/La2004/INSOLN.LA2004.BTL.ASC",
    "pages.nc": "https://www.ncei.noaa.gov/pub/data/paleo/pages2k/neukom2019temp/pages2k_ngeo19_recons.nc"
}
METHODS = ["BHM", "CPS", "DA", "M08", "OIE", "PAI", "PCR"]


def quantiles(members):
    return np.quantile(members, [.025, .5, .975], axis=0).T.round(5).tolist()


def lr04(cache):
    """PANGAEA Appendix 1. Keep its values and check the authors' column if available."""
    header, sep, body = (cache / "lr04-pangaea.tsv").read_text(encoding="utf8").partition("*/")
    if not sep or "PANGAEA.701576" not in header or "CC-BY-3.0" not in header:
        raise ValueError("Check the LR04 archive citation and license before importing")
    labels, values = body.strip().split("\n", 1)
    if labels.split("\t") != ["Age [ka BP]", "δ18O stack [‰]", "δ18O std dev [±]"]:
        raise ValueError("Check the LR04 columns and units")
    data = np.loadtxt(StringIO(values))
    if data.shape != (2115, 3) or not np.isfinite(data).all() or np.any(data[:, 2] < 0):
        raise ValueError("Check the LR04 Appendix 1 dimensions and uncertainties")
    # NOAA and the original author table identify column 3 as one standard error.
    original = cache / "lr04.txt"
    if original.is_file() and not np.array_equal(data, np.loadtxt(original, skiprows=5)):
        raise ValueError("LR04 differs from the author's table in lr04.txt")
    return data[data[:, 0] <= 2000]


def rates(lgmr, common):
    result = {}
    for length in (200, 400, 800):
        k = length // 200
        historic = (common[:, -length:].mean(axis=1) - common[:, -2*length:-length].mean(axis=1))
        changes = []
        for edge in range(10000, 20001, 200):
            j = edge // 200
            younger = lgmr[:, j:j+k].mean(axis=1)
            older = lgmr[:, j+k:j+2*k].mean(axis=1)
            changes.append([edge, *quantiles((younger - older) * 100 / length)])
        result[length] = {"common": quantiles(historic * 100 / length), "deglaciation": changes}
    return result


def build(cache):
    provenance = {}
    for name, url in SOURCES.items():
        path = cache / name
        if not path.exists():
            with urlopen(url, timeout=90) as response:
                payload = response.read(30_000_000)
            if len(payload) >= 30_000_000 or payload.lstrip().startswith(b"<"):
                raise ValueError(f"Unexpected download for {url}")
            path.write_bytes(payload)
        provenance[name] = {"url": url, "sha256": sha256(path.read_bytes()).hexdigest()}

    # Use the original seven reconstruction methods, giving each equal weight.
    with Dataset(cache / "pages.nc") as source:
        if not np.array_equal(source["year"][:], np.arange(1, 2001)):
            raise ValueError("Unexpected Common Era years")
        common = np.concatenate([source[m][:].filled(np.nan).T for m in METHODS])
    with Dataset(cache / "lgmr.nc") as source:
        if not np.array_equal(source["age"][:], np.arange(100, 24000, 200)):
            raise ValueError("Unexpected LGMR age bins")
        # This variable stores a string missing_value attribute. Check all data directly.
        source.set_auto_mask(False)
        lgmr = source["gmst"][:].astype(float)
    if (lgmr.shape != (500, 120) or common.shape != (7000, 2000) or
            not np.all(np.abs(lgmr) < 50) or not np.all(np.abs(common) < 20)):
        raise ValueError("Unexpected ensemble shape or missing data")
    anomalies = lgmr - lgmr[:, :1]
    gmst = [[100 + i * 200, *q] for i, q in enumerate(quantiles(anomalies))]

    text = (cache / "ngtemp.txt").read_text(encoding="latin1")
    table = next(i for i, row in enumerate(text.splitlines()) if row.startswith("depth_m"))
    g = np.loadtxt(StringIO(text), skiprows=table + 1, usecols=(2, 4))
    if not np.all(np.diff(g[:, 0]) > 0) or not np.all((-90 < g[:, 1]) & (g[:, 1] < 0)):
        raise ValueError("Unexpected NGRIP axes")
    bins = g[:, 0].astype(int) // 100
    ngrip = [[100*i + 50, round(float(g[bins == i, 1].mean()), 4), int(np.sum(bins == i))] for i in range(100, 1200)]
    baseline = np.mean([r[1] for r in ngrip[:10]])

    with (cache / "gistemp.csv").open(encoding="utf8") as f:
        next(f)
        annual = [[int(r["Year"]), float(r["J-D"])] for r in csv.DictReader(f)
                  if r["Year"].isdigit() and int(r["Year"]) <= 2025]
    co2 = np.loadtxt(cache / "co2.txt", usecols=(0, 1, 3, 4))
    co2 = co2[co2[:, 0] <= 2025]
    if ([r[0] for r in annual] != list(range(1880, 2026)) or not np.all(co2[:, 2:] > 0) or
            not np.array_equal(12 * co2[:, 0] + co2[:, 1], np.arange(1958*12 + 3, 2026*12 + 1))):
        raise ValueError("Check GISTEMP or CO2 coverage")
    mauna = [[int(y), int(m), a, b] for y, m, a, b in co2]

    isotope = lr04(cache)
    raw = (cache / "la04.asc").read_text().replace("D", "E")
    orbits = np.loadtxt(StringIO(raw), max_rows=2002)
    if not np.array_equal(orbits[:, 0], -np.arange(2002)) or not np.all(np.diff(isotope[:, 0]) > 0):
        raise ValueError("Check ages or time direction")
    result = {"provenance": provenance, "lgmr": gmst, "ngrip": ngrip, "ngripReference": round(float(baseline), 5),
              "rates": rates(lgmr, common), "gistemp": annual, "co2": mauna,
              "lr04": isotope.tolist(), "la2004": orbits.round(10).tolist()}
    print("Global 21 ka", gmst[104:106], "NGRIP reference", baseline)
    print("NGRIP min / max", min(ngrip, key=lambda r: r[1]), max(ngrip, key=lambda r: r[1]))
    for width, r in result["rates"].items():
        print("Rates", width, r["common"], "11.6ka", r["deglaciation"][8], "peak", max(r["deglaciation"], key=lambda x: x[2]))
    print("Lengths", len(isotope), len(orbits), len(annual), len(mauna))
    return result


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--cache", type=Path, default=ROOT / "target/climate-records")
    cache = parser.parse_args().cache
    cache.mkdir(exist_ok=True, parents=True)
    result = build(cache)
    (ROOT / "web/data/climate-records.json").write_text(
        json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n", encoding="utf8")
