"""Check the packaged source inventory and the handoff to Find overlaps."""
from collections import Counter
from hashlib import sha256
import json
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

from site_catalog import ROOT, prepare_catalog


def check_sources(manifest):
    """Check the published claims in the guide against the built records."""
    files = manifest["datasets"]
    assert manifest["schema"] == 2
    assert len(files) == 47
    assert Counter(row["status"] for row in files) == {"documented": 23, "review": 19, "method": 5}
    assert {row["file"] for row in files if "silso" in row["origins"]} == {"cadence-history.tsv", "butterfly.json"}
    assert manifest["origins"]["silso"]["basis"] == "CC BY-NC 4.0"
    assert {key for row in files for key in row["origins"]} == manifest["origins"].keys()
    series = manifest["series"]
    assert len(series) == len({item["event"] for item in series}) == 69
    assert len({row["file"] for row in series}) == 6
    assert sum(item["count"] for item in series) == 52851
    assert sum(item["ranges"] for item in series) == 159
    ages = manifest["ageSeries"]
    assert len(ages) == len({row["id"] for row in ages}) == 47
    assert sum(item["count"] for item in ages) == 2047
    assert {item["file"] for item in ages} == {"earth-history.json", "orbital-ages.json", "lr04-untuned.json", "cave-ages.json", "glacial-onsets.json"}
    assert not {item["file"] for item in ages} & {item["file"] for item in series}
    print(f'Checked {len(manifest["origins"])} source notices, {len(series)} calendar series and {len(ages)} age series')


def check_source_browser(browser, base, expect, snapshot):
    errors = []
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(15000)
    catalog = urljoin(base, "sources/")

    def check_width():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), page.url

    def ready():
        expect(page.locator("#download-overlap-bundle")).to_be_enabled(timeout=15000)
        assert page.url.startswith(urljoin(base, "overlap.html"))
        check_width()
        assert page.locator("#timeline-labels div").evaluate_all(
            "rows => rows.every(row => row.scrollHeight <= row.clientHeight + 1)")

    def save():
        with page.expect_download() as download:
            page.locator("#download-overlap-bundle").click()
        return json.loads(download.value.path().read_bytes())

    def replay(bundle):
        page.locator("#open-overlap-bundle").set_input_files({
            "name": "comparison.json", "mimeType": "application/json",
            "buffer": json.dumps(bundle).encode(),
        })

    page.goto(base)
    page.get_by_role("link", name="Data sources", exact=True).click()
    assert page.url == catalog
    expect(page.locator("#source-count")).to_have_text("47 of 47 files")
    expect(page.locator("#file-cards article:visible")).to_have_count(47)
    with page.expect_download() as download:
        page.get_by_role("link", name="Download catalog JSON").click()
    manifest = json.loads(download.value.path().read_bytes())
    assert manifest["snapshot"] == snapshot
    for state, n in [("review", 19), ("documented", 23), ("method", 5), ("nc", 2)]:
        page.locator("#source-status").select_option(state)
        expect(page.locator("#file-cards article:visible")).to_have_count(n)
    page.reload()
    expect(page.locator("#source-status")).to_have_value("nc")
    page.locator("#reset-filters").click()
    page.locator("#source-query").fill("LR04")
    card = page.locator("#file-cards article:visible")
    expect(card).to_have_count(3)
    card = card.filter(has_text="PANGAEA.701576").filter(has_text="GISTEMP")
    expect(card).to_have_count(1)
    card.locator("summary").click()
    expect(card).to_contain_text("PANGAEA.701576")
    expect(card.locator(".origin")).to_have_count(8)
    with page.expect_download() as download:
        card.get_by_role("link", name="Download JSON").click()
    content = download.value.path().read_bytes()
    assert sha256(content).hexdigest() in card.text_content()
    check_width()
    page.locator("#reset-filters").click()
    page.locator("#source-query").fill("XHIP")
    expect(page.locator("#file-cards article:visible")).to_have_count(5)
    page.locator("#reset-filters").click()
    page.locator("#events-link").click()
    expect(page.locator("#source-count")).to_have_text("69 of 69 event series")
    page.locator("#source-year").fill("136 BCE")
    expect(page.locator("#series-list article:visible")).to_have_count(3)
    expect(page.locator("#series-list article:visible").first).to_contain_text("Babylon")
    page.locator("#source-year").fill("0 BCE")
    expect(page.locator("#source-year")).to_have_attribute("aria-invalid", "true")
    page.locator("#source-topic").select_option("Comets")
    page.locator("#source-year").fill("1950")
    expect(page.locator("#series-list article:visible")).to_have_count(0)
    page.locator("#source-year").fill("1986")
    expect(page.locator("#series-list article:visible")).to_have_count(1)
    page.locator("#series-list input:visible").check()
    page.locator("#reset-filters").click()
    page.locator("#source-kind").select_option("Ephemeris")
    page.locator("#source-query").fill("December solstice")
    page.locator('#series-list input[value="December solstice (ephemeris)"]').check()
    page.locator("#jump-choices").click()
    expect(page.locator("#chosen-series button")).to_have_count(2)
    page.locator("#series-before").fill("2026-02-29")
    expect(page.locator("#compare-open")).to_be_disabled()
    page.locator("#series-before").fill("2026-12-31")
    page.locator("#series-days").fill("0.5")
    expect(page.locator("#compare-open")).to_be_disabled()
    page.locator("#series-days").fill("20")
    page.locator("#series-after").fill("2000-01-01")
    expect(page.locator("#coverage-warning")).to_contain_text("No records for “Halley perihelion”")
    assert snapshot in page.locator("#share-view").get_attribute("href")
    page.reload()
    expect(page.locator("#series-list input:checked")).to_have_count(2)
    expect(page.locator("#source-query")).to_have_value("December solstice")
    page.get_by_role("button", name="Remove Halley perihelion").click()
    expect(page.locator("#compare-open")).to_be_disabled()
    page.goto(catalog + "?view=events&catalog=old&q=SILSO")
    expect(page.locator("#catalog-change")).to_be_visible()
    page.locator("#series-list article:visible").first.get_by_role("link", name="cadence-history.tsv").click()
    expect(page.locator(".origin:target")).to_be_visible()
    expect(page.locator(".origin:target")).to_contain_text("CC BY-NC 4.0")

    examples = [
        ("season", "2025-12-21 to 2026-01-03 · 13 calendar days", {"ae"}),
        ("eclipse", "2024-04-07 to 2024-04-08 · 1 calendar day", {"eclipses", "ae"}),
        ("ocean", "Possible: 2018-06-21 to 2018-06-21 · 0 calendar days", {"ae", "m6"}),
        ("babylon", "-000135-04-12 to -000135-04-12 · 0 calendar days", {"babylon", "eclipses"}),
    ]
    for (example, answer, providers), width in zip(examples, (320, 390, 768, 1280), strict=True):
        page.set_viewport_size({"width": width, "height": 844})
        page.goto(catalog + "?view=events&example=" + example)
        expect(page.locator("#compare-open")).to_be_enabled()
        check_width()
        page.locator("#compare-open").click()
        ready()
        assert parse_qs(urlsplit(page.url).query)["catalog"] == [snapshot]
        expect(page.locator("#event-result")).to_have_text(answer)
        expect(page.locator("#event-counterparts")).to_be_visible(visible=example == "babylon")
        bundle = save()
        assert set(bundle["credits"]["origins"]) == providers
        if example == "ocean":
            page.locator("#event-certainty").select_option("guaranteed")
            expect(page.locator("#event-result")).to_contain_text("No matching window")
        if example == "eclipse":
            replay(bundle)
            expect(page.locator("#overlap-bundle-status")).to_contain_text("Replaying")
            assert save()["credits"] == bundle["credits"]
            bundle.pop("credits")
            replay(bundle)
            expect(page.locator("#overlap-snapshot")).to_contain_text("no archive credits")
            expect(page.locator("#event-result")).to_have_text(answer)
            assert "credits" not in save()

    page.set_viewport_size({"width": 320, "height": 760})
    for name, day, credits in [("Uranus", "2026-11-25", {"naoj", "ae"}),
                               ("Qufu", "-000708-07-09", {"qufu", "eclipses"})]:
        page.goto(catalog + "?view=events#source-clocks")
        expect(page.locator("#source-clocks tbody a[aria-label]")).to_have_count(17)
        check_width()
        page.get_by_role("link", name="Compare " + name).click()
        ready()
        expect(page.locator("#event-counterparts")).to_be_visible()
        expect(page.locator("#event-result")).to_have_text(f"{day} to {day} · 0 calendar days")
        assert set(save()["credits"]["origins"]) == credits

    for name, first, last in [("perihelion", "2008-01-02", "2008-01-03"), ("aphelion", "2014-07-03", "2014-07-04")]:
        page.goto(catalog + "?view=events#calendar-checks")
        check_width()
        page.locator("#calendar-checks li a").filter(has_text=name).click()
        expect(page.locator("#duplicate-warning")).to_contain_text("same event")
        page.locator("#compare-open").click()
        ready()
        expect(page.locator("#event-counterparts")).to_be_visible()
        expect(page.locator("#event-result")).to_contain_text("No matching window")
        page.locator("#event-window").fill("1")
        expect(page.locator("#event-result")).to_have_text(f"{first} to {last} · 1 calendar day")

    # A single day clipped from a monthly interval must retain the original
    # evidence range and its possible/guaranteed distinction.
    page.goto(catalog + "?" + urlencode({
        "view": "events", "event": ["M6 strong westward month", "Full Moon (ephemeris)"],
        "after": "2018-03-31", "before": "2018-03-31", "days": "0",
    }, doseq=True))
    page.locator("#compare-open").click()
    ready()
    expect(page.locator("#event-result")).to_have_text("Possible: 2018-03-31 to 2018-03-31 · 0 calendar days")
    for selector in ("#timeline-inspect", "#event-match"):
        expect(page.locator(selector)).to_contain_text("2018-03-01 to 2018-03-31")
    page.locator("#event-certainty").select_option("guaranteed")
    expect(page.locator("#event-result")).to_contain_text("No matching window")

    page.goto(catalog + "?" + urlencode({
        "view": "events", "event": [s["event"] for s in manifest["series"]],
        "before": "2026-12-31", "days": "0",
    }, doseq=True))
    page.locator("#compare-open").click()
    ready()
    expect(page.locator("#event-result")).to_contain_text("No matching window")
    counts = page.locator("#event-coverage tr").evaluate_all(
        "rows => rows.map(row => [row.cells[0].textContent, Number(row.cells[3].textContent)])")
    assert dict(counts) == {s["event"]: s["count"] for s in manifest["series"]}
    expect(page.locator("#selection-credits li")).to_have_count(6)
    page.goto(catalog + "?view=events")
    page.locator('[data-example="ocean"]').click()
    page.locator('#series-list input[value="Solar eclipse (five-millennium model)"]').check()
    page.locator("#compare-open").click()
    ready()
    args = parse_qs(urlsplit(page.url).query)
    assert (args["deep"], args["modeled"], args["ocean"]) == (["1"], ["1"], ["m6"])
    expect(page.locator("#selection-credits li")).to_have_count(3)
    expect(page.locator("#event-coverage tr")).to_have_count(3)
    # Simulate a cached response from an incompatible build. A stale archive
    # must never inherit the current metadata or block the default dates.
    page.route("**/data/modeled-events.tsv", lambda route: route.fulfill(
        status=200, body="event\tdate\tsource\nEarth perihelion (ephemeris)\t2026-01-03\tTest\n"))
    page.goto(catalog + "?view=events&example=season")
    page.locator("#compare-open").click()
    ready()
    expect(page.locator("#archive-warning")).to_contain_text("modeled-events.tsv")
    expect(page.locator("#event-result")).to_contain_text("No records loaded for")
    expect(page.locator("#selection-credits li")).to_have_count(0)
    expect(page.locator("#event-history")).to_contain_text("History loaded")
    page.unroute("**/data/modeled-events.tsv")
    page.route("**/data/catalog.json", lambda route: route.abort())
    page.goto(catalog + "?view=events&example=season")
    page.locator("#compare-open").click()
    ready()
    expect(page.locator("#overlap-snapshot")).to_have_text("Dataset snapshot unavailable.")
    expect(page.locator("#event-result")).to_contain_text("13 calendar days")
    assert "credits" not in save()
    page.close()
    assert not errors, errors

    plain = browser.new_page(java_script_enabled=False, viewport={"width": 320, "height": 780})
    plain.goto(catalog)
    expect(plain.locator("#file-cards article:visible")).to_have_count(47)
    expect(plain.locator("#series-list article:visible")).to_have_count(69)
    assert plain.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    plain.close()
    print("Checked catalog filters, eight example searches, archive credits, replay and offline metadata fallback")


if __name__ == "__main__":
    manifest = json.loads((ROOT / "dist/data/catalog.json").read_bytes())
    if prepare_catalog(ROOT / "dist") != manifest:
        raise ValueError("Rebuild the site before reviewing the generated catalog")
    check_sources(manifest)
    print(f"Source review {manifest['reviewed']}, snapshot {manifest['snapshot']}")
    for entry in manifest["datasets"]:
        unresolved = [key for key in entry["origins"] if manifest["origins"][key]["status"] == "review"]
        if unresolved:
            print(entry["file"], "->", ", ".join(unresolved))
