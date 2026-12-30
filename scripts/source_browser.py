"""Static, searchable catalogue. Both indexes and source links work without JS."""
from collections import Counter
from html import escape
import json
from pathlib import Path
from urllib.parse import urlencode

from age_browser import write_age_browser
from site_catalog import STATUSES


def tags(values):
    return " ".join(f'data-{key}="{escape(value)}"' for key, value in values.items())


def badge(key):
    return f'<span class="badge {key}">{STATUSES[key]}</span>'


def evidence(file, key, origin):
    refs = "".join(f'<a href="{escape(ref)}">{escape(label)}</a>' for label, ref in origin["refs"].items())
    return (
        f'<div class="origin" id="credit-{file}-{escape(key)}"><strong>{escape(origin["credit"])}</strong>'
        f'<div>{badge(origin["status"])} {escape(origin["basis"])}</div>'
        f'<p>{escape(origin["note"])}</p><div class="source-links">{refs}</div></div>'
    )


def file_card(row, origins, series, ages):
    file = row["file"]
    providers = [origins[key] for key in row["origins"]]
    summary = " · ".join(dict.fromkeys(origin["basis"] for origin in providers))
    notes = "".join(evidence(file, key, origins[key]) for key in row["origins"])
    if "curated" in row:
        factory = escape(row["curated"])
    elif "refresh" in row:
        factory = f'<code>{escape(row["refresh"])}</code>'
    else:
        factory = f'<a href="{escape(row["download"])}">Publisher’s table</a>'
    browse = ""
    if series:
        link = urlencode(dict(view="events", q=file))
        browse = f'<a href="?{escape(link)}#events">Browse {len(series)} event series</a>'
    if ages:
        browse = f'<a href="ages.html?q={file}">Browse {len(ages)} age series</a>'
    size = f'{row["bytes"] / 1024:.1f} KiB' if row["bytes"] < 1048576 else f'{row["bytes"] / 1048576:.1f} MiB'
    attributes = tags({key: row[key] for key in ("topic", "kind", "status")} | {
        "file": file, "archive": row.get("archive", ""),
        "nc": "yes" if any(origin["basis"].startswith("CC BY-NC") for origin in providers) else "no",
        "keywords": " ".join([item["event"] for item in series] + [item["label"] for item in ages]),
    })
    return f"""<article id="file-{file}" {attributes}>
<div class="meta">{escape(row["topic"])} · {escape(row["kind"])}</div>
<h3>{escape(row["title"])}</h3>
<p>{escape(row["coverage"])}</p>
<p class="muted">{escape(row["clock"])}</p>
<p class="basis">{badge(row["status"])} {escape(summary)}</p>
<div class="source-links">
<a href="{escape(row["explorer"])}">Open tool</a>
<a href="{escape(row["source"])}">Read guide</a>
<a href="../data/{file}" download>Download {file.split(".")[-1].upper()} ({size})</a>
{browse}</div>
<details><summary>Credits, methods and file hash</summary>
<p>{escape(row["reuse"])}</p>{notes}
<div class="origin"><div>File · <code>{file}</code></div>
<div>Rebuild · {factory}</div><div>SHA-256 · <code>{row["sha256"]}</code></div></div>
</details></article>"""


def calendar_date(iso):
    year = int(iso[:-6])
    return iso if year > 0 else f"{1 - year} BCE · {iso[-5:]}"


def event_row(item, record, origin):
    file = item["file"]
    name = escape(item["event"])
    first, last = item["first"], item["last"]
    span = calendar_date(first)
    if first != last:
        span += " to " + calendar_date(last)
    count, ranges = item["count"], item["ranges"]
    clock = ""
    if item["kind"] == "Historical report" or item["origin"] == "naoj":
        clock = '<a href="?view=events#source-clocks">Check original dates</a>'
    if not ranges:
        label = "1 dated row" if count == 1 else f"{count:,} dated rows"
    elif ranges == count:
        label = f"{count:,} date ranges"
    else:
        label = f"{count:,} rows including {ranges:,} ranges"
    attributes = tags({
        "file": file, "topic": item["topic"], "kind": item["kind"], "status": origin["status"],
        "years": json.dumps(item["years"], separators=(",", ":")),
        "first": first, "last": last, "ranges": str(ranges),
        "load": record["explorer"].partition("?")[2],
        "keywords": f'{record["title"]} {origin["credit"]} {origin["basis"]} {first} {last}',
    })
    return f"""<article {attributes}>
<label><input type="checkbox" value="{name}" disabled aria-label="{name}">
<span><strong>{name}</strong><span class="meta">{escape(item["kind"])} · {label}</span></span></label>
<div class="span">{span}</div>
<div class="muted">{escape(item["clock"])}</div>
<div class="source-links"><a href="?q={file}#credit-{file}-{escape(item["origin"])}">{file}</a>
<a href="{escape(record["source"])}">Guide</a>{clock}</div>
<div class="muted event-credit">{escape(origin["credit"])} · {escape(origin["basis"])}</div>
</article>"""


def date_checks(checks):
    rows, examples = [], []
    labels = {"eclipses": "NASA", "usno": "USNO", "naoj": "NAOJ"}
    for check in checks:
        name = check["reference"]
        missing = len(check["referenceOnly"]) + len(check["otherOnly"])
        span = str(check["from"])
        if check["from"] != check["through"]:
            span += f'–{check["through"]}'
        reference = labels[check["origin"]]
        rows.append(f'<tr><th scope="row">{escape(name)}<small>{reference} · {span}</small></th>'
                    f'<td>{check["matches"]:,}</td><td>{len(check["shifts"])}</td><td>{missing}</td></tr>')
        for first, other in check["shifts"]:
            query = urlencode(dict(view="events", event=[name, *check["alternatives"]],
                                   after=min(first, other), before=max(first, other), days=0), doseq=True)
            examples.append(f'<li><a href="?{escape(query)}#comparison">{escape(name)} · {first} vs {other}</a></li>')
    return f"""
<details class="legend" id="calendar-checks">
<summary>Do the archives agree on the day? · {len(examples)} one-day differences</summary>
<p>Compare the USNO and NAOJ calendars with Astronomy Engine. The NASA rows compare two extracts of the same
eclipse catalogs. Each check covers only the years shown.</p>
<table><thead><tr><th scope="col">Series</th><th scope="col">Same day</th>
<th scope="col">1 day apart</th><th scope="col">Unpaired</th></tr></thead>
<tbody>{"".join(rows)}</tbody></table>
<p>Open a pair. Try zero days, then one day. The USNO date comes first in each link.</p>
<ul>{"".join(examples)}</ul>
<a href="../guides/source-review.html#near-midnight">See the times and matching method</a>
</details>"""


def source_clocks(selections):
    reports, planets = selections["reports"], selections["planets"]
    matched = sum(row["matched"] for row in reports)

    def clock_row(row, historical):
        name, day = row["event"], row["date"]
        if historical:
            original = f'{row["julian"]}, {row["year"]}'
            normalized = day
            query = dict(report=row["id"])
        else:
            original = row["jcst"].replace("T", " ")
            normalized = row["utc"].replace("T", " ")
            query = dict(modeled=1, event=[name, name + " (ephemeris)"])
        link = urlencode(dict(query, after=day, before=day, days=0), doseq=True)
        return (f'<tr><th scope="row"><a href="{escape(row["source"])}">{escape(name)}</a></th>'
                f'<td>{escape(original)}</td><td><a href="../overlap.html?{escape(link)}#event-result-title" '
                f'aria-label="Compare {escape(name)} on {day}">{escape(normalized)}</a></td></tr>')

    return f"""
<details class="legend" id="source-clocks">
<summary>Original dates · {len(reports)} eclipse reports and {len(planets)} planetary events</summary>
<p>Open an event name to read the source. Select a converted date to compare that day in Find overlaps.</p>
<h3>Historical eclipses</h3>
<p>{matched} of {len(reports)} converted dates have a solar eclipse in the NASA catalog. Agreement on a day
cannot establish local visibility or settle a disputed historical identification.
<a href="../observations.html">Read the reports</a>. In the Gregorian column −000135 means 136 BCE.</p>
<table><thead><tr><th scope="col">Report</th><th scope="col">Julian date</th>
<th scope="col">Gregorian day</th></tr></thead>
<tbody>{"".join(clock_row(row, True) for row in reports)}</tbody></table>
<h3>Planetary events in 2026</h3>
<p>Subtract nine hours from Japan Central Standard Time to get UTC. Uranus changes date.
The link compares the UTC calendar day with Astronomy Engine. Times come from © NAOJ.</p>
<table><thead><tr><th scope="col">Event</th><th scope="col">Japan (UTC+9)</th>
<th scope="col">UTC</th></tr></thead>
<tbody>{"".join(clock_row(row, False) for row in planets)}</tbody></table>
</details>"""


def write_sources(output, manifest):
    origins = manifest["origins"]
    files = {r["file"]: r for r in manifest["datasets"]}
    series = manifest["series"]
    counts = Counter(record["status"] for record in files.values())
    ages = manifest["ageSeries"]
    cards = [file_card(row, origins, [s for s in series if s["file"] == row["file"]],
                       [s for s in ages if s["file"] == row["file"]])
             for row in sorted(files.values(), key=lambda row: row["title"].casefold())]
    events = [event_row(item, files[item["file"]], origins[item["origin"]]) for item in series]
    counterparts = {check["reference"]: check["alternatives"] for check in manifest["calendarChecks"]}
    for report in manifest["calendarSelections"]["reports"]:
        counterparts[report["event"]] = ["Solar eclipse (five-millennium model)"]
    replacements = {
        "checks": date_checks(manifest["calendarChecks"]),
        "clocks": source_clocks(manifest["calendarSelections"]),
        "counterparts": escape(json.dumps(counterparts)),
        "files": "\n".join(cards), "events": "\n".join(events),
        "datasets": len(files), "series": len(series), "archives": len({item["file"] for item in series}),
        "ages": len(ages),
        "records": f'{sum(item["count"] for item in series):,}',
        "snapshot": manifest["snapshot"], "short": manifest["snapshot"][:12], "date": manifest["reviewed"],
        **counts,
    }
    html = Path(__file__).with_name("source-browser.html").read_text(encoding="utf-8")
    for key, value in replacements.items():
        html = html.replace("@" + key + "@", str(value))
    target = output / "sources"
    target.mkdir(exist_ok=True)
    (target / "index.html").write_text(html, encoding="utf-8", newline="\n")
    write_age_browser(output, manifest)
    print(f'Indexed {len(cards)} files and {len(events)} calendar series in sources/index.html')
