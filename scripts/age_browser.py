"""Generate a separate, readable inventory of ages and their original bounds."""
from html import escape
import json
from pathlib import Path


def interval(first, last):
    def number(value):
        return f"{value:.6f}".rstrip("0").rstrip(".")
    return number(first) if first == last else number(first) + "–" + number(last)


def age_card(item, entries, origin):
    file = item["file"]
    title = escape(item["label"])
    first, last = min(x for x, _ in item["spans"]), max(y for _, y in item["spans"])
    rows = "".join(f'<li>{interval(y, o)} Ma · <a href="{escape(url)}">{escape(name)}</a></li>'
                   for name, y, o, url in entries)
    spans = json.dumps(item["spans"], separators=(",", ":"))
    return f"""<article id="age-{item["id"]}" data-topic="{escape(item["topic"])}"
 data-kind="{escape(item["kind"])}" data-spans="{spans}">
<label><input type="checkbox" value="{item["id"]}" disabled aria-label="{title}">
<span><strong>{title}</strong><span class="meta">{escape(item["topic"])} · {escape(item["kind"])}</span></span></label>
<div class="span">{interval(first, last)} Ma</div>
<div class="muted">{escape(item["note"])}</div>
<div class="source-links"><a href="./?q={file}#credit-{file}-{item["origin"]}">{file}</a></div>
<div class="muted event-credit">{escape(origin["credit"])} · {escape(origin["basis"])}</div>
<details class="age-records"><summary>{len(entries)} source {"age" if len(entries) == 1 else "ages"}</summary>
<p>{escape(item["clock"])}</p><ul>{rows}</ul></details>
</article>"""


def write_age_browser(output, manifest):
    items = manifest["ageSeries"]
    data = {name: json.loads((output / "data" / name).read_bytes()) for name in {i["file"] for i in items}}
    cards = [age_card(item, data[item["file"]][item["id"]]["entries"], manifest["origins"][item["origin"]])
             for item in sorted(items, key=lambda i: (i["topic"], i["label"].casefold()))]
    count = sum(i["count"] for i in items)
    labels = {"files": len(manifest["datasets"]), "series": len(manifest["series"]), "ages": len(items),
              "cards": "\n".join(cards), "count": count, "snapshot": manifest["snapshot"]}
    template = Path(__file__).with_name("age-browser.html").read_text(encoding="utf-8")
    for key, value in labels.items():
        template = template.replace("@" + key + "@", str(value))
    (output / "sources/ages.html").write_text(template, encoding="utf-8", newline="\n")
    print(f"Indexed {count} records in {len(items)} age series in sources/ages.html")
