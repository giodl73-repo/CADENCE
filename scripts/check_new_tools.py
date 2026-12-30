"""Browser checks for request IDs 101–200, served at the same prefix as Pages."""
import csv
import json
from io import StringIO
import re
from urllib.parse import parse_qs, urljoin, urlsplit


def check_new_tools(page, base, expect, only=None):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    current = ""

    def visit(view):
        nonlocal current
        current = view
        if view == page.url:
            # Force a fresh document for saved views, even on a fragment-only navigation.
            page.goto("about:blank")
        page.goto(urljoin(base, view))
        for result in page.locator("form[aria-controls]").evaluate_all(
                "forms => forms.map(f => f.getAttribute('aria-controls'))"):
            expect(page.locator("#" + result)).to_be_visible(timeout=60000)
        width_ok()
        if "#" in view:
            page.wait_for_function("""() => {
                const box = document.querySelector('section:target')?.getBoundingClientRect();
                return box && box.top >= -1 && (box.top < 60 || box.bottom <= innerHeight + 1);
            }""")

    def width_ok():
        assert not errors, (current, errors)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), current

    def load_file(selector):
        with page.expect_download() as info:
            page.locator(selector).click()
        return info.value.path().read_text(encoding="utf8")

    def submit(name, target=None):
        page.locator("#" + name + "-form button").first.click()
        expect(page.locator("#" + name + "-results")).to_be_visible(timeout=60000)
        assert urlsplit(page.url).fragment == (target or name), (name, page.url)
        width_ok()

    def includes(selector, part):
        expect(page.locator(selector)).to_contain_text(part, timeout=15000)

    if not only or "planet-groups" in only:
        visit("planet-groups.html?from=2040&years=1&step=6")
        includes("#lineup-summary", "9.28°")
        includes("#claim", "127.59°")
        assert page.locator("#crossings tr").count() == 3
        assert page.locator("#contacts-rows tr").count() == 16
        page.locator("[name=calendar]").select_option("Gregorian")
        submit("pleiades")
        includes("#claim", "132.55")
        page.locator("[name=span]").fill("1")
        submit("lineup")
        includes("#lineup-summary", "0 qualifying")
        # Supersede a long search before it finishes. A stale result must not win.
        page.locator("[name=years]").fill("50")
        page.locator("#lineup-form button").click()
        page.locator("[name=span]").fill("40")
        expect(page.locator("#lineup-results")).to_be_hidden()
        includes("#lineup-form [role=status]", "Calculate to update")
        print("Checked planet lineups, 756 calendars, Mars crossings and Jupiter contacts")

    if not only or "mars-star" in only:
        original = page.viewport_size
        page.set_viewport_size({"width": 320, "height": 850})
        visit("planet-groups.html#mars-star")
        includes("#mars-count", "85 crossings")
        expect(page.locator("#mars-pattern b")).to_have_text(["8", "7", "7", "8", "7"])
        includes("#mars-span", "1877-05-23 to 1956-05-22")
        page.locator("#mars-index").fill("6")
        includes("#mars-span", "1956-05-22 to 2035-05-20")
        saved = page.locator("#mars-share").get_attribute("href")
        visit(saved)
        expect(page.locator("#mars-index")).to_have_value("6")
        page.locator("#mars-comparison summary").click()
        page.locator("#mars-list summary").click()
        expect(page.locator("#mars-controls tr")).to_have_count(9)
        expect(page.locator("#mars-table tr.mars-mark")).to_have_count(11)
        width_ok()
        csv_rows = list(csv.DictReader(StringIO(load_file("#mars-csv"))))
        assert len(csv_rows) == 85 and sum(r["classification"] == "Marked" for r in csv_rows) == 11
        tsv = load_file("#mars-short")
        assert len(tsv.splitlines()) == 12 and "2003-06-03" in tsv
        links = [page.locator(sel).get_attribute("href") for sel in ["#mars-open", "#mars-marked"]]
        includes("#mars-motion", "0 of 85")
        expect(page.locator("#mars-with option")).to_have_count(69)
        page.locator("#mars-extra").select_option(page.locator("#mars-with").input_value())
        includes("#mars-coverage", "two different")
        expect(page.locator("#mars-links")).to_be_hidden()
        page.locator("#mars-three").click()
        includes("#mars-coverage", "Mercury greatest eastern")
        page.locator("#mars-days").fill("5")
        visit(page.locator("#mars-share").get_attribute("href"))
        expect(page.locator("#mars-days")).to_have_value("5")
        third = page.locator("#mars-open").get_attribute("href")
        assert "modeled=1" in third and "deep=1" in third and "catalog=" in third
        page.locator("#mars-clear").click()
        page.locator("[name=marsEra]").select_option("later")
        submit("mars", "mars-star")
        includes("#mars-score", "4 of 44")
        includes("#mars-score", "0 of 39")
        page.locator("#mars-hit").click()
        includes("#mars-span", "Match.")
        page.locator("#mars-miss").click()
        expect(page.locator("#mars-span")).not_to_contain_text("Match.")
        page.locator("[name=marsBand]").select_option("wide")
        page.locator("[name=marsLoop]").select_option("middle")
        submit("mars", "mars-star")
        includes("#mars-score", "26 of 50")
        page.locator("[name=marsEra]").select_option("reported")
        page.locator("[name=marsStar]").select_option("26451")
        page.locator("[name=marsBand]").select_option("date")
        page.locator("[name=marsLoop]").select_option("all")
        submit("mars", "mars-star")
        expect(page.locator("#mars-view")).to_be_hidden()
        includes("#mars-score", "six marked gaps")
        page.set_viewport_size(original)
        page.goto(urljoin(base, third))
        includes("#event-result", "2026-02-17 to 2026-02-22")
        includes("#event-match", "Mercury greatest eastern")
        page.locator("#event-window").fill("4")
        includes("#event-result", "No matching window")
        page.locator("#event-window").fill("6")
        page.locator("#previous-overlap").click()
        includes("#event-result", "1981-01-29 to 1981-02-04")
        for link, answer in zip(links, ("2026-02-17 to 2026-02-22", "2003-05-31 to 2003-06-03"), strict=True):
            page.goto(urljoin(base, link))
            includes("#event-result", answer)
            includes("#event-import", "on the TDB clock")
            includes("#selection-credits", "XHIP")
            includes("#selection-credits", "JPL")
            width_ok()
        shared = page.locator("#overlap-share").get_attribute("href")
        page.goto(urljoin(base, shared))
        includes("#event-result", "2003-05-31 to 2003-06-03")
        bundle = load_file("#download-overlap-bundle")
        assert set(json.loads(bundle)["credits"]["origins"]) == {"jpl", "xhip", "eclipses"}
        page.goto(urljoin(base, "overlap.html"))
        expect(page.locator("#download-overlap-bundle")).to_be_enabled(timeout=20000)
        page.locator("#open-overlap-bundle").set_input_files({
            "name": "mars.json", "mimeType": "application/json", "buffer": bundle.encode()})
        includes("#event-result", "2003-05-31 to 2003-06-03")
        again = json.loads(load_file("#download-overlap-bundle"))
        assert again["credits"] == json.loads(bundle)["credits"]
        page.goto(urljoin(base, links[0].replace("marsStar=107556", "marsStar=unknown")))
        includes("#archive-warning", "Check the star")
        includes("#event-result", "No records loaded")
        print("Checked Mars gap rules, saved marks, outside years, CSV, TSV, eclipse transfer and bundle replay")

    if not only or "sky-calendar" in only:
        viewport = page.viewport_size
        page.set_viewport_size({"width": 320, "height": 800})
        visit("sky-calendar.html#annual")
        page.set_viewport_size(viewport)
        includes("#sky-status", "above horizon all day")
        includes("#matches-rows", "2025-03-20 09:14")
        includes("#milky-summary", "267 of 365")
        includes("#extremes", "06-04")
        moon = list(csv.DictReader(StringIO(load_file("#lunar-csv"))))
        assert len(moon) == 31 and moon[19]["Local_date"] == "2025-01-20"
        assert moon[19]["Rise_count"] == "0" and not moon[19]["Rise_local"]
        page.locator("#sky-minute").press("ArrowRight")
        includes("#sky-position", "00:01")
        assert urlsplit(page.url).fragment == "day"
        page.locator("#sky-minute-play").click()
        expect(page.locator("#sky-minute")).not_to_have_value("1")
        page.locator("#sky-minute-play").click()
        page.locator("[name=lock]").select_option("Sunset")
        submit("day")
        includes("#sky-status", "No sunset")
        assert page.locator("#objects tr").count() == 0
        page.locator("#following").click()
        includes("#sky-status", "2025-06-22")
        page.locator("[name=latitude]").fill("51.5074")
        submit("day")
        assert page.locator("#objects tr").count() == 8
        page.locator("#previous").click()
        includes("#sky-status", "Sunset")
        assert "date=2025-06-21" in page.url and "lock=Sunset" in page.url
        width_ok()
        print("Checked polar path, daily locks, Sun matches, moonrise CSV and annual sky limits")

    if not only or "eclipse-records" in only:
        visit("eclipse-records.html?mode=Site&latitude=32.78&longitude=-96.8&first=2024&last=2024")
        includes("#count-summary", "224 solar and 228 lunar")
        includes("#rank-summary", "Rank 1 of 85")
        includes("#calendar-rows", "18:43")
        text = load_file("#calendar-ics")
        assert text.count("BEGIN:VEVENT") == 1 and "DTSTART:20240408T184300Z" in text
        page.locator("[name=mode]").select_option("World")
        submit("calendar")
        text = load_file("#calendar-ics")
        assert text.count("BEGIN:VEVENT") == 2 and "SUMMARY:Global" in text
        page.locator("[name=choice]").select_option("2023-10-28")
        submit("rank")
        includes("#rank-summary", "did not reach")
        page.locator("[name=interval]").select_option("umbra")
        submit("rank")
        includes("#rank-summary", "77.4 minutes")
        print("Checked eclipse counts, missing contacts, lunar ranks and site/global calendar files")

    if not only or "orientation" in only:
        visit("orientation.html?firstEpoch=1900&lastEpoch=2100&star=Vega")
        includes("#torque-summary", "15.949")
        includes("#trail-summary", "-1.410")
        includes("#pole-current", "23.439")
        page.locator("#epoch").press("ArrowRight")
        includes("#pole-current", "2025")
        page.locator("[name=ecc]").fill("0")
        submit("torque")
        includes("#rate-rows", "2.00")
        page.locator("[name=begin]").fill("1990-01-01")
        page.locator("[name=end]").fill("2035-12-31")
        submit("nutation")
        includes("#nutation-summary", "2.748")
        includes("#pole-diff", "1.104")
        page.locator("[name=component]").select_option("epsilon")
        submit("nutation")
        includes("#nutation-summary", "0.861")
        assert len(load_file("#nutation-csv").splitlines()) == 16802
        print("Checked pole paths, solar torque in WASM, fixed stars and both nutation components")

    if not only or "ocean-rhythms" in only:
        visit("ocean-rhythms.html")
        includes("#perigee-summary", "167 of 742")
        includes("#gauge-groups", "3.406 m")
        includes("#rose-summary", "1116 of 1116")
        includes("#rmm-check", "18,552")
        includes("#rmm-summary", "Phase 1")
        page.locator("[name=x]").fill("0")
        page.locator("[name=y]").fill("0")
        submit("rmm")
        includes("#rmm-summary", "undefined")
        page.locator("#latitude").press("End")
        includes("#equilibrium-summary", "range 0.00 cm")
        page.locator("[name=month]").select_option("9")
        page.locator("[name=year]").select_option("2019")
        submit("rose")
        includes("#rose-summary", "No observations")
        page.locator("[name=hours]").fill("24")
        submit("perigee")
        includes("#perigee-summary", "115 of 742")
        assert len(load_file("#perigee-csv").splitlines()) == 743
        print("Checked perigee pairing, gauge values, MJO boundaries, equilibrium tides and empty rose bins")

    if not only or "climate-records" in only:
        visit("climate-records.html#timeline")
        slider = page.locator("#time-point")
        expect(slider).to_have_attribute("max", "1250")
        slider.press("Home")
        slider.press("ArrowRight")
        includes("#inspection", "1997.5 ka BP")
        assert parse_qs(urlsplit(page.url).query)["age"] == ["1997.5"]
        visit(page.url)
        expect(slider).to_have_attribute("aria-valuetext", "1997.5 ka BP")
        for chart in ["#isotope", "#orbit"]:
            page.locator(chart).click(position={"x": 4, "y": 80})
            includes("#inspection", "2000 ka BP")
            page.locator(chart).click()
            assert 970 < float(parse_qs(urlsplit(page.url).query)["age"][0]) < 1150
        visit("climate-records.html?near=1200&far=2000")
        includes("#fits", "42.67%")
        page.locator("#time-point").press("End")
        includes("#inspection", "1200 ka BP")
        page.locator("[name=near]").fill("0")
        page.locator("[name=far]").fill("800")
        page.locator("[name=field]").select_option("june")
        submit("timeline")
        includes("#fits", "36.81%")
        includes("#inspection", "800 ka BP")
        assert parse_qs(urlsplit(page.url).query)["age"] == ["800"]
        assert len(load_file("#climate-csv").splitlines()) == 702
        includes("#temperature-summary", "-7.41")
        page.locator("[name=record]").select_option("greenland")
        page.locator("[name=older]").fill("115")
        submit("temperature")
        includes("#temperature-rule", "NGRIP")
        includes("#rate-rows", "0.178")
        page.locator("[name=window]").select_option("800")
        submit("rates")
        includes("#rate-rows", "-0.021")
        includes("#latitude-bands", "-9.2 to 14.5")
        includes("#carbon-summary", "430.51")
        print("Checked ice and orbit fits, age cursor, temperature records, warming, insolation and CO2")

    if not only or "activity" in only:
        visit("activity.html")
        includes("#radiant-count", "21 of 96")
        includes("#radiant-status", "39.5°")
        assert len(load_file("#radiant-csv").splitlines()) == 97
        page.locator("[name=latitude]").fill("-34")
        submit("radiant")
        includes("#radiant-count", "0 of 96")
        includes("#retained", "30.5%")
        includes("#retained", "8.9%")
        page.locator("[name=shower]").select_option("Perseids")
        submit("shower")
        includes("#retained", "day +1 unavailable, day +2 unavailable")
        page.locator("#rotation").press("End")
        includes("#sunspot-status", "2181")
        assert len(load_file("#sunspots-csv").splitlines()) == 1908
        page.locator("[name=section]").select_option("3")
        submit("reversal")
        includes("#width", "0.61 kyr")
        includes("#virtual-result", "81.82")
        page.locator("[name=decl]").fill("0")
        submit("pole")
        includes("#virtual-result", "89.47")
        print("Checked radiant map, missing shower exposure, sunspot belts, switch and pole directions")

    if not only or "galactic-frames" in only:
        visit("galactic-frames.html#directions")
        includes("#track-rows", "2.64")
        includes("#track-time", "Galactic center at origin")
        includes("#pole-result", "60.189°")
        includes("#spin-range", "801 of 801")
        page.locator("#epoch").press("End")
        includes("#pole-result", "6.73°")
        page.locator("[name=span]").select_option("near")
        submit("orbits")
        page.locator("#center").select_option("sun")
        page.locator("#highlight").select_option("Sirius")
        page.locator("#position-play").click()
        page.wait_for_function("() => document.querySelector('#position').valueAsNumber > 0")
        page.locator("#position-play").click()
        saved = page.locator("#position").input_value()
        assert parse_qs(urlsplit(page.url).query)["position"] == [saved]
        assert urlsplit(page.url).fragment == "orbits"
        visit(page.url)
        expect(page.locator("#position")).to_have_value(saved)
        includes("#track-time", "Sirius · Sun-centered")
        page.locator("#position").press("Home")
        includes("#track-time", "500 kyr before J1991.25 · Sirius · Sun-centered")
        page.locator("#present").click()
        includes("#track-time", "At J1991.25")
        includes("#momentum", "-1994.8")
        includes("#turn-rows", "216.95")
        assert len(load_file("#track-csv").splitlines()) == 5006
        page.locator("[name=begin]").fill("1950")
        page.locator("[name=end]").fill("2000")
        submit("directions")
        includes("#spin-range", "3 of 3")
        assert len(load_file("#angle-csv").splitlines()) == 4
        print("Checked Galactic camera, shared distances, orientation ranges and rotation periods")

    if not only or "light-curves" in only:
        visit("light-curves.html#transits")
        includes("#minimum-result", "9 predicted")
        includes("#minimum-rows", "2026-12-29 20:44")
        page.locator("[name=minDepth]").fill("2")
        submit("minima")
        includes("#minimum-result", "3 predicted")
        assert len(load_file("#minima-csv").splitlines()) == 4
        includes("#lpv-rows", "2027-06-28")
        page.locator("[name=recent]").fill("2026-12-21")
        submit("variables")
        includes("#lpv-rows", "2027-08-08")
        includes("#alias-result", "12,785")
        includes("#score-rows", "91.16%")
        page.locator("[name=mask]").select_option("night")
        submit("fold")
        includes("#window-result", "0.810074")
        assert len(load_file("#fold-csv").splitlines()) == 3210
        includes("#delay-result", "-0.151")
        page.locator("[name=change]").fill("3")
        submit("timing")
        includes("#delay-result", "2.864")
        includes("#dip-rows", "2039.0")
        page.locator("[name=factor]").select_option("0.5")
        submit("transits")
        includes("#dip-rows", "27.5")
        includes("#chance-result", "33.73%")
        page.locator("[name=inclination]").fill("20")
        submit("chance")
        includes("#chance-result", "misses")
        includes("#arrival-result", "-92.035")
        page.locator("#sample").press("End")
        includes("#arrival-result", "2026-01-01")
        assert len(load_file("#pulse-csv").splitlines()) == 367
        print("Checked stellar observing windows, folds, template shifts, Kepler-18 dips and pulse timing")

    if not only or "historical-sky" in only:
        visit("historical-sky.html")
        includes("#path-rows", "Auriga")
        assert page.locator("#path-rows tr").count() == 8
        includes("#path-notes", "15 named regions")
        page.locator("#world").select_option("Earth")
        includes("#path-notes", "13 named regions")
        page.locator("#orbit").press("End")
        includes("#solar-location", "2000-12-31")
        includes("#sight-count", "9 of 321")
        includes("#sight-position", "109.94°")
        includes("#solstice-check", "below")
        page.locator("[name=width]").fill("1")
        submit("survey")
        includes("#sight-count", "52 of 321")
        assert len(load_file("#sight-csv").splitlines()) == 322
        includes("#jump-result", "355 days")
        includes("#jump-result", "15.34°")
        includes("#jump-result", "0.31°")
        includes("#round-trip", "Gregorian 1582-10-14")
        assert '"julianDate": 2299160' in load_file("#date-file")
        page.locator("[name=y]").fill("0")
        submit("dates")
        includes("#round-trip", "0000-10-04")
        print("Checked constellation paths, solstice test with proper motion, Julian dates, time offsets and year zero")

    if not only or "fallback" in only:
        page.route("**/cadence.wasm", lambda route: route.abort())
        page.goto(urljoin(base, "historical-sky.html#survey"))
        includes("#survey-form [role=status]", "Could not load")
        expect(page.locator("#survey-results")).to_be_hidden()
        includes("#round-trip", "Gregorian 1582-10-14")
        page.unroute("**/cadence.wasm")
        page.goto(urljoin(base, "light-curves.html?mask=unknown"))
        includes("#fold-form [role=status]", "unknown option")
        expect(page.locator("#fold-results")).to_be_hidden()
        page.locator("[name=mask]").select_option("all")
        submit("fold")
        includes("#alias-result", "12,785")
        print("Checked WASM failure isolation, bad shared options and recovery")

    width_ok()
