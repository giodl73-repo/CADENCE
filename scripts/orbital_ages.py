"""Bracket sampled orbital features and isotope extrema in Ma before 1950."""
from bisect import bisect_left, bisect_right
import json
from math import isfinite, pi, remainder, sin
from pathlib import Path
from subprocess import PIPE, run

DATA = Path(__file__).resolve().parents[1] / "web/data"
LA = "https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html"
LR = "https://doi.pangaea.de/10.1594/PANGAEA.701576"
CLOCK = "Ma before 1950 CE. Subtract 50 years from La2004 ages before J2000."
SEASONS = ("September equinox", "December solstice", "March equinox", "June solstice")
SUNLIGHT = {
    "juneFlux": ("June solstice at 65° N", " W/m²", "Daily mean incoming sunlight at the June solstice."),
    "summerTotal": ("March to September at 65° N", " MJ/m²", "All incoming energy from equinox to equinox."),
    "summerExcess": ("Excess energy at 65° N", " MJ/m²",
                     "From March to September, only the portion above 275 W/m² of daily mean sunlight."),
    "brightEnergy": ("Energy on bright days at 65° N", " MJ/m²",
                     "Full energy over all parts of the year with daily mean sunlight above 275 W/m²."),
    "brightDays": ("Bright days at 65° N", " days",
                   "Duration per year with daily mean sunlight above 275 W/m², including fractional days."),
    "caloricSummer": ("Brightest half-year at 65° N", " GJ/m²",
                      "Energy over the brightest continuous half of a tropical year. "
                      "Daily flux is equal at the endpoints."),
}


def sunlight_series(orbit):
    """Run the same Rust model as Climate comparison, with no online inputs."""
    data = "".join(" ".join(map(str, row[1:])) + "\n" for row in orbit)
    result = run(["cargo", "run", "--quiet", "--locked", "--release", "--example", "sunlight"],
                 input=data, text=True, stdout=PIPE, cwd=DATA.parents[1], check=True)
    rows = [list(map(float, line.split())) for line in result.stdout.splitlines()]
    if len(rows) != len(orbit) or any(len(row) != len(SUNLIGHT) or not all(map(isfinite, row)) for row in rows):
        raise ValueError("Incomplete 65° N sunlight calculation")
    return dict(zip(SUNLIGHT, zip(*rows, strict=True), strict=True))


def extrema(ages, values, radius=0):
    """Return isolated highs/lows, including plateaus, with one neighbor either side.

    A nonzero radius requires a full neighborhood and a unique peak or trough
    within it. A tie at another peak does not count as a flat top.
    """
    i = 1
    while i + 1 < len(ages):
        j = i
        while j + 1 < len(ages) and values[j + 1] == values[i]:
            j += 1
        if j + 1 == len(ages):
            break
        lo, hi = ages[i] - radius, ages[j] + radius
        if ages[0] <= lo and hi <= ages[-1]:
            a = min(i - 1, bisect_left(ages, lo))
            b = max(j + 2, bisect_right(ages, hi))
            other = values[a:i] + values[j + 1:b]
            if values[i] > max(other):
                yield i, j, "High"
            if values[i] < min(other):
                yield i, j, "Low"
        i = j + 1


def crossings(angles):
    """Detect crossings of the four axes by the shortest arc.

    Count an exact sample at the younger endpoint once. Omit a step of
    90 degrees or more, where the orientation can be unstable at small e.
    """
    for i, (first, second) in enumerate(zip(angles, angles[1:])):
        arc = remainder(second - first, 2 * pi)
        if not 0 < abs(arc) < pi / 2:
            continue
        for axis, season in enumerate(SEASONS):
            offset = remainder(axis * pi / 2 - first, 2 * pi)
            if 0 <= offset / arc < 1:
                yield i, season


def generate(data):
    orbit, isotope = data["la2004"], data["lr04"]
    if len(orbit) != 2002 or any(row[0] != -i for i, row in enumerate(orbit)):
        raise ValueError("Expected the La2004 past solution at one-kyr intervals through 2,001 ka")
    if isotope[0][0] != 0 or isotope[-1][0] != 2000 or any(a[0] >= b[0] for a, b in zip(isotope, isotope[1:])):
        raise ValueError("Check the LR04 age scale")
    if any(not all(map(isfinite, row)) for table in (orbit, isotope) for row in table):
        raise ValueError("Missing value in orbital or isotope input")
    ages = [(i * 1000 - 50) / 1_000_000 for i in range(len(orbit))]
    results = {}
    for season in SEASONS:
        key = "peri" + season.split()[0]
        results[key] = dict(label="Perihelion near " + season, origin="la04", topic="Precession",
                            kind="Season crossing", clock=CLOCK, entries=[],
                            note="Perihelion crosses this seasonal longitude between adjacent one-kyr samples. "
                                 "Steps of 90° or more are omitted.")
    for i, season in crossings([row[3] for row in orbit]):
        if ages[i] < 0 or ages[i + 1] > 2:
            continue
        key = "peri" + season.split()[0]
        results[key]["entries"].append([f"{season} crossing, La2004 samples {i}–{i + 1} kyr before J2000",
                                        ages[i], ages[i + 1], LA])

    fields = [
        ("tilt", "Obliquity", [row[2] * 180 / pi for row in orbit], "°"),
        ("ecc", "Eccentricity", [row[1] for row in orbit], ""),
        ("precession", "Climatic precession (e sin ϖ)", [row[1] * sin(row[3]) for row in orbit], ""),
        ("lr04", "LR04 benthic δ¹⁸O", [row[1] for row in isotope], "‰"),
    ]
    for key, values in sunlight_series(orbit).items():
        label, units, _ = SUNLIGHT[key]
        fields.append((key, label, values, units))
    for key, label, values, units in fields:
        proxy = key == "lr04"
        scale = [row[0] for row in isotope] if proxy else list(range(len(orbit)))
        bounds = [age / 1000 for age in scale] if proxy else ages
        for direction in ("High", "Low"):
            note = ("Unique local extreme within 10 kyr either side. The orbitally tuned stack reflects both "
                    "ice volume and deep-water temperature." if proxy else
                    "Local extreme in the sampled orbital solution. The two neighboring samples bracket the feature.")
            if key == "precession":
                note += " Earth’s heliocentric perihelion longitude sets the sign."
            if key in SUNLIGHT:
                note = SUNLIGHT[key][2] + (" Calculated at the top of the atmosphere from La2004. "
                                          "The neighboring 1 kyr samples bracket each extreme.")
            results[key + direction] = dict(
                label=label + " · local " + direction.lower(), origin="lr04" if proxy else "la04",
                topic="Glaciation" if proxy else "Sunlight" if key in SUNLIGHT else "Orbital cycles",
                kind="Isotope peak or trough" if proxy else "Sunlight extreme" if key in SUNLIGHT else "Orbital extreme",
                clock="LR04 ka BP divided by 1,000, before 1950 CE" if proxy else CLOCK, note=note, entries=[])
        for i, j, direction in extrema(scale, values, 10 if proxy else 0):
            if bounds[i - 1] < 0 or bounds[j + 1] > 2:
                continue
            age = f"{scale[i]:g}" if i == j else f"{scale[i]:g}–{scale[j]:g}"
            epoch = "ka BP" if proxy else "kyr before J2000"
            name = f"{label} {values[i]:.6g}{units} at {age} {epoch}"
            results[key + direction]["entries"].append([name, bounds[i - 1], bounds[j + 1], LR if proxy else LA])
    return results


def orbital_ages(path=DATA):
    return generate(json.loads((path / "climate-records.json").read_bytes()))


def formatted(records):
    """One line per age bracket keeps source changes easy to inspect."""
    sections = []
    for key, group in records.items():
        items = [f"    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}"
                 for k, v in group.items() if k != "entries"]
        items.append('    "entries": [\n' + ",\n".join(
            "      " + json.dumps(entry, ensure_ascii=False) for entry in group["entries"]) + "\n    ]")
        sections.append(f"  {json.dumps(key)}: {{\n" + ",\n".join(items) + "\n  }")
    return "{\n" + ",\n".join(sections) + "\n}\n"
