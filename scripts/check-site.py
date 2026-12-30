"""Check the built artifact through the same URL prefix used by project Pages."""
from datetime import date, timedelta
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urldefrag, urljoin, urlsplit
from urllib.request import urlopen
import json
from csv import DictReader
from math import cos, sin, tau
import sys
import re

from check_pages import check_pages
from check_new_tools import check_new_tools
from check_third_tools import check_third_tools
from check_sources import check_source_browser, check_sources
from check_ages import check_age_browser, check_trial_browser
from check_climate import check_climate_browser
from question_routes import panels
from site_catalog import ROOT


def check_field_tools(page, base, expect):
    page.goto(urljoin(base, "guides/"))
    page.get_by_role("link", name="browse questions 201–300").click()
    cards = page.locator("article:visible")
    expect(cards).to_have_count(100)
    page.get_by_role("link", name="26 tool requests").click()
    expect(cards).to_have_count(26)
    expect(cards.get_by_role("link", name="Open comparison")).to_have_count(26)
    page.locator("#term").fill("Q242")
    page.reload()
    expect(cards).to_have_count(1)
    expect(cards).to_contain_text("Mercury transit")
    page.get_by_role("link", name="Search study", exact=True).click()
    page.get_by_role("link", name="103 leads").click()
    log = page.locator("#ledger li:visible")
    expect(log).to_have_count(103)
    page.locator("#hit").fill("306")
    page.reload()
    expect(log).to_have_count(1)
    expect(log).to_contain_text("Venus transit")
    page.get_by_role("button", name="Reset").click()
    expect(log).to_have_count(361)
    page.locator("#hit").fill("146")
    log.get_by_role("link", name="Q280").click()
    expect(cards).to_have_count(1)
    expect(cards.get_by_role("link", name="Related guide")).to_have_attribute("href", "../guides/deep-time.html")
    cards.get_by_role("link", name="Read answer").click()
    expect(page).to_have_url(urljoin(base, "guides/climate-timeline.html#q280"))
    print("Checked the third set, saved filters, screening log and current guide under the project prefix")
    page.goto(urljoin(base, "guides/"))
    page.get_by_role("link", name="76 new additions").click()
    expect(cards).to_have_count(76)
    expect(page.locator("#offline")).to_be_hidden()
    page.get_by_role("link", name="38 tool requests").click()
    expect(cards).to_have_count(38)
    expect(cards.get_by_role("link", name="Open comparison")).to_have_count(38)
    page.locator("#term").fill("Q119")
    expect(cards).to_have_count(1)
    page.reload()
    expect(cards).to_have_count(1)
    cards.get_by_role("link", name="Open comparison").click()
    expect(page.locator("#matches:target")).to_be_visible()
    expect(page.locator("#matches-results")).to_be_visible(timeout=60000)
    print("Checked the 76 additions, 38 original tool links, request filters and return to the solar match view")
    page.goto(urljoin(base, "guides/"))
    expect(page.locator("#finder-query")).to_be_visible()
    audit = page.evaluate(r"""() => {
        const input = document.querySelector("#finder-query");
        const links = [...document.querySelectorAll("#questions details a, #research-questions li a")];
        const tools = {};
        const missed = links.flatMap(link => [link.textContent, "Q" + link.hash.match(/\d+$/)[0]]
            .filter(term => {
                input.value = term;
                input.dispatchEvent(new Event("input"));
                const result = document.querySelector("#finder-results li");
                const action = result?.querySelector('a[aria-label^="Open comparison"]');
                if (action) tools["guides/" + link.getAttribute("href")] = action.getAttribute("href");
                return result?.querySelector("a")?.href !== link.href ||
                    action?.getAttribute("href") !== link.dataset.comparison;
            }));
        return { count: links.length, missed, tools };
    }""")
    assert audit["count"] == 300 and not audit["missed"], audit
    assert audit["tools"] == {guide: "../" + panel for guide, panel in panels().items()}
    print(f'Checked {audit["count"]} question searches by wording and by number, '
          f'including {len(audit["tools"])} comparison shortcuts in Chromium')
    for phrase, target in [("when was Earth closest to the Sun on a solstice", "#q1"),
                           ("why do we see the same stars", "#q84"),
                           ("Phaethon orbit", "#q96"),
                           ("El Niño Modoki", "#q56"),
                           ("next ice age", "#q19"),
                           ("skipped peaks", "#q30"),
                           ("ancient lunar month", "#q41"),
                           ("paired lunar orbits", "#q43"),
                           ("Mars 79 year cycle", "#q154"),
                           ("same solar altitude and azimuth", "#q119"),
                           ("MJO phase calculator", "#q136"),
                           ("41 vs 100 kyr", "#q148"),
                           ("3D Milky Way animation", "#q174"),
                           ("Kepler 18", "#q187"),
                           ("Devils Hole", "caves#deep-findings"),
                           ("highs and lows", "archives#deep-directions"),
                           ("glacial lag", "terminations#deep-onsets"),
                           ("past sunlight", "compare.html#inspect-climate"),
                           ("glacial severity", "compare.html#severity-trials"),
                           ("bright days", "sunlight#deep-onsets"),
                           ("36 choices", "terminations#deep-trials"),
                           ("omit one condition", "caloric#deep-omissions"),
                           ("Galway tide test", "#q229"),
                           ("7541", "#q216"),
                           ("T CrB", "#q209"),
                           ("DM search", "#q285"),
                           ("paleoclimate timeline", "#q280"),
                           ("spiral arm crossing", "#q232"),
                           ("Julian date JSON", "#q197")]:
        page.locator("#finder-query").fill(phrase)
        expect(page.locator("#finder-results a").first).to_have_attribute("href", re.compile(target + "$"))
    page.get_by_role("link", name="Open comparison for question 197").click()
    expect(page.locator("#dates:target")).to_be_visible()
    expect(page.locator("#dates-results")).to_be_visible()
    page.goto(urljoin(base, "guides/?q=Earth+aphelion+December+solstice"))
    page.locator("#finder-results a").first.click()
    expect(page.locator("#q3")).to_be_visible()
    expect(page).to_have_title("Earth’s orbit, solstices and clocks | CADENCE")
    page.locator(".guide-contents summary").click()
    page.locator('.guide-contents a[href="#q8"]').click()
    expect(page.locator("#q8:target")).to_be_visible()
    page.goto(urljoin(base, "guides/planetary.html"))
    page.get_by_role("link", name="Jump to 6500 CE").click()
    expect(page.locator("#axis-equinox")).to_contain_text("Sagittarius (IAU boundary) · Capricorn")
    page.locator("#axis-origin").fill("60")
    page.reload()
    expect(page.locator("#axis-origin")).to_have_value("60")
    expect(page.locator("#axis-year")).to_have_value("4500")
    expect(page.locator("#axis-equinox")).to_contain_text("Sagittarius (IAU boundary)")
    page.goto(urljoin(base, "solar-time.html?year=2014&latitude=43.36&longitude=-8.41&zone=1#daylight"))
    expect(page.locator("#daylight-rows tr").filter(has_text="2014-12-22")).to_contain_text("+0.3 s")
    page.goto(urljoin(base, "solar-time.html?year=2022&hours=24#ancient"))
    expect(page.locator("#ancient-summary")).to_contain_text("115 modeled matches. Latest in 9415 BCE")
    expect(page.locator("#apsis-rows")).to_contain_text("2022-01-03 20:16")
    expect(page.locator("#sun-extremes")).to_contain_text("16.44 min")
    page.locator("#ancient-hours").press("ArrowLeft")
    expect(page.locator("#ancient-summary")).to_contain_text("9418 BCE")
    page.reload()
    expect(page.locator("#ancient-summary")).to_contain_text("9418 BCE")
    page.locator("#solar-curve").select_option("tilt")
    page.locator("#solar-day").press("ArrowRight")
    page.reload()
    expect(page.locator("#solar-curve")).to_have_value("tilt")
    expect(page.locator("#solar-day")).to_have_value("44")
    expect(page.locator("#ancient-summary")).to_contain_text("9418 BCE")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    wasm = urljoin(base, "cadence.wasm")
    page.route(wasm, lambda route: route.abort())
    page.goto(urljoin(base, "solar-time.html?hours=24#ancient"))
    expect(page.locator("#solar-config [role=status]")).to_contain_text("Could not load")
    expect(page.locator("#ancient-summary")).to_contain_text("9415 BCE")
    page.unroute(wasm)
    page.goto(urljoin(base, "night-sky.html?twilight=unknown"))
    expect(page.locator("#sky-location [role=status]")).to_contain_text("unknown option")
    expect(page.locator("#local-results")).to_be_hidden()
    page.goto(urljoin(base, "night-sky.html"))
    expect(page.locator("#planet-rows tr").filter(has_text="Mars")).to_contain_text("03:40–04:10")
    expect(page.locator("#rise-summary")).to_contain_text("-39.4 to 42.0")
    page.get_by_role("link", name="Venus above Jupiter at 49° N").click()
    expect(page.locator("#vertical-gap")).to_contain_text("0.006°")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "planet-returns.html"))
    expect(page.locator("#regulus-count")).to_contain_text("144 encounters across 2000 years")
    expect(page.locator("#regulus-rows tr").first).to_contain_text("2015 CE")
    page.locator("select[name=limit]").select_option("1")
    page.get_by_role("button", name="Count encounters").click()
    expect(page.locator("#regulus-rows tr")).to_have_count(7)
    expect(page.locator("#mars-rows")).to_contain_text("2018-07-28")
    page.locator("#venus-day").press("ArrowLeft")
    page.reload()
    expect(page.locator("#venus-day")).to_have_value("59")
    expect(page.locator("#regulus-rows tr")).to_have_count(7)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "lunar-windows.html"))
    expect(page.locator("#feature-count")).to_contain_text("35 samples")
    expect(page.locator("#fold-count")).to_contain_text("254 turns")
    expect(page.locator("#season-count")).to_contain_text("423 windows")
    expect(page.locator("#pair-count")).to_contain_text("42–118 · 6 of 7")
    page.locator("select[name=shift]").select_option("300")
    page.get_by_role("button", name="Compare pairs").click()
    expect(page.locator("#pair-count")).to_contain_text("42–118 · 7 of 7")
    page.locator("select[name=site]").select_option("Sydney")
    page.get_by_role("button", name="Find viewing times").click()
    page.reload()
    expect(page.locator("#feature-count")).to_contain_text("83 samples")
    expect(page.locator("#pair-count")).to_contain_text("42–118 · 7 of 7")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "climate-lab.html"))
    expect(page.locator("#flux-count")).to_contain_text("478.0 to 510.1")
    page.locator("input[name=eccentricity]").fill("0")
    page.get_by_role("button", name="Compare sunlight").click()
    expect(page.locator("#flux-count")).to_contain_text("493.6 to 493.6")
    expect(page.locator("#age-rows tr").first).to_contain_text("Overlaps boundary")
    page.locator("select[name=errors]").select_option("nominal")
    page.get_by_role("button", name="Compare ages").click()
    page.reload()
    expect(page.locator("#age-rows tr").first).to_contain_text("44–224 yr before")
    expect(page.locator("#flux-count")).to_contain_text("493.6 to 493.6")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "tides.html?gauge=9414290#lag"))
    expect(page.locator("#water-count")).to_contain_text("704 sampled extrema")
    page.locator("select[name=water]").select_option("-1")
    page.get_by_role("button", name="Measure tide intervals").click()
    expect(page.locator("#water-count")).to_contain_text("702 sampled extrema")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "ocean-lab.html"))
    expect(page.locator("#season-title")).to_contain_text("1997-12 through 1998-02")
    expect(page.locator("#band-result")).to_contain_text("1.93359 cycles/day")
    expect(page.locator("#fit-result")).to_contain_text("1.500 hPa/°C")
    page.locator("select[name=season]").select_option("JJA")
    page.get_by_role("button", name="Compare seasons").click()
    expect(page.locator("#season-title")).to_contain_text("Cool")
    page.get_by_text("Use my own monthly data in this tab").click()
    page.locator("#record").fill("2011-01,423.2")
    page.get_by_role("button", name="Fit and check").click()
    expect(page.locator("#adjust-results")).to_be_hidden()
    expect(page.locator('#adjust [role=status]')).to_contain_text("consecutive")
    assert "423.2" not in page.url
    page.reload()
    expect(page.locator("#season-title")).to_contain_text("Cool")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "star-lab.html"))
    expect(page.locator("#epoch-change")).to_contain_text("-1.21 arcseconds")
    expect(page.locator("#star-gap")).to_contain_text("11205.39 mas")
    expect(page.locator("#rotated")).to_contain_text("863.858")
    expect(page.locator("#sigma")).to_contain_text("0.4583 mas")
    page.locator("input[name=epoch]").fill("10000")
    page.get_by_role("button", name="Reconstruct positions").click()
    expect(page.locator("#epoch-change")).to_contain_text("3.30 arcseconds")
    page.locator("select[name=body]").select_option("Mars")
    page.get_by_role("button", name="Change viewpoint").click()
    page.reload()
    expect(page.locator("#star-gap")).to_contain_text("594.15 mas")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "solar-motion.html"))
    expect(page.locator("#outside-count")).to_contain_text("61.36%")
    expect(page.locator("#velocity-rows")).to_contain_text("12.47")
    page.get_by_role("link", name="Use all 12,101 years").click()
    expect(page.locator("#outside-count")).to_contain_text("64.60%")
    expect(page.locator("#solar-cycles")).to_contain_text("11.03 years")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "observing-cadences.html#parent"))
    expect(page.locator("#node-rows")).to_contain_text("0.1556")
    page.locator("select[name=parent]").select_option("swift")
    page.get_by_role("button", name="Compare nodes").click()
    expect(page.locator("#node-rows")).to_contain_text("1.0138")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
    page.goto(urljoin(base, "pole.html#reversals"))
    expect(page.locator("#gap-stats")).to_contain_text("45 complete gaps")
    page.locator("select[name=lookback]").select_option("3000")
    page.get_by_role("button", name="Measure gaps").click()
    expect(page.locator("#gap-stats")).to_contain_text("median 190 kyr")
    page.goto(urljoin(base, "calendars.html?year=2000#lunations"))
    expect(page.locator("#calendar-drift")).to_contain_text("366 days")
    page.locator("#calendar-year").fill("2100")
    expect(page.locator("#calendar-drift")).to_contain_text("365 days")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")


def check_paired_months(page, expect):
    pair = lambda key: page.locator("#pair-" + key)
    expect(pair("result")).to_contain_text("91.5 min longer", timeout=20000)
    expect(pair("size")).to_contain_text("1,728 paired starts")
    with page.expect_download() as download:
        pair("download").click()
    with download.value.path().open(newline="", encoding="utf-8") as handle:
        rows = list(DictReader(handle))
    assert len(rows) == 1728 and len(rows[0]) == 8
    assert {(int(r["annual_true_anomaly_deg"]), int(r["lunar_true_anomaly_deg"])) for r in rows} == {
        (f, g) for f in range(0, 360, 5) for g in range(0, 360, 15)}
    assert all(abs((float(r["trial_days"]) - float(r["circular_reference_days"])) * 1440
                   - float(r["change_minutes"])) < 1e-8 for r in rows)
    pair("aphe").click()
    expect(pair("result")).to_contain_text("88.3 min shorter")
    pair("low").click()
    expect(pair("result")).to_contain_text("96.3 min shorter")
    expect(pair("f")).to_have_value("160")
    expect(pair("g")).to_have_value("120")
    pair("high").click()
    pair("share").click()
    expect(pair("result")).to_contain_text("100.2 min longer", timeout=20000)
    expect(pair("f")).to_have_value("340")
    expect(pair("g")).to_have_value("105")
    pair("chart").click(position={"x": 44, "y": 31})
    expect(pair("f")).to_have_value("0")
    expect(pair("g")).to_have_value("0")
    pair("mode").select_option("kepler")
    expect(pair("size")).to_contain_text("125.6 min")
    pair("moon").select_option("0")
    expect(pair("g")).to_be_disabled()
    expect(pair("size")).to_have_text(
        "Across 72 paired starts, the largest decrease is 110.7 min and the largest increase is 115.9 min.")
    pair("earth").select_option("0")
    expect(pair("result")).to_have_text("No change at this precision")
    expect(pair("key")).to_be_hidden()
    expect(pair("high")).to_be_disabled()
    pair("earth").select_option("0.05")
    pair("mode").select_option("coupled")
    expect(pair("key")).to_be_visible()
    expect(pair("high")).to_be_enabled()
    page.set_viewport_size({"width": 320, "height": 850})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    print("Checked paired lunations, 1,728 CSV rows, model switches, a saved start and circular limits")


def check_ancient_months(browser, base, expect):
    page = browser.new_page(viewport={"width": 320, "height": 850})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(urljoin(base, "lunar.html#ancient-month"))
    node = lambda key: page.locator("#month-" + key)
    expect(node("demo")).to_be_visible(timeout=20000)
    expect(node("cases").locator(".month-fixed")).to_have_text(["22.2", "27.9", "29.53"])
    expect(node("cases").locator(".month-local")).to_have_text(["31.5", "30.5", "29.53"])
    expect(node("joffre").locator(".month-phase")).to_have_text("New Moon")
    node("zero").click()
    expect(node("cases").locator(".month-lit")).to_have_text(["0% lit"] * 3)
    node("play").click()
    page.wait_for_function("Number(document.querySelector('#month-time').value) > 0")
    node("play").click()
    expect(node("play")).to_have_text("Play")
    node("time").fill("12.25")
    expect(node("clock")).to_have_text("12.25 × 24 h")
    node("choices").locator("summary").click()
    node("lunations").fill("13.2")
    node("localDays").fill("31")
    node("axis").fill("315300")
    node("hours").fill("17.1")
    expect(node("cases").locator(".month-fixed")).to_have_text(["21.5", "27.7", "29.53"])
    expect(node("elatina").locator(".month-local")).to_have_text("31.0")
    for width in [320, 390, 600, 900, 940, 1200]:
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        top = node("cases").locator("svg").evaluate_all("nodes => nodes.map(n => n.getBoundingClientRect().top)")
        assert max(top) - min(top) <= 1, (width, top)
    node("share").click()
    expect(node("clock")).to_have_text("12.25 × 24 h", timeout=15000)
    expect(node("axis")).to_have_value("315300")
    node("elatina").locator("button").click()
    node("share").click()
    expect(node("elatina").locator(".month-phase")).to_have_text("New Moon", timeout=15000)
    expect(node("clock")).to_have_text("27.67 × 24 h")
    node("reset").click()
    expect(node("clock")).to_have_text("27.88 × 24 h")
    expect(node("cases").locator(".month-hours")).to_have_text(["16.9", "21.9", "24.0"])
    page.goto(urljoin(base, "lunar.html?axis=476000&end=unknown&elapsed=NaN"
                           "&pair-earth=9&pair-mode=bad&pair-f=16&pair-g=-30#ancient-month"))
    expect(node("joffre").locator(".month-fixed")).to_have_text("22.2", timeout=15000)
    expect(node("clock")).to_have_text("0.00 × 24 h")
    page.locator("#history-file").set_input_files(
        {"name": "wrong.txt", "mimeType": "text/plain", "buffer": b"wrong data"})
    expect(page.locator("#history-status")).to_contain_text("differs from the checked AstroGeo22")
    expect(page.locator("#history-view")).to_be_hidden()
    check_paired_months(page, expect)
    page.locator('[data-year="9.3"]').click()
    expect(page.locator("#lunar-year")).to_have_value("9.3")
    page.route("**/cadence.wasm", lambda route: route.fulfill(status=503))
    page.reload()
    expect(node("error")).to_contain_text("month calculation is unavailable")
    expect(node("demo")).to_be_hidden()
    expect(page.locator("#pair-error")).to_contain_text("paired model is unavailable")
    expect(page.locator("#pair-demo")).to_be_hidden()
    assert not errors, errors
    page.close()
    print("Checked ancient months, animation, shared inputs, 6 layouts and missing WASM")


def check_browser(base, snapshot):
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        check_source_browser(browser, base, expect, snapshot)
        check_age_browser(browser, base, expect, snapshot)
        check_trial_browser(browser, base, expect)
        check_climate_browser(browser, base, expect)
        check_ancient_months(browser, base, expect)
        tools_page = browser.new_page(viewport={"width": 390, "height": 844})
        check_new_tools(tools_page, base, expect)
        tools_page.close()
        third_page = browser.new_page()
        check_third_tools(third_page, base, expect)
        third_page.close()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        check_field_tools(page, base, expect)
        page.goto(urljoin(base, "eclipse-geometry.html?firstYear=1900&lastYear=2026&hours=72#eclipse-season-search"))
        expect(page.locator("#eclipse-geometry-season-status")).to_have_text("Latest match spans 27.13 hours.")
        expect(page.locator("#eclipse-geometry-season-results li")).to_have_count(3)
        expect(page.locator("#eclipse-geometry-season-results")).to_contain_text("2015-03-20 09:45 UTC")
        page.get_by_label("Maximum span (hours)").fill("24")
        page.get_by_role("button", name="Find latest overlap").click()
        expect(page.locator("#eclipse-geometry-season-status")).to_contain_text("No match within 24 hours")
        page.locator("#eclipse-geometry-season-link").click()
        expect(page.locator("#eclipse-geometry-season-results li")).to_have_count(0)
        expect(page.locator("#eclipse-geometry-season-status")).to_contain_text("No match within 24 hours")
        page.goto(urljoin(base, "conjunctions.html?firstYear=2020&lastYear=2020&hours=24#great-conjunction-search"))
        expect(page.locator("#great-conjunction-status")).to_have_text("Latest match spans 8.39 hours.")
        expect(page.locator("#great-conjunction-results li")).to_have_count(2)
        page.get_by_label("Maximum span (hours)").fill("8")
        page.get_by_role("button", name="Find latest overlap").click()
        expect(page.locator("#great-conjunction-status")).to_contain_text("No match within 8 hours")
        page.locator("#great-conjunction-link").click()
        expect(page.locator("#great-conjunction-status")).to_contain_text("No match within 8 hours")
        page.goto(urljoin(base, "tides.html?phase=2025-01-29"))
        expect(page.locator("#tides-status")).to_contain_text("New Moon · 2025-01-29 12:36 UTC")
        expect(page.locator("#tides-phase option")).to_have_count(24)
        expect(page.locator("#tides-peaks tr").filter(has_text="Boston")).to_contain_text("65.4 h after")
        expect(page.locator("#tides-peaks tr").filter(has_text="San Francisco")).to_contain_text("1.4 h after")
        page.locator("#tides-phase").select_option(index=0)
        expect(page.locator("#tides-peaks tr").filter(has_text="Boston")).to_contain_text("12.5 h before")
        page.goto(base)
        expect(page.get_by_role("navigation", name="Main navigation").get_by_role("link")).to_have_count(3)
        page.get_by_role("link", name="Explorers and guides").click()
        expect(page.get_by_role("heading", name="Explorers and field guides")).to_be_visible()
        finder = page.locator("#finder-query")
        for wording, expected in [("dense cloud", "Dense cloud and ice-age comparison"),
                                  ("data sources", "Data sources"),
                                  ("event inventory", "Browse event series"),
                                  ("tide lag", "Boston and San Francisco tides"),
                                  ("full moon", "Lunar libration"),
                                  ("extinction", "Asteroid impact and extinction"),
                                  ("research bundle", "Save or replay a research bundle")]:
            finder.fill(wording)
            expect(page.locator("#finder-results li").first.get_by_role("link").first).to_have_text(expected)
        finder.press("Enter")
        page.reload()
        expect(finder).to_have_value("research bundle")
        page.locator("#finder-results li").first.get_by_role("link").first.click()
        expect(page.locator("#event-result")).to_contain_text("2025-12-21 to 2026-01-03")
        expect(page.locator("#download-overlap-bundle")).to_be_enabled()
        page.goto(urljoin(base, "guides/"))
        page.locator("#finder-query").fill("find overlaps")
        expect(page.locator("#finder-results > li").first.get_by_role("link", name="Run a chance baseline")).to_be_visible()
        page.locator("#finder-query").fill("dense cloud")
        page.locator("#finder-results > li").first.get_by_role("link").first.click()
        # This shortcut loads the age archives before rendering the saved comparison.
        expect(page.locator("#deep-result")).to_contain_text("2.7", timeout=15000)
        expect(page.locator("#deep-cloud-scope")).to_contain_text("cloud encounter age comes from a model")
        page.goto(urljoin(base, "guides/"))
        page.locator("#finder-query").fill("qqqzzzz")
        expect(page.locator("#finder-status")).to_contain_text("No matches")
        page.get_by_role("link", name="Lunar libration", exact=True).click()
        expect(page.locator("#libration-status")).to_contain_text("2026-01-03 10:03 UTC")
        expect(page.locator("#libration-status")).to_contain_text("latitude -5.55°")
        page.locator("#libration-full").select_option(index=3)
        expect(page.locator("#libration-status")).to_contain_text("latitude 0.53°")
        page.locator("#libration-year").fill("2024")
        page.locator("#libration-load").click()
        expect(page.locator("#libration-day")).to_have_attribute("max", "365")
        page.goto(urljoin(base, "guides/"))
        page.get_by_role("link", name="overlap walkthrough").click()
        expect(page.get_by_role("heading", name="Find and read an overlap")).to_be_visible()
        page.goto(base)
        expect(page.locator("#quick-result")).to_contain_text("2025-12-21 to 2026-01-03")
        page.locator("#quick-third").select_option("New Moon (ephemeris)")
        expect(page.locator("#quick-constraint")).to_contain_text("eligible window end dates")
        page.locator("#quick-third").select_option("")
        page.locator("#quick-days").fill("0")
        page.locator("#quick-overlap button").click()
        expect(page.locator("#quick-result")).to_contain_text("No match")
        page.locator("#quick-days").fill("20")
        page.locator("#quick-from").fill("2025-12-01")
        page.locator("#quick-overlap button").click()
        page.locator("#quick-open").click()
        expect(page.locator("#event-after")).to_have_value("2025-12-01")
        expect(page.locator("#event-result")).to_contain_text("2025-12-21 to 2026-01-03")
        page.locator("#event-after").fill("2026-01-01")
        expect(page.locator("#event-result")).to_contain_text("No matching window")
        page.goto(urljoin(base, "overlap.html?ocean=m6&modeled=1&after=2018-01-01&before=2020-12-31"
                         "&days=30&event=M6+strong+westward+month&event=June+solstice+%28ephemeris%29"))
        expect(page.locator("#event-result")).to_contain_text("2019-06-21")
        page.locator("#event-certainty").select_option("guaranteed")
        expect(page.locator("#event-result")).to_contain_text("2018-06-30")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        held = []
        archive_url = "**/data/modeled-events.tsv"
        page.route(archive_url, lambda route: held.append(route))
        with page.expect_request(archive_url):
            page.goto(urljoin(base, "overlap.html?modeled=1&after=2000-01-01&before=2026-12-31"
                             "&days=20&event=Earth+perihelion+%28ephemeris%29&event=December+solstice+%28ephemeris%29"),
                      wait_until="domcontentloaded")
        expect(page.locator("#overlap-baseline")).to_be_disabled()
        expect(page.locator("#event-result")).to_have_text("Loading this comparison…")
        held[0].continue_()
        page.unroute(archive_url)
        page.locator("#overlap-baseline").click()
        expect(page.locator("#baseline-result")).to_contain_text("23 of 199")
        page.goto(urljoin(base, "stars.html"))
        expect(page.locator("#stellar-status")).to_contain_text("0.678° (Dubhe and Mizar)")
        expect(page.locator("#stellar-pairs tr")).to_have_count(21)
        page.locator("#stellar-time").press("End")
        expect(page.locator("#stellar-status")).to_contain_text("7.062° (Dubhe and Mizar)")
        page.locator("#stellar-year").fill("0")
        page.locator("#stellar-year").press("Tab")
        expect(page.locator("#stellar-status")).to_contain_text("0.000°")
        page.locator("#stellar-find").click()
        expect(page.locator("#stellar-crossings li")).to_have_count(1)
        page.locator("#stellar-crossings button").click()
        expect(page.locator("#stellar-year")).to_have_value("9792")
        expect(page.locator("#stellar-pairs tr").first).to_contain_text("20.000°")
        page.locator("#stellar-angle").fill("180")
        page.locator("#stellar-find").click()
        expect(page.locator("#stellar-crossing-status")).to_contain_text("No crossing found")
        expect(page.locator("#stellar-crossings li")).to_have_count(0)
        page.goto(urljoin(base, "pole.html#observed-polar-motion"))
        expect(page.locator("#polar-motion-status")).to_contain_text("Load the IERS text file")
        expect(page.locator("#polar-motion-spectrum")).to_be_visible()
        start = date(2000, 1, 1)
        observations = ["# YR MM DD HH MJD x y UT1-UTC dX dY xrt yrt LOD(s)"]
        for offset in range(7305):
            observed = start + timedelta(days=offset)
            annual, chandler = tau * offset / 365, tau * offset / 433
            x = 0.1 * cos(annual) + 0.2 * cos(chandler)
            y = 0.1 * sin(annual) + 0.2 * sin(chandler)
            lod = 0.001 + 0.0002 * cos(tau * offset / 13.66) + 0.0001 * sin(tau * offset / 27.55)
            observations.append(f"{observed:%Y %m %d} 0 {51544 + offset} {x} {y} 0 0 0 0 0 {lod}")
        page.locator("#polar-motion-file").set_input_files({
            "name": "synthetic-c04.txt", "mimeType": "text/plain",
            "buffer": "\n".join(observations).encode(),
        })
        page.locator("#polar-motion-rotation").select_option("1")
        expect(page.locator("#polar-motion-beat")).to_contain_text("about every 6.5 years")
        expect(page.locator("#lod-status")).to_have_text("Fortnightly peak 13.66 days. Monthly peak 27.55 days.")
        expect(page.locator("#lod-spectrum")).to_be_visible()
        expect(page.locator("#polar-motion-path")).to_be_visible()
        page.get_by_text("Compare fitting windows", exact=True).click()
        fits = page.locator("#polar-motion-window-fits tr")
        expect(fits).to_have_count(3)
        expect(fits.nth(1)).to_contain_text("Last 10 years")
        expect(fits.nth(1)).to_contain_text("2010-01-01")
        slider = page.locator("#polar-motion-day")
        expect(slider).to_have_attribute("aria-valuetext", "2019-12-31")
        alignments = page.locator("#polar-motion-alignments")
        latest = alignments.locator("option").nth(1).text_content()
        alignments.select_option(index=1)
        expect(slider).to_have_attribute("aria-valuetext", latest)
        with page.expect_download() as alignment_download:
            page.locator("#polar-motion-export").click()
        with alignment_download.value.path().open(newline="", encoding="utf-8") as csv_file:
            alignments_csv = list(DictReader(csv_file))
        assert alignments_csv[-1]["alignment_date_utc"] == latest
        assert alignments_csv[-1]["rotation_x_toward_y"] == "1"
        assert float(alignments_csv[-1]["separation_mas"]) >= 0
        slider.press("Home")
        expect(slider).to_have_attribute("aria-valuetext", "2000-01-01")
        expect(page.locator("#polar-motion-position")).to_contain_text("2000-01-01")
        expect(page.locator("#polar-motion-position")).to_contain_text("fit separation")
        expect(page.locator("#polar-motion-position")).to_contain_text("days in this interval")
        expect(page.locator("#polar-motion-fit-summary")).to_contain_text("Across 7,305 days")
        expect(page.locator("#polar-motion-alignment-summary")).to_contain_text("Median on all other days")
        with page.expect_download() as event_download:
            page.locator("#polar-motion-overlap-export").click()
        page.goto(urljoin(base, "overlap.html#event-file"))
        page.locator("#event-file").set_input_files(event_download.value.path())
        expect(page.locator("#event-import")).to_contain_text(f"Added {len(alignments_csv)}")
        page.go_back()
        page.locator("#polar-motion-file").set_input_files({
            "name": "synthetic-c04.txt", "mimeType": "text/plain",
            "buffer": "\n".join(observations).encode(),
        })
        page.locator("#polar-motion-rotation").select_option("1")
        page.locator("#polar-motion-compare").click()
        expect(page.locator("#event-import")).to_contain_text("fitted polar dates from this tab")
        expect(page.locator("#event-after")).to_have_value("2000-01-01")
        page.goto(urljoin(base, "compare.html#termination-fit"))
        expect(page.locator("#termination-fit")).to_contain_text("0.827")
        expect(page.locator("#termination-fit")).to_contain_text("94%")
        expect(page.locator("#severity-lows tbody tr")).to_have_count(6)
        expect(page.locator("#severity-lows")).to_contain_text("-130.0")
        page.goto(urljoin(base, "overlap.html?catalog=old&before=2026-12-27"))
        expect(page.locator("#overlap-snapshot")).to_contain_text("different dataset snapshot")
        expect(page.locator("#overlap-share")).to_have_attribute("href", re.compile(f"catalog={snapshot}"))
        share = page.locator("#overlap-share").get_attribute("href")
        page.goto(urljoin(base, share))
        expect(page.locator("#overlap-snapshot")).to_contain_text(snapshot[:12])
        expect(page.locator("#event-result")).to_contain_text("calendar days")
        page.goto(urljoin(base, "overlap.html?event=OMNI+IMF+sector+shift+away+from+Sun"
                              "&event=New+Moon&before=2024-01-12&days=7"))
        expect(page.locator("#event-result")).to_contain_text("2024-01-11")
        page.locator("#event-file").set_input_files({
            "name": "observations.tsv",
            "mimeType": "text/tab-separated-values",
            "buffer": b"event\tdate\tsource\nNew Moon\t2024-01-12\tTest record\n",
        })
        expect(page.locator("#event-import")).to_contain_text("Added 1")
        expect(page.locator("#event-result")).to_contain_text("2024-01-12")
        expected = page.locator("#event-result").text_content()
        with page.expect_download() as download:
            page.locator("#download-overlap-bundle").click()
        artifact = download.value.path()
        saved = json.loads(artifact.read_text(encoding="utf-8"))
        assert saved["snapshot"] == snapshot and saved["customInputs"][0]["name"] == "observations.tsv"
        assert set(saved["credits"]["origins"]) == {"spdf", "usno"}
        tagged = {i for entry in saved["credits"]["datasets"] for a, b in entry["rows"] for i in range(a, b + 1)}
        rows = saved["eventTable"].splitlines()[1:]
        assert {i for i in range(1, len(rows) + 1) if i not in tagged} == {len(rows)}
        assert rows[-1].endswith("Test record")
        page.goto(urljoin(base, "overlap.html"))
        expect(page.locator("#open-overlap-bundle")).to_be_enabled()
        page.locator("#open-overlap-bundle").set_input_files(artifact)
        expect(page.locator("#overlap-bundle-status")).to_contain_text("Replaying")
        expect(page.locator("#event-result")).to_have_text(expected)
        page.locator("#open-overlap-bundle").set_input_files({
            "name": "invalid.json", "mimeType": "application/json", "buffer": b'{"schema":99}',
        })
        expect(page.locator("#overlap-bundle-status")).to_have_text("Invalid CADENCE research bundle.")
        expect(page.locator("#event-result")).to_have_text(expected)
        page.goto(urljoin(base, "galactic.html#published-potentials"))
        expect(page.locator("#potential-position")).to_contain_text("McMillan17")
        expect(page.locator("#potential-events")).to_contain_text("11/11 runs")
        page.locator("#potential-age").evaluate(
            "(slider) => { slider.value = 100; slider.dispatchEvent(new Event('input')); }"
        )
        expect(page.locator("#potential-position")).to_contain_text("100 Ma")
        page.goto(urljoin(base, "deep-time.html"))
        page.locator("#deep-cloud").click()
        expect(page.locator("#deep-result")).to_contain_text("2.7")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2")
        expect(page.locator("#deep-sources")).to_contain_text("Local Lynx")
        expect(page.locator("#deep-sources")).to_contain_text("iron-60")
        page.locator("#deep-cloud-mpt").click()
        expect(page.locator("#deep-result")).to_contain_text("No joint match")
        dilution = page.locator("#cloud-dilution tr").filter(has_text="300 kyr")
        expect(dilution).to_contain_text("13.3%–26.7%")
        page.locator("#cloud-duration").fill("600")
        expect(dilution).to_contain_text("800%")
        page.locator("#cloud-duration").fill("10")
        expect(page.locator("#cloud-crust-results tr")).to_have_count(2)
        expect(page.locator("#cloud-crust-results tr").last).to_contain_text("8.02%–18%")
        browser.close()


class ProjectHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith("/CADENCE/"):
            self.send_error(404)
            return
        self.path = self.path.removeprefix("/CADENCE")
        try:
            super().do_GET()
        except ConnectionError:
            # The browser can cancel asset requests when a smoke check navigates away.
            pass

    def log_message(self, *_args):
        pass


check_pages(ROOT / "dist")
with ThreadingHTTPServer(("127.0.0.1", 0), partial(ProjectHandler, directory=str(ROOT / "dist"))) as server:
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{server.server_port}/CADENCE/"

    def read(path):
        url = urljoin(base, path)
        if not url.startswith(base):
            raise ValueError(f"Path leaves the project prefix: {path}")
        with urlopen(url, timeout=10) as response:
            return response.read()

    try:
        assert b"CADENCE" in read("")
        assert b"overlap-snapshot" in read("overlap.html")
        assert read("cadence.wasm").startswith(b"\x00asm")
        checked_pages = {}
        directory_targets = set()
        for guide in ("guides/index.html", "guides/overlap.html"):
            guide_url = urljoin(base, guide)
            for href in re.findall(r'<a href="([^"]+)"', read(guide).decode("utf-8")):
                target, fragment = urldefrag(urljoin(guide_url, href))
                if not target.startswith(base):
                    continue
                path = urlsplit(target).path.removeprefix("/CADENCE/")
                if not path or ("/" not in path and path.endswith(".html")):
                    directory_targets.add(path or "index.html")
                if target not in checked_pages:
                    checked_pages[target] = read(target).decode("utf-8")
                if fragment:
                    assert f'id="{fragment}"' in checked_pages[target], (guide, href)
        assert {file.name for file in (ROOT / "web").glob("*.html")} <= directory_targets
        potentials = json.loads(read("data/galactic-potentials.json"))
        for orbit in potentials.values():
            assert all(age > 0 for age in orbit["azimuthReturnMyr"])
            for key, ranges in orbit["solarSensitivity"].items():
                assert len(ranges) == len(orbit[key])
                assert all(low <= age <= high and 1 <= count <= 11
                           for age, (low, high, count) in zip(orbit[key], ranges, strict=True))
        manifest = json.loads(read("data/catalog.json"))
        check_sources(manifest)
        expected = manifest.pop("snapshot")
        assert expected == sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()
        for record in manifest["datasets"]:
            name = record["file"]
            data = read(f"data/{name}")
            assert len(data) == record["bytes"] and sha256(data).hexdigest() == record["sha256"], name
            read(urljoin("data/catalog.json", record["source"]))
            read(urljoin("data/catalog.json", record["explorer"]))
        for inputs in ("overlapInputs", "deepTimeInputs"):
            for name, expected_hash in manifest[inputs].items():
                assert sha256(read(name)).hexdigest() == expected_hash, name
        if "--browser" in sys.argv:
            check_browser(base, expected)
        print(f"Checked /CADENCE/ and {len(manifest['datasets'])} dataset records")
    finally:
        server.shutdown()
        thread.join()
