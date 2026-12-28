"""Refresh the Sun-center JPL Horizons position series."""
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
import csv
import json

parameters = {
    "format": "json", "COMMAND": "10", "CENTER": "500@0", "EPHEM_TYPE": "VECTORS",
    "START_TIME": "1750-01-01", "STOP_TIME": "2030-01-01", "STEP_SIZE": "1 mo",
    "VEC_TABLE": "1", "REF_PLANE": "ECLIPTIC", "OUT_UNITS": "KM-S", "CSV_FORMAT": "YES",
}
url = "https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode({
    key: value if key == "format" else "'" + value + "'" for key, value in parameters.items()
})
with urlopen(url, timeout=45) as response:
    result = json.load(response)
text = result["result"]
if "Solar System Barycenter" not in text or "$$SOE" not in text:
    raise ValueError(text[:2000])
body = text.split("$$SOE")[1].split("$$EOE")[0].strip()
rows = []
for row in csv.reader(body.splitlines()):
    jd, label, x, y, z, *_ = row
    rows.append([label.strip().split()[1], float(jd), float(x), float(y), float(z)])
if len(rows) != 3361:
    raise ValueError(f"Expected 3,361 monthly samples, got {len(rows)}")
path = Path(__file__).resolve().parents[1] / "web/data/solar-barycenter.json"
path.write_text(json.dumps({"source": url, "frame": "J2000 ecliptic, Solar System barycenter",
                            "time": "TDB", "units": "km", "rows": rows}, separators=(",", ":")) + "\n",
                encoding="utf-8")
print(f"Wrote {len(rows)} Horizons samples.")
