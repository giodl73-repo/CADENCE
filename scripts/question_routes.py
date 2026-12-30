"""Shared question sources, tool backlinks and coverage checks for the static atlas."""
from collections import Counter
import csv
from html import escape, unescape
from html.parser import HTMLParser
from pathlib import Path
import re

from check_pages import Page

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "research" / "usability-2026-12-28"
FIRST = "public-cadence-question-bank.csv"
SECOND = "public-cadence-requests-101-200.csv"
THIRD = "public-cadence-requests-201-300.csv"
# Original open questions that now have a worked answer and a live comparison.
# The first collection's two input CSVs retain their historical classifications.
FOLLOW_UPS = {"30", "41", "43"}
SECOND_FOLLOW_UPS = {"154"}
THIRD_FOLLOW_UPS = {"216", "229"}
HEADING = re.compile(r'<h2 id="(q|open-)(\d+)">([^<]+)</h2>')


def rows(filename):
    with (STUDY / filename).open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


class Comparisons(HTMLParser):
    """Find which interactive section cites each worked answer."""
    def __init__(self, path):
        super().__init__()
        self.sections = []
        self.interactive = set()
        self.answers = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section":
            self.sections.append(attrs.get("id"))
        if self.sections and self.sections[-1]:
            section = self.sections[-1]
            if (tag == "form" and attrs.get("aria-controls")) or (tag == "input" and attrs.get("type") == "range"):
                self.interactive.add(section)
            elif tag == "a" and (url := attrs.get("href")):
                m = re.fullmatch(r"guides/[a-z-]+\.html#q(\d+)", url)
                if m:
                    self.answers.append((section, url, m[1]))

    def handle_endtag(self, tag):
        if tag == "section" and self.sections:
            self.sections.pop()


def panels():
    result = {}
    for path in sorted((ROOT / "web").glob("*.html")):
        page = Comparisons(path)
        for section, url, number in page.answers:
            if (int(number) <= 100 and number not in FOLLOW_UPS) or section not in page.interactive:
                continue
            if url in result:
                raise ValueError(f"Two primary comparison panels cite {url}")
            result[url] = f"{path.name}#{section}"
    return result


def attribution(actions=None):
    sources = {}
    for r in rows(FIRST) + rows(SECOND) + rows(THIRD):
        if not r["url"].startswith("https://") or r["id"] in sources:
            raise ValueError(f"Check source link for {r['id']}")
        sources[r["id"]] = r
    if actions is None:
        actions = panels()

    def insert(path, match):
        prefix, number, question = match.groups()
        row = sources[number]
        if unescape(question) != row.get("question", row.get("request")):
            raise ValueError(f"Prompt differs from the public question record for {number}")
        anchor = f"guides/{path}#{prefix}{number}"
        status = "Open question" if prefix == "open-" else "Question"
        label = f'{status} {number}'
        thread = f'<a href="{escape(row["url"])}">Original discussion on {escape(row["source"])}</a>'
        tool = f' · <a href="../{actions[anchor]}">Open comparison</a>' if anchor in actions else ""
        return f'{match[0]}\n<p class="question-origin">{label}{tool} · {thread}</p>'
    return insert


def destinations():
    """Verify question wording, uniqueness, nonempty text and built links in both directions."""
    directory = Counter(Page(ROOT / "dist/guides/index.html").links)
    actions = panels()
    link = attribution(actions)
    targets = {}
    for source in sorted((ROOT / "guides").glob("*.md")):
        text = source.read_text(encoding="utf-8")
        matches = list(HEADING.finditer(text))
        if not matches:
            continue
        built = source.with_suffix(".html").name
        html = (ROOT / "dist/guides" / built).read_text(encoding="utf-8")
        for i, match in enumerate(matches):
            prefix, number, question = match.groups()
            destination = f"{built}#{prefix}{number}"
            end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
            if number in targets:
                raise ValueError(f"Duplicate question {number}")
            if not text[match.end():end].strip():
                raise ValueError(f"Missing explanation at {destination}")
            if link(built, match) not in html or not directory[destination]:
                raise ValueError(f"Build the site and check the directory entry for {destination}")
            panel = actions.get("guides/" + destination, "")
            if panel:
                page, name = panel.split("#")
                if name not in Page(ROOT / "dist" / page).ids:
                    raise ValueError(f"Missing comparison for {destination}")
            targets[number] = (unescape(question), prefix, destination, panel)
    expected = {str(i) for i in range(1, 301)}
    if set(targets) != expected:
        raise ValueError(f"Check ID coverage across the three samples: {sorted(expected ^ set(targets))}")
    return targets
