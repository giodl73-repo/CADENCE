from hashlib import sha256
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]


def write_catalog(output):
    records = json.loads((ROOT / "scripts/datasets.json").read_text(encoding="utf-8"))
    source_paths = {path.name for path in (ROOT / "web/data").iterdir() if path.is_file()}
    if {record["file"] for record in records} != source_paths or len(records) != len(source_paths):
        raise ValueError("Every web/data input needs exactly one catalog record")
    for record in records:
        record["sha256"] = sha256((output / "data" / record["file"]).read_bytes()).hexdigest()
    overlap_inputs = {}
    for name in ["sky-events.js", "eclipse-observations.js", "maya-calendar.js",
                 "overlap.js", "overlap-events.js", "overlap-windows.js", "ephemeris.js", "cadence.wasm",
                 "vendor/astronomy-engine-2.1.19.js"]:
        overlap_inputs[name] = sha256((output / name).read_bytes()).hexdigest()
    manifest = {"schema": 1, "datasets": records, "overlapInputs": overlap_inputs}
    snapshot = sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()
    (output / "data/catalog.json").write_text(
        json.dumps(dict(manifest, snapshot=snapshot), indent=2) + "\n", encoding="utf-8"
    )
