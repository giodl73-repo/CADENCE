"""Extract dated regional isotope features from two pinned NOAA/WDS cave archives."""
import argparse
from collections import Counter, defaultdict
from decimal import Decimal
from hashlib import sha256
from pathlib import Path
from statistics import mean, median
from urllib.request import urlopen

from orbital_ages import DATA, extrema, formatted

CHINA = "https://www.ncei.noaa.gov/pub/data/paleo/speleothem/asia/china/cheng2016composite-noaa.txt"
NEVADA = "https://www.ncei.noaa.gov/pub/data/paleo/speleothem/northamerica/usa/nevada/wendt2025/wendt2025-dh2-isot.txt"
DIGESTS = {
    CHINA: "701ea9a896bf7d81111fd7c395c61c55d8835879a39d98d1a91d5dcae28c045b",
    NEVADA: "98a97e7db2a0a64c60484597f2987d16c2675d09d559f8d5b588afe12e1b4511",
}
DIRECTIONS = ("High", "Low")
RADIUS = 10_000


def read_rows(source, content, header):
    if sha256(content).hexdigest() != DIGESTS[source]:
        raise ValueError(f"Check the original bytes and review any changes to {source}")
    lines = content.decode("utf-8").splitlines()
    rows = [line.strip().split("\t") for line in lines if line.strip() and not line.startswith("#")]
    if rows[0] != header.split() or any(len(row) != len(rows[0]) for row in rows[1:]):
        raise ValueError(f"Column mismatch in {source}")
    return rows[1:]


def china_samples(rows, combine=mean):
    """Group by the reported calendar age before deriving local extrema."""
    values = defaultdict(list)
    for age, isotope in rows:
        year = Decimal(age) * 1000
        value = Decimal(isotope)
        if not year.is_finite() or year != int(year) or not value.is_finite():
            raise ValueError("Invalid age or isotope measurement in the China composite")
        values[int(year)].append(value)
    return [(age, combine(readings), len(readings)) for age, readings in values.items()]


def nevada_samples(rows):
    """Use the continuous part of the D/P splice and preserve absent uncertainties."""
    result = []
    for depth, isotope, _, year, uncertainty, core, _ in rows:
        if core.startswith("Hiatus ") or isotope == "NaN":
            continue
        age = int(year)
        if not 26_000 <= age < 582_000:
            continue
        sigma2 = None if uncertainty == "NaN" else int(uncertainty)
        value = Decimal(isotope)
        if (core not in ("D", "P") or not value.is_finite() or
                (core == "D") != (sigma2 is not None) or (sigma2 is not None and sigma2 <= 0)):
            raise ValueError(f"Check the core, isotope and uncertainty at {depth} cm")
        result.append((age, value, sigma2, core, depth))
    return result


def peaks(samples):
    years = [row[0] for row in samples]
    if any(not 0 < b - a <= 1500 for a, b in zip(years, years[1:])):
        raise ValueError("Check for duplicate ages, reversals or a gap over 1,500 years")
    for i, j, direction in extrema(years, [row[1] for row in samples], RADIUS):
        if i != j:
            raise ValueError("A plateau needs an explicit central-age and uncertainty rule")
        yield direction, samples[i], years[i - 1], years[i + 1]


def groups():
    output = {}
    for direction in DIRECTIONS:
        end = " · local " + direction.lower()
        output["china" + direction] = dict(
            label="Chinese caves δ¹⁸O" + end, origin="cheng2016", topic="Cave climate",
            kind="Sample bracket", clock="Calendar ka BP divided by 1,000, before 1950 CE",
            note="Asian monsoon composite of four caves, U–Th anchored. Mean at each reported age, then a "
                 "unique extreme within ±10 kyr. Nearest distinct sample ages give the bracket. "
                 "The composite table supplies no per-sample dating uncertainty.", entries=[])
        for mode in ("", "Bounds"):
            output["dh2" + direction + mode] = dict(
                label="Devils Hole 2 δ¹⁸O" + end + (" (2σ)" if mode else ""), origin="wendt2025",
                topic="Cave climate", kind="Dating uncertainty" if mode else "Sample bracket",
                clock="Calendar years BP divided by 1,000, before 1950 CE",
                note="Nevada, U-series chronology. Core D extremes within ±10 kyr of the D/P composite, "
                     "26–582 ka. Only centers with a reported uncertainty. " +
                     ("Bounds use the central sample age ± its reported 2σ. Age errors can be correlated."
                      if mode else "Bounds use the nearest measured samples on each side."), entries=[])
    return output


def generate(china, nevada):
    output = groups()
    for direction, (age, value, count), young, old in peaks(china):
        detail = f", mean of {count}" if count > 1 else ""
        label = f"China δ¹⁸O {value:.4f}‰ VPDB at {age:,} yr BP{detail}"
        output["china" + direction]["entries"].append([label, young / 1e6, old / 1e6, CHINA])
    missing = []
    for direction, (age, value, sigma2, core, depth), young, old in peaks(nevada):
        if sigma2 is None:
            missing.append((direction, age))
            continue
        label = f"DH2-{core} {depth} cm, δ¹⁸O {value:.2f}‰ VPDB at {age:,} yr BP (2σ ±{sigma2:,} yr)"
        key = "dh2" + direction
        output[key]["entries"].append([label, young / 1e6, old / 1e6, NEVADA])
        output[key + "Bounds"]["entries"].append([label, (age - sigma2) / 1e6, (age + sigma2) / 1e6, NEVADA])
    if missing != [("High", 234166)]:
        raise ValueError("Check which features lack an age uncertainty before including them")
    check_groups(output)
    return output


def check_groups(output):
    """Keep the bounds switch paired even on offline builds."""
    expected = groups()
    if output.keys() != expected.keys():
        raise ValueError("Missing or unexpected cave series")
    for key, group in output.items():
        cn = key.startswith("china")
        rows = group["entries"]
        if (group | {"entries": []}) != expected[key] or len(rows) != (26 if cn else 14):
            raise ValueError(f"Check {key} against the documented feature selection")
        if any(row[3] != (CHINA if cn else NEVADA) for row in rows):
            raise ValueError(f"Incorrect source for {key}")
    for direction in DIRECTIONS:
        key = "dh2" + direction
        for bracket, bounds in zip(output[key]["entries"], output[key + "Bounds"]["entries"], strict=True):
            age = (round(bounds[1] * 1e6) + round(bounds[2] * 1e6)) / 2
            error = round(bounds[2] * 1e6) - age
            if (bracket[0] != bounds[0] or not bracket[1] < age / 1e6 < bracket[2] or
                    not age.is_integer() or error <= 0 or
                    not bracket[0].endswith(f"at {int(age):,} yr BP (2σ ±{int(error):,} yr)")):
                raise ValueError(f"Sample and dating bounds do not correspond for {key}")


def source_bytes(url, path):
    if path:
        return path.read_bytes()
    with urlopen(url, timeout=45) as response:
        return response.read()


def extract(cn_bytes, nv_bytes):
    cn_rows = read_rows(CHINA, cn_bytes, "age_calkaBP d18OcarbVPDB")
    nv_rows = read_rows(NEVADA, nv_bytes, "Depth_cm d18O_permilVPDB d13C_permilVPDB Age_yrsBP Age_yrsBP_2s Core_ID Source")
    china, nevada = china_samples(cn_rows), nevada_samples(nv_rows)
    if (len(cn_rows), len(china), len(nv_rows), len(nevada)) != (8353, 6111, 3227, 2819):
        raise ValueError("Verify sample counts in both archives")
    for method in (mean, median):
        features = {(direction, row[0]) for direction, row, _, _ in peaks(china_samples(cn_rows, method))}
        if method == mean:
            original = features
        print("China", method.__name__, dict(Counter(d for d, _ in features)),
              "changed from mean", sorted(original ^ features))
    print("DH2", dict(Counter(v[3] for v in nevada)), "samples. Omitted one core P high at 234,166 yr BP.")
    return generate(china, nevada)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--china", type=Path, help="Local unmodified Cheng et al. composite")
    parser.add_argument("--nevada", type=Path, help="Local unmodified Wendt et al. core D/P record")
    args = parser.parse_args()
    result = extract(source_bytes(CHINA, args.china), source_bytes(NEVADA, args.nevada))
    (DATA / "cave-ages.json").write_text(formatted(result), encoding="utf-8", newline="\n")
