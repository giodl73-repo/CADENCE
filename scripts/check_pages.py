"""Check local links, fragment targets and the public question directory in a built site."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

PREFIX = "https://example.org/CADENCE/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.headings = set()
        self.duplicate = []
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element = attrs.get("id")
        if element:
            if element in self.ids:
                self.duplicate.append(element)
            self.ids.add(element)
            if tag == "h2":
                self.headings.add(element)
        for name in ("href", "src"):
            if attrs.get(name):
                self.links.append(attrs[name])


def check_pages(site):
    pages = {p.relative_to(site).as_posix(): Page(p) for p in site.rglob("*.html")}
    errors = []
    answers = Counter()
    research = Counter()
    linked = Counter()
    for path, page in pages.items():
        if page.duplicate:
            errors.append(f"{path} duplicate ids {page.duplicate}")
        for name in page.headings:
            if path.startswith("guides/") and name.startswith("q") and name[1:].isdigit():
                answers[(path, name)] += 1
            if path == "guides/open-questions.html" and name.startswith("open-") and name[5:].isdigit():
                research[(path, name)] += 1
        for link in page.links:
            url = urljoin(PREFIX + path, link)
            if not url.startswith(PREFIX):
                if url.startswith("https://example.org/"):
                    errors.append(f"{path} link outside project prefix: {link}")
                continue
            parts = urlsplit(url[len(PREFIX):])
            other = unquote(parts.path)
            if not other or other.endswith("/"):
                other += "index.html"
            fragment = unquote(parts.fragment)
            if not (site / other).is_file():
                errors.append(f"{path} missing file: {link}")
            elif fragment and other in pages and fragment not in pages[other].ids:
                errors.append(f"{path} missing fragment: {link}")
            if path == "guides/index.html" and fragment.startswith(("q", "open-")):
                linked[(other, fragment)] += 1
    missing = (answers.keys() | research.keys()) - linked.keys()
    if missing:
        errors.append(f"Unlisted answers: {sorted(missing)}")
    if len(answers) != 245 or len(research) != 55:
        errors.append(f"Check all three studies, found {len(answers)} worked answers and {len(research)} research notes")
    if errors:
        raise ValueError("\n".join(errors))
    print(f"Checked {len(pages)} pages, {len(answers)} answers and {len(research)} research notes")


if __name__ == "__main__":
    check_pages(Path(__file__).resolve().parents[1] / "dist")
