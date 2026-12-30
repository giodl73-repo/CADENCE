from pathlib import Path
from html import escape
import re
import shutil
import subprocess

import markdown
from site_catalog import packaged_bytes, write_catalog
from source_browser import write_sources
from question_routes import HEADING, attribution, panels
from request_browser import write_index


def copy_asset(source, destination):
    Path(destination).write_bytes(packaged_bytes(Path(source)))
    return destination


root = Path(__file__).resolve().parents[1]
subprocess.run(
    ["cargo", "build", "--locked", "--release", "--target", "wasm32-unknown-unknown",
     "--target-dir", str(root / "target")],
    cwd=root,
    check=True,
)
out = root / "dist"
shutil.copytree(root / "web", out, dirs_exist_ok=True, copy_function=copy_asset)
(out / "guides").mkdir(exist_ok=True)
shutil.copy2(root / "target/wasm32-unknown-unknown/release/cadence.wasm", out)
shutil.copy2(root / "src/lib.rs", out / "model.rs")
shutil.copy2(root / "src/lunation.rs", out)
shutil.copy2(root / "src/spin.rs", out)
shutil.copy2(root / "src/spiral.rs", out)
(out / "scripts").mkdir(exist_ok=True)
shutil.copy2(root / "scripts/period-search.py", out / "scripts")
(out / ".nojekyll").touch()
write_sources(out, write_catalog(out))

guides = {guide: guide.read_text(encoding="utf-8") for guide in sorted((root / "guides").glob("*.md"))}
topics = {}
contents = {}
question_ids = set()
research_links = ""
actions = panels()
add_origin = attribution(actions)
for guide, source in guides.items():
    research = guide.name == "open-questions.md"
    prefix = "open-" if research else "q"
    questions = re.findall(rf'<h2 id="{prefix}(\d+)">([^<]+)</h2>', source)
    if questions:
        title = escape(source.splitlines()[0].removeprefix("# "))
        links = []
        index_links = []
        for number, question in questions:
            if number in question_ids:
                raise ValueError(f"Duplicate question {number} in {guide}")
            question_ids.add(number)
            fragment = f"#{prefix}{number}"
            href = f"{guide.stem}.html{fragment}"
            action = actions.get("guides/" + href)
            data = f' data-comparison="../{escape(action)}"' if action else ""
            links.append(f'<li><a href="{fragment}">{question}</a></li>')
            index_links.append(f'<li><a href="{href}"{data}>{question}</a></li>')
        local = f"<ul>{''.join(links)}</ul>"
        linked = f"<ul>{''.join(index_links)}</ul>"
        if research:
            research_links = linked
        else:
            topics[guide.name] = (f'<details><summary>{title} <span>({len(links)})</span></summary>'
                                  f'{linked}</details>')
        contents[guide] = (f'<details class="guide-contents"><summary>{len(links)} questions in this guide'
                           f'</summary>{local}</details>')

# Keep the repository's plain Markdown topic links useful without a site build.
def directory(match):
    names = re.findall(r'\]\(([a-z-]+\.md)\)', match[1])
    if set(names) != topics.keys() or len(names) != len(topics):
        raise ValueError("List each question guide once in guides/index.md")
    return "\n".join(topics[name] for name in names)

for guide, source in guides.items():
    title = escape(source.splitlines()[0].removeprefix("# "))
    source = re.sub(r'<!-- question-directory -->(.*?)<!-- /question-directory -->',
                    directory, source, flags=re.S)
    source = source.replace("<!-- research-links -->", research_links)
    html = markdown.markdown(source, extensions=["tables", "toc", "fenced_code"])
    html = re.sub(r'href="([a-z-]+)\.md(?=[#"])', r'href="\1.html', html)
    if guide in contents:
        html = HEADING.sub(lambda match: add_origin(guide.with_suffix(".html").name, match), html)
        html = html.replace("</h1>", "</h1>" + contents[guide], 1)
        html += '<p><a href="./#questions">Browse all questions</a> · <a href="#top">Back to top</a></p>'
    (out / "guides" / guide.with_suffix(".html").name).write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<title>{title} | CADENCE</title><link rel="stylesheet" href="../style.css">'
        '<header id="top"><strong>CADENCE</strong><nav><a href="../">Explorer</a>'
        '<a href="../compare.html#historical-title">Climate comparison</a>'
        '<a href="./#questions">Questions</a>'
        '<a href="../sources/">Data sources</a>'
        '<a href="./">Field guides</a></nav></header>'
        f'<main class="field-guide">{html}</main></html>',
        encoding="utf-8",
    )

write_index()
