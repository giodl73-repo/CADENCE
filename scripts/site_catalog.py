"""Validate inputs and package reproducible dataset and calendar-series metadata."""
import csv
from datetime import date
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
import re
from urllib.parse import urlsplit

from calendar_checks import compare_dates
from cave_ages import DIGESTS as CAVE_DIGESTS, check_groups as check_cave_groups
from glacial_ages import DIGESTS as GLACIAL_DIGESTS, check_groups as check_glacial_groups
from lr04_untuned import DIGEST, SOURCE, check_alignment
from orbital_ages import orbital_ages
from selected_calendar import calendar_selections, source_groups

ROOT = Path(__file__).resolve().parents[1]
VENDOR = "vendor/astronomy-engine-2.1.19.js"
OVERLAP_INPUTS = [
    "sky-events.js", "eclipse-observations.js", "maya-calendar.js",
    "overlap.js", "overlap-events.js", "overlap-windows.js", "overlap-timeline.js", "overlap-credits.js",
    "calendar-series.js", "galilean-model.js", "eclipse-geometry-model.js", "mars-crossings-model.js", "sources-model.js",
    "observing-cadences-model.js", "saros-map-model.js", "ephemeris.js", "cadence.wasm", VENDOR,
]
ARCHIVES = {"default": "", "deep": "deep=1", "modeled": "modeled=1", "ocean": "ocean=m6"}
AGE_INPUTS = [
    "deep-time.js", "deep-time-data.js", "deep-time-bundle.js", "deep-time-chart.js",
    "deep-time-search.js", "deep-time-view.js", "deep-time-phase.js", "deep-time-offsets.js",
    "deep-time-directions.js", "glacial-chronology.js", "termination-ages.js", "sunlight.js",
    "deep-time-omissions.js", "deep-time-omission-view.js",
    "glacial-trials.js", "glacial-trials-worker.js", "glacial-trials-view.js",
    "overlap-windows.js", "galactic-events.js",
]
STATUSES = {"documented": "Source terms located", "method": "Calculated output", "review": "Review needed"}


def packaged_bytes(path):
    """Keep data and script bytes stable across Git's LF and CRLF checkout modes."""
    data = path.read_bytes()
    if path.suffix in {".js", ".json", ".tsv"}:
        return data.replace(b"\r\n", b"\n")
    return data


def input_bytes(output, name):
    content = (output / name).read_bytes()
    if name != "cadence.wasm" and content != packaged_bytes(ROOT / "web" / name):
        raise ValueError(f"Built input differs from web/{name}. Run scripts/build.py again.")
    return content


def require_text(row, fields):
    for key in fields:
        if not isinstance(row.get(key), str) or not row[key].strip():
            raise ValueError(f"Missing {key} in {row.get('file', row.get('credit', 'source'))}")


def require_ref(url):
    if not isinstance(url, str) or not url.startswith("https://") or not urlsplit(url).hostname:
        raise ValueError(f"Expected an HTTPS source link, got {url!r}")


def check_notices(notices):
    if date.fromisoformat(notices["reviewed"]).isoformat() != notices["reviewed"]:
        raise ValueError("Use YYYY-MM-DD for the review date")
    for key, origin in notices["origins"].items():
        require_text(origin, ("credit", "basis", "note", "status"))
        if origin["status"] not in STATUSES or not origin.get("refs"):
            raise ValueError(f"Missing review status or references for {key}")
        for label, ref in origin["refs"].items():
            if not label.strip():
                raise ValueError(f"Empty link label for {key}")
            require_ref(ref)


def date_key(label):
    """Match overlap-events.js parseDay, including astronomical year zero."""
    match = re.fullmatch(r"([0-9]{4}|[+-][0-9]{6})-([0-9]{2})-([0-9]{2})", label)
    if not match:
        raise ValueError(f"Invalid date {label!r}")
    year, month, day = map(int, match.groups())
    if len(match[1]) == 7 and 0 <= year <= 9999:
        raise ValueError(f"Noncanonical year in {label!r}")
    # Gregorian leap years repeat every 400 years. datetime itself only accepts 1..9999.
    date(2000 + year % 400, month, day)
    key = (year, month, day)
    if not (-271821, 4, 20) <= key <= (275760, 9, 13):
        raise ValueError(f"Date outside the browser range {label!r}")
    return key


def year_runs(spans):
    """Merge occupied years only. A gap between sparse returns stays searchable."""
    runs = []
    for first, last in sorted(spans):
        if runs and first <= runs[-1][1] + 1:
            runs[-1][1] = max(runs[-1][1], last)
        else:
            runs.append([first, last])
    return runs


def series_index(record, path):
    """Index the same exact dates and inclusive ranges accepted by Find overlaps."""
    groups = {}
    for group in record.get("groups", []):
        if group["origin"] not in record["origins"] or not group["events"]:
            raise ValueError(f"Invalid event group in {path.name}")
        for name in group["events"]:
            if name in groups:
                raise ValueError(f"Two groups for {name} in {path.name}")
            groups[name] = group

    by_name = {}
    with path.open(encoding="utf-8", newline="") as handle:
        rows = csv.reader(handle, delimiter="\t", quoting=csv.QUOTE_NONE)
        header = next(rows, [])
        if header not in (["event", "date", "source"], ["event", "start", "end", "source"]):
            raise ValueError(f"Unexpected event header in {path.name}")
        for number, row in enumerate(rows, 2):
            fields = [value.strip() for value in row]
            if len(fields) != len(header) or not all(fields):
                raise ValueError(f"Invalid event or source in {path.name}:{number}")
            name, first, last = fields[0], fields[1], fields[-2]
            try:
                start, end = date_key(first), date_key(last)
            except ValueError as error:
                raise ValueError(f"Invalid date in {path.name}:{number}: {error}") from error
            dates = by_name.setdefault(name, {})
            if start > end or (start, end) in dates:
                raise ValueError(f"Reversed or duplicate event in {path.name}:{number}")
            dates[start, end] = first, last
    if not by_name or groups.keys() - by_name.keys():
        raise ValueError(f"Missing event series in {path.name}: {groups.keys() - by_name.keys()}")
    series = []
    for name, dates in by_name.items():
        group = groups.get(name, {})
        if not group and len(record["origins"]) != 1:
            raise ValueError(f"Identify the source of {name} in {path.name}")
        entry = {key: group.get(key, record[key]) for key in ("topic", "kind", "clock")}
        require_text(entry, ("topic", "kind", "clock"))
        series.append(dict(
            entry, event=name, file=path.name, origin=group.get("origin", record["origins"][0]),
            first=dates[min(dates)][0], last=dates[max(dates, key=lambda pair: pair[1])][1],
            count=len(dates), ranges=sum(start != end for start, end in dates),
            years=year_runs((start[0], end[0]) for start, end in dates),
        ))
    if {row["origin"] for row in series} != set(record["origins"]):
        raise ValueError(f"Unused event source in {path.name}")
    return series


def age_index(record, path, origins):
    """Keep age brackets and their clocks distinct from proleptic calendar dates."""
    groups = json.loads(path.read_bytes())
    if path.name == "orbital-ages.json" and groups != orbital_ages(path.parent):
        raise ValueError("Stale orbital ages. Run scripts/refresh-orbital-ages.py.")
    if path.name == "lr04-untuned.json":
        check_alignment(groups, json.loads((path.parent / "orbital-ages.json").read_bytes()))
    if path.name == "cave-ages.json":
        check_cave_groups(groups)
    if path.name == "glacial-onsets.json":
        check_glacial_groups(groups)
    result = []
    for key, group in groups.items():
        require_text(group, ("label", "origin", "kind", "topic", "clock", "note"))
        origin, entries = group["origin"], group["entries"]
        if origin not in record["origins"] or not entries or not re.fullmatch("[A-Za-z][A-Za-z0-9]*", key):
            raise ValueError(f"Invalid age series {key} in {path.name}")
        spans = []
        for name, first, last, ref in entries:
            if not isinstance(name, str) or not name.strip() or ref not in origins[origin]["refs"].values():
                raise ValueError(f"Missing source credit for {key} in {path.name}")
            if not all(type(t) in (int, float) and isfinite(t) and 0 <= t <= 550 and
                       round(t * 1e6) / 1e6 == t for t in (first, last)) or first > last:
                raise ValueError(f"Invalid Ma interval for {key} in {path.name}")
            spans.append([first, last])
        if len({tuple(span) for span in spans}) != len(entries):
            raise ValueError(f"Duplicate interval in {key}")
        result.append({k: v for k, v in group.items() if k not in ("entries", "onsets")} |
                      dict(id=key, file=path.name, count=len(entries), spans=spans))
    if {row["origin"] for row in result} != set(record["origins"]):
        raise ValueError(f"Unused age source in {path.name}")
    return result


def prepare_catalog(output):
    records = json.loads((ROOT / "scripts/datasets.json").read_text(encoding="utf-8"))
    notices = json.loads((ROOT / "scripts/source-notices.json").read_text(encoding="utf-8"))
    check_notices(notices)
    origins = notices["origins"]
    source_paths = {path.name for path in (ROOT / "web/data").iterdir() if path.is_file()}
    if {record["file"] for record in records} != source_paths or len(records) != len(source_paths):
        raise ValueError("Every web/data input needs exactly one catalog record")
    extra = {path.name for path in (output / "data").iterdir() if path.is_file()} - source_paths - {"catalog.json"}
    if extra:
        raise ValueError(f"Uncataloged files in built data directory: {sorted(extra)}")
    used, series, ages = set(), [], []
    for record in records:
        require_text(record, ("file", "title", "topic", "kind", "coverage", "clock", "source", "explorer", "reuse"))
        path = output / "data" / record["file"]
        if not re.fullmatch(r"[a-z0-9-]+\.(json|tsv)", path.name):
            raise ValueError(f"Invalid data filename {path.name}")
        if not record["source"].startswith("../guides/") or not re.fullmatch(
                r"[a-z0-9-]+\.html(?:[?#].*)?", record["explorer"]):
            raise ValueError(f"Invalid guide or explorer for {path.name}")
        if len(set(record) & {"refresh", "download", "curated"}) != 1:
            raise ValueError(f"Specify one refresh script, direct download or curation note for {path.name}")
        if "refresh" in record:
            script = ROOT / record["refresh"]
            if script.parent != ROOT / "scripts" or not script.is_file():
                raise ValueError(f"Invalid refresh script for {path.name}")
        elif "curated" in record:
            require_text(record, ("curated",))
        else:
            require_ref(record["download"])
        keys = record.get("origins")
        if not isinstance(keys, list) or not keys or len(set(keys)) != len(keys) or set(keys) - origins.keys():
            raise ValueError(f"Invalid source list for {path.name}")
        used.update(keys)
        statuses = {origins[key]["status"] for key in keys}
        record["status"] = next(k for k in ("review", "documented", "method") if k in statuses)
        content = input_bytes(output, "data/" + path.name)
        record["sha256"] = sha256(content).hexdigest()
        record["bytes"] = len(content)
        if record.get("ages"):
            if record["explorer"].partition("?")[0] != "deep-time.html" or "archive" in record or "groups" in record:
                raise ValueError(f"Age series need their own explorer and clock in {path.name}")
            ages.extend(age_index(record, path, origins))
            if path.name == "cave-ages.json":
                record["derivedFrom"] = CAVE_DIGESTS
            if path.name == "glacial-onsets.json":
                record["derivedFrom"] = {**GLACIAL_DIGESTS,
                    "termination-ages.js": sha256(input_bytes(output, "termination-ages.js")).hexdigest()}
            if path.name == "orbital-ages.json":
                record["derivedFrom"] = {
                    "climate-records.json": sha256(input_bytes(output, "data/climate-records.json")).hexdigest(),
                    **{source: sha256((ROOT / source).read_bytes().replace(b"\r\n", b"\n")).hexdigest()
                       for source in ("examples/sunlight.rs", "src/lib.rs", "scripts/orbital_ages.py")},
                }
            if path.name == "lr04-untuned.json":
                record["derivedFrom"] = {
                    **{file: sha256(input_bytes(output, "data/" + file)).hexdigest()
                       for file in ("climate-records.json", "orbital-ages.json")}, SOURCE: DIGEST,
                }
        elif "archive" in record:
            mode = record["archive"]
            if mode not in ARCHIVES or record["explorer"] != ("overlap.html?" + ARCHIVES[mode]).rstrip("?"):
                raise ValueError(f"Unknown archive or wrong loading link in {path.name}")
            record.setdefault("groups", []).extend(source_groups(path.name))
            series.extend(series_index(record, path))
            record.pop("groups", None)
        elif "groups" in record or record["explorer"].startswith("overlap.html"):
            raise ValueError(f"Missing archive type for {path.name}")
        # Both links are relative to data/catalog.json or sources/index.html.
        record["explorer"] = "../" + record["explorer"]
    if used != origins.keys():
        raise ValueError(f"Unreferenced notices: {origins.keys() - used}")
    if len({item["event"] for item in series}) != len(series):
        raise ValueError("Event names must distinguish the different archives")
    if len({row["id"] for row in ages} | {"plane", "inner", "outer"}) != len(ages) + 3:
        raise ValueError("Age identifiers must be unique across files and Galactic models")
    vendor = (output / VENDOR).read_text(encoding="utf-8")
    if not all(marker in vendor[:2000] for marker in (
            "MIT License", "Copyright (c) 2019-2023 Don Cross",
            "The above copyright notice and this permission notice", "THE SOFTWARE IS PROVIDED")):
        raise ValueError("Missing Astronomy Engine vendor notice")
    inputs = {name: sha256(input_bytes(output, name)).hexdigest() for name in OVERLAP_INPUTS}
    series.sort(key=lambda item: item["event"])
    manifest = dict(schema=2, datasets=records, series=series,
                    ageSeries=ages, deepTimeInputs={name: sha256(input_bytes(output, name)).hexdigest()
                                                   for name in AGE_INPUTS},
                    calendarSelections=calendar_selections(output, origins),
                    calendarChecks=compare_dates(output / "data", series), overlapInputs=inputs, **notices)
    manifest["snapshot"] = sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()
    return manifest


def write_catalog(output):
    manifest = prepare_catalog(output)
    (output / "data/catalog.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n"
    )
    return manifest
