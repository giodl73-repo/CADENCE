"""Render the three public question collections for the atlas or a standalone file."""
from html import escape
from pathlib import Path
import shutil

from question_routes import FIRST, SECOND, ROOT, STUDY, rows, panels
from request_intake import THIRD, RESULTS as THIRD_RESULTS, area_link, write_screening

RESULTS_FILE = "public-cadence-results-101-200.csv"


def write_index(standalone=False):
    target = ROOT / ("target" if standalone else "dist") / "requests"
    target.mkdir(parents=True, exist_ok=True)
    prefix = "../../dist/" if standalone else "../"
    first, second, third = rows(FIRST), rows(SECOND), rows(THIRD)
    results = {r["id"]: r for name in ("public-cadence-results.csv", RESULTS_FILE, THIRD_RESULTS)
               for r in rows(name)}
    cards = []
    comparisons = panels()
    for batch, items in enumerate((first, second, third), 1):
        for item in items:
            key = item["id"]
            result = results[key]
            if result["question"] != item.get("question", item.get("request")) or result["source_url"] != item["url"]:
                raise ValueError(f"Check source and route for {key}")
            title, path = result["question"], result["site_path"]
            answered = result["status"] != "Open research"
            label = "Worked answer" if answered else "Open question"
            action = "Read answer" if answered else "Research note"
            if batch == 1:
                route = result["original_classification"]
                note = result["package"] or result["original_evidence_or_limit"]
                if note.startswith("guides/"):
                    note = "Already covered when the first sample was collected."
            else:
                route = item["route"]
                note = item["check_or_next_step"]
            file, _, fragment = path.partition("#")
            guide = ROOT / "dist" / file
            if not guide.is_file():
                raise ValueError(f"Build the site to supply {path}")
            if fragment and f'id="{fragment}"' not in guide.read_text(encoding="utf-8"):
                raise ValueError(f"Missing destination for request {key}: {path}")
            panel = result.get("comparison_path", comparisons.get(path))
            tool = f'<a class="comparison" href="{prefix}{escape(panel)}">Open comparison</a>' if panel else ""
            coverage = "New addition" if result["status"] == "Implemented" else result["status"]
            scope = "Original scope" if batch == 1 else "Original check"
            area = ""
            related = ""
            if batch == 3:
                area = f' data-area="{escape(item["work_area"])}"'
                scope += " · " + area_link(item["work_area"])
                earlier = item["related_guide"].replace(".md", ".html")
                related = f'<a href="{prefix}{escape(earlier)}">Related guide</a>'
            permalink = f'<a href="?batch={batch}&amp;q=Q{key}#result">Link to Q{key}</a>'
            cards.append(
                f'<article data-batch="{batch}" data-route="{escape(route)}" data-outcome="{label}" '
                f'data-coverage="{escape(coverage)}" data-topic="{escape(item["topic"])}"{area}>'
                f'<div class="meta"><b>{key}</b> · {escape(item["topic"])} <span>{label}</span></div>'
                f'<h2>{escape(title)}</h2><p><small>{scope}</small><br>{escape(note)}</p>'
                f'<footer><a href="{escape(item["url"])}">{escape(item["source"])}</a>'
                f'<a href="{prefix}{escape(path)}">{action}</a>{tool}{related}{permalink}</footer></article>'
            )
    write_screening(target, third)
    template = Path(__file__).with_name("request-browser.html").read_text(encoding="utf-8")
    html = template.replace("<!-- cards -->", "\n".join(cards)).replace("@site@", prefix)
    (target / "index.html").write_text(html, encoding="utf-8")
    shutil.copyfile(STUDY / RESULTS_FILE, target / RESULTS_FILE)
    print(f"Wrote {target.relative_to(ROOT).as_posix()}/index.html")
