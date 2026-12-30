"""Publish the original third screening log alongside the current answers."""
from collections import Counter, defaultdict
from html import escape
from math import comb
from pathlib import Path
import shutil
from urllib.parse import quote_plus

from question_routes import ROOT, STUDY, THIRD, rows


SCREENING = "public-cadence-screening-201-300.csv"
RESULTS = "public-cadence-results-201-300.csv"
INDEX = STUDY / "100-public-requests-201-300.md"
ROUTES = {
    "Guide": "Prepare a worked explanation or calculation.",
    "Tool": "Add an input, data view, search or export.",
    "Research": "Establish the evidence, model or historical source first.",
    "Use now": "Try a bounded version with the existing guide or explorer.",
}
TRACKS = ("Familiar", "Related")
CANDIDATES = {"Selected", "Lead"}
BLOCK = 20


def candidate_count(group):
    return sum(row["decision"] in CANDIDATES for row in group)


def paired_queries(hits):
    """Truncate each pair only for the equal-rank comparison."""
    paired = defaultdict(lambda: {track: [] for track in TRACKS})
    for hit in hits:
        paired[int(hit["pair"])][hit["track"]].append(hit)
    for pair in sorted(paired):
        familiar, related = (paired[pair][track] for track in TRACKS)
        n = min(len(familiar), len(related))
        yield (familiar[0]["query"], related[0]["query"], n,
               candidate_count(familiar[:n]), candidate_count(related[:n]))


def accumulation(sample):
    """First appearances in fixed order and expected distinct areas if reordered."""
    series = [row for row in sample if row["discovery"] in TRACKS]
    total = len(series)
    sizes = Counter(row["work_area"] for row in series)
    areas, combinations = set(), set()
    for start in range(0, total, 15):
        group = series[start:start + 15]
        before = len(areas)
        for row in group:
            areas.add(row["work_area"])
            combinations.add((row["work_area"], row["route"]))
        k = start + len(group)
        expected = sum(1 - comb(total - size, k) / comb(total, k) for size in sizes.values())
        yield (group[0]["id"], group[-1]["id"], len(areas) - before, len(areas),
               expected, len(combinations))


def blocks(hits):
    for start in range(0, len(hits) - BLOCK + 1, BLOCK):
        yield (start + 1, start + BLOCK, candidate_count(hits[start:start + BLOCK]))


def validate_screening(first, second, third, hits, thread):
    """Replay duplicate priority, the ranked scan, the cutoff and the later review."""
    seen = {thread(item["url"]): "Q" + item["id"] for item in first + second}
    queries, ranks = {}, Counter()
    order, selected, distinct = [], [], set()
    for i, hit in enumerate(hits, 1):
        pair, rank, track = int(hit["pair"]), int(hit["rank"]), hit["track"]
        search = pair, track
        order.append((rank, pair, TRACKS.index(track)))
        ranks[search] += 1
        spec = (hit["site"], hit["query"])
        if (hit["hit"] != str(i) or rank != ranks[search] or not 1 <= rank <= 20
                or not 1 <= pair <= 10 or not all(spec) or queries.setdefault(search, spec) != spec
                or not hit["note"].strip() or None in hit or None in hit.values()):
            raise ValueError(f"Check search row {i}")
        key = thread(hit["url"])
        if key[0] != hit["site"] + ".stackexchange.com":
            raise ValueError(f"Check site at hit {i}")
        distinct.add(key)
        decision, ref = hit["decision"], hit["reference"]
        if key in seen:
            expected = "Prior link" if seen[key].startswith("Q") else "Repeated hit"
            if (decision, ref) != (expected, seen[key]):
                raise ValueError(f"Bad duplicate at hit {i}")
        elif hit["source_closure"].lower() == "duplicate":
            if decision != "Site duplicate" or ref:
                raise ValueError(f"Source duplicate at hit {i}")
        elif decision in CANDIDATES:
            if len(selected) < 90:
                item = third[len(selected)]
                if (decision, ref, hit["url"], track, hit["note"], str(i)) != (
                        "Selected", "Q" + item["id"], item["url"], item["discovery"],
                        item["request"], item["screen_hit"]):
                    raise ValueError(f"Mismatch between screened hit {i} and Q{item['id']}")
                selected.append(item)
            elif decision != "Lead" or ref:
                raise ValueError(f"Expected a reserve lead at hit {i}")
        elif decision == "Same intent":
            if ref not in seen.values():
                raise ValueError(f"Missing prior intent reference at hit {i}")
        elif decision not in {"Outside scope", "Unclear"} or ref:
            raise ValueError(f"Invalid screening decision at hit {i}")
        seen.setdefault(key, f"Hit {i}")
    if (order != sorted(order) or len(set(queries.values())) != 20 or len(queries) != 20
            or len(distinct) != 358 or len(hits) != 361 or len(selected) != 90):
        raise ValueError("Check the December 29 search order, extent and selection")
    for j, row in enumerate(third[90:], 1):
        if (row["discovery"] != "Community" or row["screen_hit"] != f"C{j:02d}"
                or thread(row["url"]) in distinct):
            raise ValueError(f"Check supplementary source {row['id']}")
    matches = list(paired_queries(hits))
    matched_totals = [sum(row[i] for row in matches) for i in (2, 3, 4)]
    growth = list(accumulation(third))
    if (Counter(r["route"] for r in third) != {"Use now": 4, "Guide": 45, "Tool": 26, "Research": 25}
            or selected[-1]["screen_hit"] != "162" or candidate_count(hits) != 193
            or min(n for _, _, n in blocks(hits)) != 7 or matched_totals != [161, 71, 98]
            or sum(y > x for _, _, _, x, y in matches) != 8
            or [row[2] for row in growth] != [14, 9, 6, 2, 0, 1]
            or (growth[2][-1], growth[-1][-1]) != (39, 54)
            or len({r["work_area"] for r in third}) != 34):
        raise ValueError("Check scope against the third study")
    for item in third:
        path, _, fragment = item["related_guide"].replace(".md", ".html").partition("#")
        guide = ROOT / "dist" / path
        if not guide.is_file() or (fragment and f'id="{fragment}"' not in guide.read_text(encoding="utf-8")):
            raise ValueError(f"Build and check the related guide for Q{item['id']}")


def index_text(sample, hits, results):
    topics = defaultdict(list)
    for row in sample:
        topics[row["topic"]].append(row)
    routes = Counter(row["route"] for row in sample)
    counts = Counter(row["decision"] for row in hits)
    matches = list(paired_queries(hits))
    lines = [
        "# CADENCE questions 201–300",
        "",
        "Questions 201–300 are a December 29, 2026 collection of public requests. "
        "Each question links to its original discussion and its current result. The initial routes, "
        "related guides and suggested checks preserve the assessment at collection.",
        "",
        "**77 worked answers and 23 open research notes.** The 45 guide and 26 tool requests have "
        "worked answers. Four questions used existing coverage. Two more led to new tests of "
        "[Jupiter crossing Saturn](../../guides/disk-events.md#q216) and "
        "[a tide clock at Galway](../../guides/tidal-motion.md#q229).",
        "",
        f"[Results and panel links]({RESULTS}) · [Question CSV]({THIRD}) · [Screening log]({SCREENING}) "
        "· [Methods and findings](question-yield.md) · [First two studies](request-methods.md) "
        "· [Search evidence](../../signals/discover/websearch/cadence-third-sample-websearch-2026-12-29.md)",
        "",
        "## Original assessment",
        "",
        "| Route at collection | Questions | Suggested work |", "| --- | ---: | --- |",
        *[f"| {name} | {routes[name]} | {meaning} |" for name, meaning in ROUTES.items()],
        "",
        "## How far did we get?",
        "",
        f"Of {len(hits)} ranked hits, {counts['Selected']} entered this collection and "
        f"{counts['Lead']} are leads for a later review. The ten community questions Q291–300 were "
        "selected separately and stay out of the search rates. The last column below separates "
        "different routes within the same work area.",
        "",
        "| Ranked questions | First appearances | Areas so far | Mean areas if reordered | Area and route pairs so far |",
        "| --- | ---: | ---: | ---: | ---: |",
        *[f"| {a}–{b} | {new} | {areas} | {mean:.1f} | {pairs} |"
          for a, b, new, areas, mean, pairs in accumulation(sample)],
        "",
        "### Comparing the same number of ranks per query",
        "",
        "| Familiar query | Related query | Hits each | Familiar candidates | Related candidates |",
        "| --- | --- | ---: | ---: | ---: |",
        *[f"| {a} | {b} | {n} | {left} | {right} |" for a, b, n, left, right in matches],
        "| **Total** | | " + " | ".join(str(sum(row[i] for row in matches)) for i in (2, 3, 4)) + " |",
        "",
        "Candidates include the selected threads and provisional leads. A result can be new to this "
        "collection even if a current tool can help. See [how we screened](question-yield.md) for "
        "what counts as a repeat, the stopping rule and the full search counts.",
        "",
        "## Questions by subject",
        "",
        " · ".join(f"[{topic} ({len(group)})](#{topic.lower().replace(' ', '-')})"
                  for topic, group in sorted(topics.items())),
    ]
    for topic, group in sorted(topics.items()):
        lines.extend(["", f"### {topic}", "",
                      "| ID | Question and original thread | Original route and guide | Original check | Current result |",
                      "| ---: | --- | --- | --- | --- |"])
        for row in group:
            label = f'<a id="r{row["id"]}"></a>{row["id"]}'
            result = results[row["id"]]
            link = result["site_path"].replace(".html#", ".md#")
            outcome = "Research note" if result["status"] == "Open research" else "Worked answer"
            lines.append(f'| {label} | [{row["request"]}]({row["url"]}) | '
                         f'{row["route"]} · [{row["work_area"]}](../../{row["related_guide"]}) | '
                         f'{row["check_or_next_step"]} | [{outcome}](../../{link}) |')
    return "\n".join(lines) + "\n"


def area_link(name):
    return f'<a href="index.html?batch=3&amp;area={quote_plus(name)}#result">{escape(name)}</a>'





def audit_row(hit):
    ref = hit["reference"]
    if ref.startswith("Q"):
        link = f'<a href="index.html?batch=&amp;q={ref}#result">{ref}</a>'
    elif ref.startswith("Hit "):
        link = f'<a href="?hit={ref[4:]}#matches">{ref}</a>'
    else:
        link = ""
    closure = hit["source_closure"]
    status = f' · Closed by source ({escape(closure)})' if closure else ""
    return (
        f'<li data-decision="{escape(hit["decision"])}" data-query="{escape(hit["query"])}" '
        f'data-hit="{hit["hit"]}"><div>Hit {hit["hit"]} · {escape(hit["track"])} · '
        f'{escape(hit["query"])} · Rank {hit["rank"]}</div>'
        f'<p>{escape(hit["note"])}</p><b>{escape(hit["decision"])}</b> {link} · '
        f'<a href="{escape(hit["url"])}">Original thread</a>{status}</li>'
    )


def write_screening(target, sample):
    hits = rows(SCREENING)
    pairs = list(paired_queries(hits))
    chart = []
    for a, b, count in blocks(hits):
        # Bar heights share the same denominator, even across the selection cutoff.
        chart.append(f'<div><b>{count}</b><span style="height:{100 * count / BLOCK:.0f}%"></span>'
                     f'<small>{a}–{b}</small></div>')
    growth, groups, seen = [], [], set()
    for a, b, new, areas, mean, combos in accumulation(sample):
        growth.append(f'<tr><td>{a}–{b}</td><td class="gain" style="--gain:{100 * new / 15:.1f}%">{new}</td>'
                      f'<td>{areas}</td><td>{mean:.1f}</td><td>{combos}</td></tr>')
        names = {r["work_area"] for r in sample if int(a) <= int(r["id"]) <= int(b)}
        links = " · ".join(area_link(name) for name in sorted(names - seen))
        groups.append(f'<p><b>{a}–{b}</b> · {links or "All areas seen earlier"}</p>')
        seen.update(names)
    other = {r["work_area"] for r in sample} - seen
    groups.append('<p><b>291–300, community</b> · ' + " · ".join(map(area_link, sorted(other))) + '</p>')
    cells = {
        "bars": "".join(chart),
        "growth": "".join(growth),
        "areas": "".join(groups),
        "pairs": "".join(f"<tr><td>{escape(a)}</td><td>{escape(b)}</td>"
                         f"<td>{n}</td><td>{x}</td><td>{y}</td></tr>" for a, b, n, x, y in pairs),
        "ledger": "\n".join(audit_row(hit) for hit in hits),
    }
    html = Path(__file__).with_name("request-screening.html").read_text(encoding="utf-8")
    for key, value in cells.items():
        html = html.replace("<!-- " + key + " -->", value)
    (target / "screening.html").write_text(html, encoding="utf-8")
    for name in (THIRD, SCREENING, RESULTS):
        shutil.copyfile(STUDY / name, target / name)
