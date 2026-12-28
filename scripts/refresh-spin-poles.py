"""Extract the eight planetary pole models from the NAIF IAU text kernel."""
import json
from pathlib import Path
import re
from urllib.request import urlopen

SOURCE = "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc"
PLANETS = ("Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune")

with urlopen(SOURCE, timeout=30) as response:
    text = response.read().decode("ascii")

constants = {}
for block in re.findall(r"\\begindata\s+(.*?)(?=\\begintext|\Z)", text, re.S):
    for key, raw in re.findall(r"(?m)^[ \t]*(BODY\d+_\w+)\s*=\s*(\([^)]*\)|[-+]?\d+)", block):
        constants[key] = [float(value.replace("D", "E")) for value in raw.strip("()").split()]

models = {}
for system, planet in enumerate(PLANETS, 1):
    body = f"BODY{system}99"
    system_key = f"BODY{system}"
    ra = constants[f"{body}_POLE_RA"]
    dec = constants[f"{body}_POLE_DEC"]
    sin_ra = constants.get(f"{body}_NUT_PREC_RA", [])
    cos_dec = constants.get(f"{body}_NUT_PREC_DEC", [])
    phase_width = int(constants.get(f"{system_key}_MAX_PHASE_DEGREE", [1])[0]) + 1
    phases = constants.get(f"{system_key}_NUT_PREC_ANGLES", [])
    count = max(len(sin_ra), len(cos_dec))
    if len(ra) != 3 or len(dec) != 3 or len(phases) < count * phase_width:
        raise ValueError(f"Inconsistent pole model for {planet}")
    periodic = []
    for index in range(count):
        dra = sin_ra[index] if index < len(sin_ra) else 0
        ddec = cos_dec[index] if index < len(cos_dec) else 0
        if dra or ddec:
            phase = phases[index * phase_width:(index + 1) * phase_width]
            periodic.append({"phase": phase, "sinRa": dra, "cosDec": ddec})
    models[planet] = {"ra": ra, "dec": dec, "periodic": periodic}

output = Path(__file__).resolve().parents[1] / "web/data/spin-poles.json"
output.write_text(json.dumps({"source": SOURCE, "frame": "J2000 equatorial",
    "time": "Julian centuries past J2000 in TDB", "models": models}, indent=2) + "\n", encoding="utf-8")
