"""Export small illustrative samples from a verified copy of the authors' notebook.

Supply galaxies.ipynb from https://github.com/TillSawala/MW-M31. Only the
imports, setup and orbit functions from the verified notebook are executed.
"""
from hashlib import sha256
import json
from pathlib import Path
import sys

NOTEBOOK_SHA256 = "991589e9391b9469349ca2010f81da2e872213881c36a4846aa72fecb2263d20"
NOTEBOOK_URL = "https://github.com/TillSawala/MW-M31"
CENTERS = {
    "M31": ("00h42m44.33s", "+41d16m07.5s"),
    "M33": ("01h33m50.8966s", "+30d39m36.6304s"),
    "LMC": ("05h23m34.6s", "-69d45m22s"),
}

notebook = Path(sys.argv[1]).read_bytes()
if sha256(notebook).hexdigest() != NOTEBOOK_SHA256:
    raise ValueError("The notebook differs from the verified source version.")
cells = json.loads(notebook)["cells"]
scope = {"softening": 20, "merger_threshold": 20, "save_observables": False}
for index in (4, 6, 8, 10, 12, 13, 15, 16, 17, 18, 19, 20, 22):
    source = "".join(cells[index]["source"])
    if index == 13:
        scope["fixed_centers"] = {name: scope["SkyCoord"](*position) for name, position in CENTERS.items()}
        source = source.replace("SkyCoord.from_name(Galaxy)", "fixed_centers[Galaxy]")
    exec(compile(source, f"galaxies.ipynb cell {index}", "exec"), scope)
np = scope["np"]
scenarios = {}
for galaxies in (["MW", "M31"], ["MW", "M31", "M33", "LMC"]):
    parameters = scope["DefineParameters"]("fiducial", galaxies)
    initial = scope["CreateICs"](galaxies, parameters, 2, 8, "")
    orbits, _, existence = scope["IntegrateOrbits"](initial, "proportional")
    separation = np.linalg.norm(orbits[:, 0] - orbits[:, 1], axis=1)
    series = []
    for distances, present in zip(separation, (existence[:, 0] > 0) & (existence[:, 1] > 0)):
        cutoffs = np.flatnonzero(~present)
        end = int(cutoffs[0]) if len(cutoffs) else len(present)
        indices = sorted(set(range(0, end, 50)) | {end - 1})
        series.append([[round(float(scope["t_all"][i]), 3), round(float(distances[i]), 2)] for i in indices])
    scenarios[" + ".join(galaxies)] = series

data = {"source": NOTEBOOK_URL, "source_sha256": NOTEBOOK_SHA256, "icrs_centers": CENTERS, "columns": ["gyr", "kpc"],
        "scenarios": scenarios}
path = Path(__file__).resolve().parents[1] / "web/data/local-group.json"
path.write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
