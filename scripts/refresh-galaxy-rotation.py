"""Extract three observed rotation curves from the SPARC mass-model archive."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

source = "https://astroweb.cwru.edu/SPARC/Rotmod_LTG.zip"
with urlopen(source, timeout=45) as response:
    archive = ZipFile(BytesIO(response.read()))

curves = {}
for galaxy in ("NGC2403", "NGC3198", "DDO154"):
    rows = archive.read(f"{galaxy}_rotmod.dat").decode("ascii").splitlines()
    curves[galaxy] = [
        [float(value) for value in row.split()[:3]]
        for row in rows if row.strip() and not row.lstrip().startswith("#")
    ]
    if not curves[galaxy] or any(min(row) < 0 or len(row) != 3 for row in curves[galaxy]):
        raise ValueError(f"Invalid rotation curve for {galaxy}")

path = Path(__file__).resolve().parents[1] / "web/data/galaxy-rotation.json"
path.write_text(json.dumps({"source": source, "columns": ["radius_kpc", "observed_km_s",
    "uncertainty_km_s"], "curves": curves}, indent=2) + "\n", encoding="utf-8")
