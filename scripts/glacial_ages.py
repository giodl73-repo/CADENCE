"""Project nine published North Atlantic onset ages through joint U1308 chronologies."""
import argparse
from bisect import bisect_right
from hashlib import sha256
import json
from math import isfinite, isnan
from pathlib import Path
from statistics import median
from urllib.request import urlopen

from orbital_ages import DATA, formatted

PAPER = "https://doi.org/10.1038/s41561-023-01235-x"
ARCHIVE = "https://zenodo.org/records/14796413/files/"
HASHES = {
    "NA-stack_age-samples.txt": "ea32afe9f371a29249641628cae7cf3a0b3343e2cae673e2fadb99e0ca89ef1e",
    "NA-stack_depth_composite.txt": "d29c9b5541aab18417099ec502e19c56fc54c19b91d37611d503b51c39ab657e",
    "NA-stack_age-d18O.txt": "0fae4bc72cc72076f2da4a58a09542a832ff2de3d6e223a280668af79e03a0cd",
    "NA-stack_untuned_age_model.txt": "993dbecb7886298d965e1ec383e292b28094c71317e6b0a3ca9c89878339e285",
}
DIGESTS = {ARCHIVE + name + "?download=1": value for name, value in HASHES.items()}
DRAW_COUNT = 1000


def termination_table():
    """Use the same Table 1 transcript as the Climate comparison and Orbital pole."""
    source = (DATA.parent / "termination-ages.js").read_text(encoding="utf-8")
    array = source.split("export const terminations = [", 1)[1].split("];", 1)[0]
    records = json.loads("[" + array.strip().rstrip(",") + "]")
    if [r[0] for r in records] != ["TI", "TII", "TIIIa*", "TIII", "TIV", "TV", "TVI*", "TVIIa*", "TVII"]:
        raise ValueError("Verify the Table 1 event names and order")
    if any(not 0 < low < point < high for _, point, low, high in records):
        raise ValueError("Verify the Table 1 onset ages and limits")
    return records


TABLE = termination_table()
AGES = tuple(r[1] for r in TABLE)
FULL = tuple(i for i, row in enumerate(TABLE) if not row[0].endswith("*"))
INCLUDE = {"terminationFull": FULL, "terminationAll": tuple(range(len(TABLE)))}


def interpolate(x, axis, values):
    upper = bisect_right(axis, x)
    if upper == len(axis) and x == axis[-1]:
        return values[-1]
    if upper == 0 or upper == len(axis):
        raise ValueError(f"{x} is outside the interpolation grid")
    lower = upper - 1
    fraction = (x - axis[lower]) / (axis[upper] - axis[lower])
    return values[lower] + fraction * (values[upper] - values[lower])


def read_table(name, directory):
    if directory is None:
        with urlopen(ARCHIVE + name + "?download=1", timeout=60) as response:
            data = response.read()
    else:
        data = (directory / name).read_bytes()
    if sha256(data).hexdigest() != HASHES[name]:
        raise ValueError(f"Source hash differs for {name}. Verify the deposited version.")
    return [[float(field) for field in row.split()] for row in data.decode("utf-8").splitlines()
            if row.strip() and not row.lstrip().startswith("%")]


def verify_isotopes(initial, untuned):
    """The v3 figure table maps the same samples to ages on a different grid."""
    ages = []
    changes = []
    for index, ((grid, value, error), (age, other_value, other_error)) in enumerate(zip(initial, untuned, strict=True)):
        if grid != index / 10 or (value, error) != (other_value, other_error):
            raise ValueError("The initial grid and the v3 figure table no longer align")
        if isnan(age):
            continue
        if not isfinite(age) or (ages and age <= ages[-1]):
            raise ValueError("Nonmonotonic untuned age table")
        ages.append(age)
        changes.append(abs(age - grid))
    if len(initial) != 6541 or len(ages) != 6428:
        raise ValueError("Check the limits of the v3 isotope tables")
    return max(changes)


def ordered(values):
    return all(map(isfinite, values)) and all(a < b for a, b in zip(values, values[1:]))


def project(depths, models, points):
    """Keep the same column across events. Interpolate before rounding to years."""
    if (len(models) != len(depths) or len(depths) < 2 or not ordered(depths)
            or not models[0] or any(len(row) != len(models[0]) for row in models)):
        raise ValueError("Expected increasing depths and a rectangular age matrix")
    center = [median(row) for row in models]
    if not ordered(center):
        raise ValueError("The median ages must increase with depth")
    locations = [interpolate(age, center, depths) for age in points]
    ages = [[] for _ in points]
    for column in zip(*models, strict=True):
        if not ordered(column):
            raise ValueError("A chronology has missing ages or a depth reversal")
        for i, depth in enumerate(locations):
            ages[i].append(round(interpolate(depth, depths, column) * 1000))
    return locations, ages


def event_metadata(index):
    name, point, low, high = TABLE[index]
    text = f"{name} onset at {point:.1f} ka BP, 95% limits {low:.1f}–{high:.1f} ka"
    return [text, round(low * 1000) / 1e6, round(high * 1000) / 1e6, PAPER]


def assemble(depths, samples):
    result = {}
    for key, indices in INCLUDE.items():
        result[key] = dict(
            label="Glacial termination onsets · " + ("six full" if indices == FULL else "all nine"),
            topic="Glaciation", kind="Published onset limits", origin="hobart2023",
            clock="Table 1 ages in ka divided by 1,000. CADENCE uses the 1950 CE BP convention",
            note="North Atlantic benthic δ¹⁸O decline. The reported 95% limits include onset and dating uncertainty. "
                 "A separate calculation varies only the chronology at fixed U1308 depths. " +
                 ("The nine-event series includes these six." if indices == FULL else
                  "Includes the six full and three starred events."),
            onsets=[dict(name=TABLE[i][0], yearsBP=round(AGES[i] * 1000), depthMcd=round(depths[i], 9),
                         drawsBP=samples[i]) for i in indices],
            entries=[event_metadata(i) for i in indices])
    return result


def check_groups(groups):
    if set(groups) != set(INCLUDE):
        raise ValueError("Missing or unexpected termination series")
    events = groups["terminationAll"]["onsets"]
    depths = [row["depthMcd"] for row in events]
    samples = [row["drawsBP"] for row in events]
    if len(depths) != len(TABLE) or not ordered(depths) or not 0 <= depths[0] < depths[-1] <= 41.5:
        raise ValueError("Unexpected termination depths")
    if any(len(row) != DRAW_COUNT or any(type(t) is not int or not 0 <= t <= 700000 for t in row)
           for row in samples) or any(not ordered(column) for column in zip(*samples, strict=True)):
        raise ValueError("Verify the order and units of each of the 1,000 chronologies")
    if assemble(depths, samples) != groups:
        raise ValueError("Termination series differ from Table 1 or each other")


def generate(directory=None):
    matrix = read_table("NA-stack_age-samples.txt", directory)
    depths = [depth for depth, in read_table("NA-stack_depth_composite.txt", directory)]
    if len(depths) != 337 or len(matrix[0]) != DRAW_COUNT:
        raise ValueError("Expected 337 depths and 1,000 model ages per depth")
    change = verify_isotopes(read_table("NA-stack_age-d18O.txt", directory),
                             read_table("NA-stack_untuned_age_model.txt", directory))
    print(f"Verified 6,541 isotope rows. Maximum grid change {change:.7f} kyr across 6,428 finite ages.")
    groups = assemble(*project(depths, matrix, AGES))
    check_groups(groups)
    return groups


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Read the four original Zenodo v3 files locally")
    groups = generate(parser.parse_args().directory)
    (DATA / "glacial-onsets.json").write_text(formatted(groups), encoding="utf-8", newline="\n")
    print("Generated six full and nine total onset ranges with 1,000 joint chronologies.")
