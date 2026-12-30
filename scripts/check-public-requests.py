"""Validate three public CADENCE samples against a local site build.

Run scripts/check-question-coverage.py after the site build before using
--browser-file. No downloads, third-party packages or credentials are needed.
"""
import argparse
from collections import Counter, defaultdict
import csv
from html import escape
from io import StringIO
import re
import unicodedata
from urllib.parse import urlsplit

from question_routes import (
    SECOND as SOURCE, FIRST, FOLLOW_UPS, SECOND_FOLLOW_UPS, THIRD_FOLLOW_UPS,
    ROOT, STUDY, destinations, rows,
)
from request_browser import RESULTS_FILE, write_index
import request_intake as intake

INDEX = STUDY / "100-more-public-cadence-requests.md"
RESULT = STUDY / RESULTS_FILE
ROUTES = {
    "Use now": "Try a bounded comparison or explanation in an existing guide.",
    "Guide": "Add a sourced explanation or worked calculation.",
    "Tool": "Add controls, data or an export to support the request.",
    "Research": "A credible answer depends on further evidence, model choices or historical sources.",
}


def reconcile(sample, targets, follow_ups, scope):
    results = {}
    for row in sample:
        num, route = row["id"], row["route"]
        question, prefix, destination, panel = targets[num]
        follow_up = num in follow_ups
        if follow_up and (route != "Research" or not panel):
            raise ValueError(f"Expected original research question and active comparison for {num}")
        if question != row["request"] or (prefix == "open-") != (route == "Research" and not follow_up):
            raise ValueError(f"Check question and status for {num}")
        if route == "Tool" and not panel:
            raise ValueError(f"Missing interactive section for tool request {num}")
        status = {"Use now": "Existing coverage", "Research": "Open research"}.get(route, "Implemented")
        if follow_up:
            status = "Implemented"
        results[num] = {"id": num, "question": question, "status": status, "original_route": route,
                        "site_path": "guides/" + destination, "comparison_path": panel, "source_url": row["url"]}
    if not follow_ups <= results.keys() or Counter(r["original_route"] for r in results.values()) != scope:
        raise ValueError(f"Check scope against the original study starting at {sample[0]['id']}")
    return results


def result_text(results):
    stream = StringIO()
    writer = csv.DictWriter(stream, fieldnames=next(iter(results.values())), lineterminator="\n")
    writer.writeheader()
    writer.writerows(results.values())
    return stream.getvalue()


def thread(url):
    """Compare post IDs, ignoring title slugs, trailing slashes and comment links."""
    parts = urlsplit(url)
    host = (parts.hostname or "").removeprefix("www.")
    path = parts.path.lower().rstrip("/")
    if parts.scheme != "https" or not host or parts.username or parts.password:
        raise ValueError(f"Expected HTTPS post link: {url}")
    if host.endswith(".stackexchange.com"):
        matched = re.match(r"/(?:questions|q)/(\d+)(?:/|$)", path)
    elif host == "reddit.com":
        matched = re.search(r"/comments/([a-z0-9]+)(?:/|$)", path)
    elif host in {"cloudynights.com", "stargazerslounge.com"}:
        matched = re.search(r"/topic/(\d+)(?:-|$)", path)
    elif host == "github.com":
        matched = re.fullmatch(r"/([\w.-]+/[\w.-]+/issues/\d+)", path)
    elif host in {"community.openastronomy.org", "forums.aavso.org"}:
        matched = re.fullmatch(r"/t/(?:[^/]+/)?(\d+)(?:/\d+)?", path)
    else:
        matched = None
    if not matched:
        raise ValueError(f"Expected a direct thread or issue: {url}")
    return host, matched[1]


def validate(first, second, third):
    links, prompts = {}, {}
    for batch, field, start in [(first, "question", 1), (second, "request", 101), (third, "request", 201)]:
        if [int(r["id"]) for r in batch] != list(range(start, start + 100)):
            raise ValueError(f"Expected 100 consecutive IDs starting at {start}")
        for row in batch:
            num = row["id"]
            if not all(isinstance(v, str) and v.strip() for v in row.values()):
                raise ValueError(f"Blank or malformed field in request {num}")
            title = unicodedata.normalize("NFKD", row[field]).casefold()
            prompt = re.sub(r"[\W_]+", "", title)
            for index, key in [(links, thread(row["url"])), (prompts, prompt)]:
                if key in index:
                    raise ValueError(f"Duplicate {index[key]} and {num}: {key}")
                index[key] = num
            if start >= 101:
                guide, _, target = row["related_guide"].partition("#")
                if (not re.fullmatch(r"guides/[a-z-]+\.md", guide) or not (ROOT / guide).is_file()
                        or (target and not re.fullmatch(r"[a-z0-9-]+", target))):
                    raise ValueError(f"Missing guide for request {num}: {guide}")
                if row["route"] not in ROUTES or not row[field].endswith("?"):
                    raise ValueError(f"Check route and request for {num}")


def index_text(second, results):
    totals = Counter(r["route"] for r in second)
    topics = defaultdict(list)
    for row in second:
        topics[row["topic"]].append(row)
    lines = [
        "# 100 more public CADENCE requests",
        "",
        "Requests 101–200 cover ten subjects. Each question is a paraphrase of one public thread. "
        "Follow the source link to read what the person asked. The original routes and checks are preserved.",
        "",
        f"**{79 + len(SECOND_FOLLOW_UPS)} worked answers and {21 - len(SECOND_FOLLOW_UPS)} open research notes.** "
        "The atlas covers the 37 guide requests, 38 tool requests, four earlier answers and a follow-up "
        "on [Mars and Deneb Algedi](../../guides/planet-geometry.md#q154). The original threads document the questions. "
        "The guides describe the evidence, methods and limits.",
        "",
        f"[Results and panel links]({RESULT.name}) · [Request table]({SOURCE}) "
        "· [First 100 questions](100-public-cadence-questions.md) "
        "· [First study results](coverage-plan.md) · [Search methods and checks](request-methods.md)",
        "",
        "## Original assessment",
        "",
        "| Route | Count | Meaning |", "| --- | ---: | --- |",
        *[f"| {route} | {totals[route]} | {description} |" for route, description in ROUTES.items()],
        "",
        "Use the answer links below to check current coverage. Only **Use now** identified a direct route at collection. "
        "The sample was selected for variety. Counts describe this collection and give no estimate of demand.",
        "",
        "## Browse by subject",
        "",
    ]
    for topic, group in topics.items():
        first, last = group[0]["id"], group[-1]["id"]
        lines.append(f"- [{first}–{last} · {topic}](#requests-{first})")
    for topic, group in topics.items():
        lines.extend(["", f'<h2 id="requests-{group[0]["id"]}">{escape(topic)}</h2>', "",
                      "| ID | Request and source | Original route | Original check | Current result |",
                      "| ---: | --- | --- | --- | --- |"])
        for row in group:
            question = row["request"].replace("|", r"\|")
            step = row["check_or_next_step"].replace("|", r"\|")
            result = results[row["id"]]
            link = result["site_path"].replace(".html#", ".md#")
            label = "Research note" if result["status"] == "Open research" else "Worked answer"
            lines.append(f'| {row["id"]} | {question} [{row["source"]}]({row["url"]}) '
                         f'| {row["route"]} | {step} | [{label}](../../{link}) |')
    return "\n".join(lines) + "\n"


def check_browser(first, second, third, hits):
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((ROOT / "target/requests/index.html").as_uri())
        visible = page.locator("article:visible")
        expect(visible).to_have_count(300)
        missed = page.evaluate("""() => {
          const input = document.getElementById("term"), failures = [];
          for (const card of document.querySelectorAll("article")) {
            const number = card.querySelector("b").textContent;
            for (const phrase of ["Q" + number, card.querySelector("h2").textContent]) {
              input.value = phrase;
              input.dispatchEvent(new Event("input", {bubbles: true}));
              if (card.hidden || !document.getElementById("result").textContent.startsWith("1 of "))
                failures.push(number);
            }
          }
          input.value = "";
          input.dispatchEvent(new Event("input", {bubbles: true}));
          return failures;
        }""")
        assert not missed, missed
        page.locator("#batch").select_option("2")
        expect(visible).to_have_count(100)
        page.locator("#outcome").select_option("New addition")
        expect(visible).to_have_count(75 + len(SECOND_FOLLOW_UPS))
        page.locator("#outcome").select_option("Existing coverage")
        expect(visible).to_have_count(4)
        page.locator("#outcome").select_option("")
        page.locator("#route").select_option("Tool")
        expect(visible).to_have_count(sum(row["route"] == "Tool" for row in second))
        page.locator("#term").fill("119")
        expect(visible).to_have_count(1)
        expect(visible).to_contain_text("altitude and azimuth")
        page.locator("#batch").select_option("1")
        expect(visible).to_have_count(0)
        page.locator("#term").fill("")
        expect(visible).to_have_count(100)
        page.locator("#batch").select_option("")
        expect(visible).to_have_count(300)
        page.locator("#outcome").select_option("New addition")
        follow_ups = FOLLOW_UPS | SECOND_FOLLOW_UPS | THIRD_FOLLOW_UPS
        expect(visible).to_have_count(74 + 75 + 71 + len(follow_ups))
        page.locator("#outcome").select_option("Existing coverage")
        expect(visible).to_have_count(19)
        page.locator("#outcome").select_option("Open question")
        expect(visible).to_have_count(15 + 21 + 25 - len(follow_ups))
        page.locator("#outcome").select_option("Worked answer")
        expect(visible).to_have_count(239 + len(follow_ups))
        comparisons = {"30": "compare.html#skipped-peaks", "41": "lunar.html#ancient-month",
                       "43": "lunar.html#month-orbit", "154": "planet-groups.html#mars-star",
                       "216": "disk-events.html#giants", "229": "tidal-motion.html#galway"}
        assert comparisons.keys() == follow_ups
        for number, link in comparisons.items():
            page.locator("#term").fill("Q" + number)
            expect(visible).to_have_count(1)
            expect(visible.get_by_role("link", name="Open comparison")).to_have_attribute(
                "href", "../../dist/" + link)
        page.locator("#term").fill("El Nino")
        expect(visible.first).to_contain_text("El Niño")
        page.get_by_role("button", name="Reset").click()
        expect(visible).to_have_count(300)
        page.locator("#batch").select_option("2")
        expect(visible).to_have_count(100)
        page.locator("#topic").select_option(second[0]["topic"])
        expect(visible).to_have_count(10)
        page.locator("#topic").select_option("")
        for collection in ("3", "2", "1", ""):
            page.locator("#batch").select_option(collection)
            for width in (320, 390, 768, 1280):
                page.set_viewport_size({"width": width, "height": 860})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), (collection, width)
        public_links = page.locator("article footer a:first-child").evaluate_all(
            "links => links.map(link => link.getAttribute('href'))")
        assert public_links == [row["url"] for row in first + second + third]
        page.locator("#batch").select_option("3")
        expect(visible).to_have_count(100)
        related = visible.get_by_role("link", name="Related guide").evaluate_all(
            "links => links.map(link => link.getAttribute('href'))")
        assert related == ["../../dist/" + row["related_guide"].replace(".md", ".html") for row in third]
        expect(page.locator("#outcome")).to_be_visible()
        latest = rows(intake.RESULTS)
        for title, count in [("Worked answer", 77), ("New addition", 73), ("Existing coverage", 4),
                             ("Open question", 23)]:
            page.locator("#outcome").select_option(title)
            expect(visible).to_have_count(count)
        page.locator("#outcome").select_option("")
        for selector, key in [("footer a:nth-child(2)", "site_path"), ("a.comparison", "comparison_path")]:
            linked = visible.locator(selector).evaluate_all("links => links.map(el => el.getAttribute('href'))")
            assert linked == ["../../dist/" + r[key] for r in latest if r[key]]
        page.locator("#route").select_option("Research")
        page.locator("#outcome").select_option("New addition")
        expect(visible).to_have_count(2)
        page.locator("#route").select_option("")
        page.locator("#outcome").select_option("")
        for area, number in Counter(row["work_area"] for row in third).items():
            page.locator("#area").select_option(area)
            expect(visible).to_have_count(number)
        page.locator("#area").select_option("")
        for route, number in Counter(row["route"] for row in third).items():
            page.locator("#route").select_option(route)
            expect(visible).to_have_count(number)
        page.locator("#route").select_option("")
        page.locator("#term").fill("Q280")
        expect(visible).to_have_count(1)
        expect(visible).to_contain_text("a cited timeline")
        page.get_by_role("link", name="Search study", exact=True).click()
        results = page.locator("#ledger li:visible")
        expect(results).to_have_count(361)
        sources = results.locator("a:last-child").evaluate_all(
            "links => links.map(link => link.getAttribute('href'))")
        assert sources == [row["url"] for row in hits]
        bars = page.locator(".bars b").all_text_contents()
        assert bars == [str(n) for _, _, n in intake.blocks(hits)]
        page.locator("#areas summary").click()
        expect(page.locator("#areas a")).to_have_count(34)
        page.locator("#areas").get_by_role("link", name="Climate archives").click()
        expect(visible).to_have_count(6)
        page.locator("#batch").select_option("1")
        expect(visible).to_have_count(100)
        expect(page.locator("#area")).to_be_hidden()
        page.get_by_role("link", name="Search study", exact=True).click()
        page.locator("#decision").select_option("Lead")
        expect(results).to_have_count(103)
        page.locator("#query").select_option("ice ages")
        expect(results).to_have_count(sum(r["decision"] == "Lead" and r["query"] == "ice ages" for r in hits))
        page.get_by_role("button", name="Reset").click()
        expect(results).to_have_count(361)
        page.locator("#hit").fill("146")
        expect(results).to_have_count(1)
        for width in (320, 390, 768, 1280):
            page.set_viewport_size({"width": width, "height": 860})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), width
        results.get_by_role("link", name="Q280").click()
        expect(visible).to_have_count(1)
        expect(visible).to_contain_text("a cited timeline")
        assert not errors, errors
        browser.close()
    print("Checked 300 public links, 600 searches, 34 work areas, 361 screening hits and 4 viewport widths")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="refresh the results CSV and Markdown index")
    parser.add_argument("--browser-file", action="store_true", help="prepare a local browser for all studies")
    parser.add_argument("--browser", action="store_true", help="build and test the request index with Chromium")
    args = parser.parse_args()
    first, second = rows(FIRST), rows(SOURCE)
    third, hits = rows(intake.THIRD), rows(intake.SCREENING)
    validate(first, second, third)
    intake.validate_screening(first, second, third, hits, thread)
    targets = destinations()
    updated = reconcile(second, targets, SECOND_FOLLOW_UPS, {"Guide": 37, "Tool": 38, "Research": 21, "Use now": 4})
    latest = reconcile(third, targets, THIRD_FOLLOW_UPS, {"Guide": 45, "Tool": 26, "Research": 25, "Use now": 4})
    for path, text in [(INDEX, index_text(second, updated)), (RESULT, result_text(updated)),
                       (STUDY / intake.RESULTS, result_text(latest)),
                       (intake.INDEX, intake.index_text(third, hits, latest))]:
        if args.write:
            path.write_text(text, encoding="utf-8", newline="\n")
        elif not path.is_file() or path.read_text(encoding="utf-8") != text:
            raise ValueError(f"Review request changes and rerun with --write to refresh {path.name}")
    if args.browser_file or args.browser:
        write_index(standalone=True)
    if args.browser:
        check_browser(first, second, third, hits)
    print("Checked 300 unique threads and prompts. Third sample", dict(Counter(r["status"] for r in latest.values())))


if __name__ == "__main__":
    main()
