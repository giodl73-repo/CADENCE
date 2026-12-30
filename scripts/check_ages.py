"""Exercise age filtering, joint searches and offline replay under the Pages prefix."""
from csv import DictReader
import json
from urllib.parse import parse_qs, urljoin, urlsplit


def check_age_browser(browser, base, expect, snapshot):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    ages = urljoin(base, "sources/ages.html")
    explorer = urljoin(base, "deep-time.html")
    result = page.locator("#deep-result")
    threshold = page.locator("#deep-threshold")

    def width_ok():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), page.url

    def save():
        with page.expect_download() as download:
            page.locator("#download-deep-bundle").click()
        return json.loads(download.value.path().read_bytes())

    def upload(selector, data, filename):
        page.locator(selector).set_input_files({
            "name": filename, "mimeType": "application/octet-stream", "buffer": data.encode(),
        })

    def replay(bundle):
        upload("#open-deep-bundle", json.dumps(bundle), "replay.json")

    page.goto(urljoin(base, "sources/"))
    page.locator("#ages-link").click()
    expect(page.locator("#source-count")).to_have_text("47 of 47 age series")
    expect(page.locator("#age-scale")).to_have_text("Maximum span of 0 years.")
    width_ok()
    page.locator("#source-query").fill("iron-60")
    expect(page.locator("#series-list article:visible")).to_have_count(1)
    for value, expected in [("2.7", 1), ("5", 0), ("6.5", 1)]:
        page.locator("#source-age").fill(value)
        expect(page.locator("#series-list article:visible")).to_have_count(expected)
    page.locator("#age-iron60 input").check()
    page.locator("#source-age").fill("0.0000003")
    expect(page.locator("#source-age")).to_have_attribute("aria-invalid", "true")
    page.locator("#reset-filters").click()
    page.locator("#source-topic").select_option("Glaciation")
    page.locator("#age-northernIce input").check()
    page.locator("#age-older").fill("3")
    page.locator("#age-rule").select_option("guaranteed")
    expect(page.locator("#coverage-warning")).to_contain_text("iron-60")
    page.reload()
    expect(page.locator("#source-topic")).to_have_value("Glaciation")
    expect(page.locator("#series-list input:checked")).to_have_count(2)
    expect(page.locator("#age-rule")).to_have_value("guaranteed")
    page.locator("#age-older").fill("-1")
    expect(page.locator("#compare-open")).to_be_disabled()
    page.locator("#chosen-series button").first.click()
    expect(page.locator("#series-list input:checked")).to_have_count(1)
    page.locator("#reset-filters").click()
    page.locator("#age-lgm .source-links a").click()
    expect(page.locator(".origin:target")).to_contain_text("The Last Glacial Maximum")
    page.goto(ages + "?example=ice#comparison")
    expect(page.locator("#compare-open")).to_be_in_viewport()
    expect(page.locator("#series-list input:checked")).to_have_count(3)
    expect(page.locator("#age-width")).to_have_value("0.003")
    page.goto(ages + "?catalog=previous&event=unknown")
    expect(page.locator("#catalog-change")).to_be_visible()
    expect(page.locator("#selection-status")).to_contain_text("unavailable")
    page.goto(explorer + "?example=cycles#deep-offsets")
    expect(page.locator("#deep-offset-result")).to_be_in_viewport()
    expect(page.locator("#deep-offset-series")).to_have_value("lr04High")
    width_ok()

    cases = [
        ("ice", 320, "0.01895 Ma", "2,950 years"),
        ("cycles", 390, "0.10995 Ma", "4,950 years"),
        ("terminations", 390, "0.12595 Ma", "1,850 years"),
        ("sunlight", 320, "0.0111 Ma", "850 years"),
        ("caloric", 320, "0.12595 Ma", "1,850 years"),
        ("caves", 320, "No joint match", "5,298 years"),
        ("archives", 1280, "No joint match", "5,400 years"),
        ("cloud", 768, "2.7 Ma", "0 years"),
        ("cloud-mpt", 390, "No joint match", "750,000 years"),
        ("earth", 1280, "65.98 Ma", "0 years"),
        ("galactic", 390, "5 of 27", "2,000,000 years"),
    ]
    for key, width, answer, minimum in cases:
        page.set_viewport_size({"width": width, "height": 844})
        page.goto(ages)
        page.locator(f'[data-example="{key}"]').click()
        width_ok()
        page.locator("#compare-open").click()
        # A new document loads and verifies the full archive on first use.
        expect(result).to_contain_text(answer, timeout=15000)
        expect(threshold).to_contain_text(minimum)
        assert parse_qs(urlsplit(page.url).query)["catalog"] == [snapshot]
        assert page.url.startswith(explorer)
        width_ok()
        expect(page.locator("#deep-chart")).to_be_visible()
        page.locator("#deep-shift").click()
        expect(page.locator("#deep-baseline")).to_contain_text("accepted shifts")
        bundle = save()
        assert bundle["credits"]["snapshot"] == snapshot
        assert bundle["baseline"]["accepted"] > 0
        if key == "sunlight":
            measure = page.locator("#deep-solar-measure")
            expect(measure).to_have_value("juneFluxHigh")
            expect(page.locator("#deep-onset-result")).to_contain_text("5 of 6 published ranges fit. 3 of 6 central ages fit.")
            assert bundle["result"]["chronology"]["scan"][5]["matches"] == 5967
            assert set(bundle["credits"]["origins"]) == {"la04", "hobart2023"}
            for value, count in [("summerTotalHigh", 3), ("brightDaysHigh", 6),
                                 ("caloricSummerHigh", 4), ("caloricSummerLow", 5),
                                 ("summerExcessHigh", 5), ("brightEnergyHigh", 3)]:
                measure.select_option(value)
                expect(page.locator("#deep-onset-result")).to_contain_text(f"{count} of 6 published ranges")
                width_ok()
            page.locator("#deep-onset-switch").click()
            expect(measure).to_have_value("brightEnergyHigh")
            measure.select_option("precessionLow")
            expect(page.locator("#deep-onset-rows li")).to_have_count(9)
            expect(page.locator("#deep-onset-result")).to_contain_text("3 of 9 published ranges")
            width_ok()
        if key == "caloric":
            expect(page.locator("#deep-onset-result")).to_contain_text("2 of 6 published ranges fit")
            expect(page.locator("#deep-limits")).to_contain_text("same La2004")
            expect(page.locator("#deep-trials")).to_be_hidden()
            assert bundle["result"]["chronology"]["distribution"] == [21, 505, 474, 0, 0, 0, 0]
            page.locator("#deep-omissions > summary").click()
            omit = page.locator("#deep-omit-rows")
            expect(omit.locator(".omit-count")).to_have_text(["2 of 6", "2 of 6", "3 of 6 (+1)", "4 of 6 (+2)"])
            expect(omit.locator(".omit-min")).to_have_text(["1,850 yr", "1,850 yr", "1,750 yr", "850 yr"])
            omit.locator("details summary").last.click()
            expect(omit.locator("details").last).to_contain_text("TIII onset")
            width_ok()
            with page.expect_download() as transfer:
                page.locator("#deep-omit-csv").click()
            leave_out = list(DictReader(transfer.value.path().read_text(encoding="utf-8").splitlines()))
            assert leave_out[-1]["added_eligible_record_numbers"] == "1|3"
            assert leave_out[-1]["snapshot"] == snapshot
            page.locator("#deep-omit-target").select_option("caloricSummerHigh")
            expect(omit.locator(".omit-count").first).to_have_text("2 of 25")
            page.locator("#deep-omit-share").click()
            expect(page.locator("#deep-omit-target")).to_have_value("caloricSummerHigh")
            expect(page.locator("#deep-omissions:target")).to_be_visible()
            page.locator("#deep-omit-target").select_option("terminationFull")
            omit.locator("button").last.click()
            expect(page.locator("#deep-onset-result")).to_contain_text("4 of 6 published ranges")
            expect(threshold).to_contain_text("850 years")
        if key == "terminations":
            expect(page.locator("#deep-onset-result")).to_contain_text("2 of 6 published ranges fit. 1 of 6 central ages fit.")
            expect(page.locator("#deep-onset-result")).to_contain_text("979 of 1,000")
            expect(page.locator("#deep-onset-rows li")).to_have_count(6)
            assert set(bundle["credits"]["origins"]) == {"la04", "hobart2023"}
            assert bundle["result"]["chronology"]["distribution"] == [21, 505, 474, 0, 0, 0, 0]
            page.locator("#deep-lags summary").click()
            lag = page.locator("#deep-lag")
            reading = page.locator("#deep-lag-reading")
            expect(reading).to_contain_text("1,453 of 6,000")
            expect(page.locator("#deep-lag-scores")).to_contain_text("89,654 of 485,293")
            expect(page.locator("#deep-lag-scores")).to_contain_text("2,321 of 485,293")
            assert bundle["result"]["chronology"]["control"]["atBest"] == 2321
            with page.expect_download() as download:
                page.locator("#deep-lag-download").click()
            scan = list(DictReader(download.value.path().read_text(encoding="utf-8").splitlines()))
            assert len(scan) == 21 and scan[5]["onset_lag_years_positive_later"] == "-5000"
            assert scan[5]["best_in_scan"] == "true" and scan[5]["fits"] == "3829"
            assert scan[5]["rotations_ge_scan_maximum"] == "2321" and scan[5]["catalog"] == snapshot
            lag.fill("-5")
            expect(reading).to_contain_text("3,829 of 6,000")
            lag.fill("5")
            expect(reading).to_contain_text("44 of 6,000")
            page.locator("#deep-lag-reset").click()
            expect(lag).to_have_value("0")
            width_ok()
            with page.expect_download() as download:
                page.locator("#deep-onset-download").click()
            rows = list(DictReader(download.value.path().read_text(encoding="utf-8").splitlines()))
            assert len(rows) == 1000 and all(int(r["eligible"]) == 6 for r in rows)
            assert sum(int(r["TII_fit"]) for r in rows) == 495
            assert sum(int(r["TIV_fit"]) for r in rows) == 958
            page.locator("#deep-onset-switch").click()
            expect(page.locator("#deep-onset-rows li")).to_have_count(9)
            expect(page.locator("#deep-onset-result")).to_contain_text("991 of 1,000")
            assert save()["result"]["chronology"]["distribution"] == [9, 318, 500, 173, 0, 0, 0, 0, 0, 0]
            width_ok()
        if key == "caves":
            expect(page.locator("#deep-archives-summary")).to_contain_text("298 years more")
            expect(page.locator("#deep-archives-rows li.fits")).to_have_count(3)
            expect(page.locator("#deep-archives-rows .outside")).to_have_text("All together5,298 years · too long")
            assert bundle["offsets"]["id"] == "dh2Low"
            assert set(bundle["credits"]["origins"]) == {"la04", "cheng2016", "wendt2025"}
            page.locator("#deep-direction-title").click()
            expect(page.locator("#deep-direction-result")).to_contain_text("1 of 32 choices")
            expect(page.locator("#deep-direction-counts")).to_contain_text("97,410 of 545,755")
            expect(page.locator("#deep-direction-rows tr")).to_have_count(32)
            first = page.locator("#deep-direction-rows tr").first
            expect(first.locator("td").first).to_have_attribute("data-field", "Precession")
            assert first.evaluate("row => row.scrollWidth <= row.clientWidth + 1")
            assert first.evaluate("row => [...row.cells].every(c => c.scrollWidth <= c.clientWidth + 1)")
            width_ok()
            with page.expect_download() as table:
                page.locator("#deep-direction-download").click()
            lines = list(DictReader(table.value.path().read_text(encoding="utf-8").splitlines()))
            assert len(lines) == 32 and lines[0]["catalog"] == snapshot
            assert lines[0]["min_span_years"] == "1000" and lines[0]["dh2_offsets_matching_best"] == "97410"
            assert lines[1]["selected"] == "true" and lines[1]["min_span_years"] == "5298"
            first.get_by_role("button").click()
            expect(threshold).to_contain_text("1,000 years")
            expect(page.locator("#deep-evidence")).to_contain_text("312,584 yr BP")
            page.goto(urljoin(base, lines[0]["relative_link"]))
            expect(page.locator("#deep-direction-download")).to_be_in_viewport()
            expect(page.locator("#deep-direction-rows tr[aria-current]")).to_contain_text("311.95")
            expect(threshold).to_contain_text("1,000 years")
            page.locator("#deep-caves").click()
            page.locator("#deep-bounds-link").click()
            expect(page.locator("#deep-other-bounds")).to_contain_text("4,465 years")
            page.locator("#deep-swap-bounds").click()
            expect(result).to_contain_text("110.4 ka")
            expect(page.locator("#deep-offset-series")).to_have_value("dh2LowBounds")
            expect(page.locator("#deep-offset-result")).to_contain_text("169,794 of 478,313")
            expect(page.locator("#deep-evidence")).to_contain_text("109,998 yr BP")
            expect(page.locator("#deep-archives-rows .fits")).to_have_count(4)
            expect(page.locator("#deep-direction-result")).to_contain_text("2 of 32 choices")
            page.locator("#deep-rule").select_option("guaranteed")
            expect(threshold).to_contain_text("7,889 years")
            expect(page.locator("#deep-direction-result")).to_contain_text("0 of 32 choices")
            page.locator("#deep-swap-bounds").click()
            expect(threshold).to_contain_text("7,056 years")
            width_ok()
        if key == "archives":
            expect(page.locator("#deep-archives-rows li")).to_have_count(5)
            page.locator("#deep-direction-title").click()
            expect(page.locator("#deep-direction-result")).to_contain_text("0 of 64 choices")
            expect(page.locator("#deep-direction-rows tr")).to_have_count(64)
            page.locator("#deep-swap-ages").click()
            expect(threshold).to_contain_text("5,298 years")
            page.locator("#deep-offset-series").select_option("dh2Low")
            page.locator("#deep-swap-bounds").click()
            expect(threshold).to_contain_text("4,465 years")
            assert "move=dh2LowBounds" in page.locator("#deep-share").get_attribute("href")
            page.goto(urljoin(explorer, page.locator("#deep-share").get_attribute("href")))
            expect(page.locator("#deep-offset-series")).to_have_value("dh2LowBounds")
            expect(page.locator("#deep-evidence")).to_contain_text("113.02 ka BP")
            expect(result).to_contain_text("6 selected series")
            assert set(save()["credits"]["origins"]) == {"la04", "lr04Untuned", "cheng2016", "wendt2025"}
        if key == "cycles":
            expect(page.locator("#deep-offset-result")).to_contain_text("179,018 of 751,001 usable offsets (23.8%)")
            expect(page.locator("#deep-offset-bars .observed")).to_contain_text("1 match")
            assert bundle["offsets"]["id"] == "lr04High"
            page.locator("#deep-offset-series").select_option("tiltLow")
            assert save()["offsets"]["id"] == "tiltLow"
            assert "move=tiltLow" in page.locator("#deep-share").get_attribute("href")
            page.locator("#deep-offset-series").select_option("lr04High")
            expect(page.locator("#deep-counts tr").last).to_contain_text("1 / 19")
            expect(page.locator("#deep-alternate")).to_contain_text("2,000 years")
            page.get_by_role("button", name="Use sedimentation ages").click()
            expect(page.locator("#deep-offset-result")).to_contain_text("182,877 of 751,941 usable offsets (24.3%)")
            expect(page.locator("#deep-evidence")).to_contain_text("untuned age 113.02 ka BP")
            expect(threshold).to_contain_text("2,000 years")
            assert set(save()["credits"]["origins"]) == {"la04", "lr04Untuned"}
            page.goto(urljoin(explorer, page.locator("#deep-share").get_attribute("href")))
            expect(page.locator("#deep-alternate")).to_contain_text("4,950 years")
            page.get_by_role("button", name="Use orbitally tuned ages").click()
            expect(threshold).to_contain_text("4,950 years")
            page.locator("#deep-spans").get_by_role("button", name="2,500 years").click()
            expect(result).to_contain_text("No joint match")
            expect(page.locator("#deep-offset-result")).to_contain_text("produce at least one match")
            page.locator("#deep-width").fill("0.015")
            expect(page.locator("#deep-counts tr").last.locator(".current-span")).to_have_text("4 / 19")
            before_zoom = save()
            page.locator("#deep-zoom").click()
            expect(page.locator("#deep-band-status")).to_contain_text("Search and totals unchanged")
            expect(page.locator("#deep-next")).to_be_disabled()
            page.locator("#deep-previous").click()
            expect(page.locator("#deep-band-status")).to_contain_text("Band 2")
            expect(page.locator("#deep-matches button").nth(1)).to_have_attribute("aria-pressed", "true")
            assert save() == before_zoom
            page.locator("#deep-next").click()
            page.locator("#deep-zoom").click()
            expect(page.locator("#deep-zoom")).to_have_attribute("aria-pressed", "false")
            width_ok()
            page.goto(explorer + "?example=cycles#deep-findings")
            expect(result).to_contain_text(answer)
        if key == "ice":
            assert set(bundle["credits"]["origins"]) == {"clarkLgm", "lr04", "la04"}
            expect(page.locator("#deep-limits")).to_contain_text("orbitally tuned")
            page.locator("#deep-use-minimum").click()
            expect(page.locator("#deep-width")).to_have_value("0.00295")
            expect(result).to_contain_text("0.019 Ma")
            page.locator("#deep-width").fill("0.002949")
            expect(result).to_contain_text("No joint match")
            page.locator("#deep-rule").select_option("guaranteed")
            expect(threshold).to_contain_text("9,500 years")
            page.locator("#deep-use-minimum").click()
            expect(result).to_contain_text("0.017 Ma")
            page.locator("#deep-width").fill("0.0000009")
            expect(result).to_contain_text("whole years")
            expect(page.locator("#download-deep-bundle")).to_be_disabled()
            page.locator("#deep-width").fill("0.01")
            page.locator("#deep-rule").select_option("possible")
            page.locator("#deep-younger").fill("0.019")
            expect(page.locator("#deep-evidence")).to_contain_text("0.019–0.017 Ma")
            expect(page.locator("#deep-evidence")).to_contain_text("inside search bounds")
            page.goto(urljoin(explorer, page.locator("#deep-share").get_attribute("href")))
            expect(result).to_contain_text("0.019 Ma")
            expect(page.locator("#deep-younger")).to_have_value("0.019")
        if key == "galactic":
            assert len(bundle["variants"]) == 27
            assert "offsets" not in bundle
            expect(page.locator("#deep-offsets")).to_be_hidden()
            page.locator("#deep-matches button").last.click()
            expect(page.locator("#deep-evidence")).to_contain_text("Example variant")
        replay(bundle)
        expect(page.locator("#deep-bundle-status")).to_contain_text("reproduce the saved windows")
        expect(result).to_contain_text(answer)
        expect(page.locator("#deep-share")).to_be_hidden()
        expect(page.locator("#deep-dating")).to_be_hidden()
        expect(page.locator("#deep-chronology")).to_be_hidden()
        expect(page.locator("#deep-directions")).to_be_hidden()
        expect(page.locator("#deep-solar-choices")).to_be_hidden()
        if key == "caloric":
            expect(page.locator("#deep-omit-rows .omit-count").last).to_have_text("4 of 6 (+2)")
            expect(page.locator("#deep-omit-rows button")).to_have_count(0)
            expect(page.locator("#deep-omit-share")).to_be_hidden()
        if key == "galactic":
            page.locator("#deep-omissions > summary").click()
            expect(page.locator("#deep-omit-model")).to_be_visible()
            expect(page.locator("#deep-omit-target option")).to_have_count(1)
            expect(page.locator("#deep-omit-rows .omit-min")).to_have_text(
                ["2,000,000 yr", "22,000 yr", "1,904,000 yr"])
        if key == "terminations":
            expect(page.locator("#deep-onset-switch")).to_be_hidden()
            expect(page.locator("#deep-onset-rows li")).to_have_count(6)
        if key in ("archives", "caves"):
            expect(page.locator("#deep-archives-check")).to_be_visible()
            expect(page.locator("#deep-bounds-link")).to_be_hidden()
            expect(page.locator("#deep-clock-link")).to_be_hidden()
        page.locator("#deep-shift").click()
        expect(page.locator("#deep-baseline")).to_contain_text("saved timing-shift result agrees")
        assert save() == bundle
        width_ok()
        page.locator("#deep-live").click()
        expect(page.locator("#deep-presets")).to_be_visible()

    bundle["result"]["bands"] = []
    bundle["variants"][0]["ages"]["plane"][0] += 1
    replay(bundle)
    expect(page.locator("#deep-replay-note")).to_contain_text("recomputed result differs")
    expect(page.locator("#deep-replay-note")).to_contain_text("teaching model differs")
    bundle["variants"].pop()
    replay(bundle)
    expect(page.locator("#deep-bundle-status")).to_contain_text("Invalid Galactic")
    expect(result).to_contain_text("5 of 27")
    page.locator("#deep-live").click()

    page.goto(explorer + "?event=lgm&younger=0.01&older=0.035&width=0")
    expect(result).to_contain_text("at least two")
    page.locator("#deep-settings summary").click()
    header = "event\tyounger_ma\tolder_ma\tsource\n"
    upload("#deep-import", header + "Bad\t0.0190001\t0.02\tX", "bad.tsv")
    expect(page.locator("#deep-import-status")).to_contain_text("row 2")
    upload("#deep-import", header + "Local\t0.019001\t0.019001\tjavascript:alert(1)\n"
           "Private\t1\t2\tDo not export\nLocal\t0.02\t0.02\tLocal source\n", "test.tsv")
    expect(page.locator("#deep-import-status")).to_contain_text("Loaded 3")
    page.locator('#deep-options [value="custom:Local"]').check()
    expect(result).to_contain_text("0.019001 Ma")
    page.locator('#deep-options [value="custom:Private"]').check()
    page.locator("#deep-omissions > summary").click()
    expect(page.locator("#deep-omit-summary")).to_contain_text("No eligible records")
    page.locator("#deep-omit-target").select_option("custom:Local")
    # The latest date shown is 19,001 BP. Both that and 20,000 BP lie in
    # the 19,000–26,500 BP interval and count when the empty series is removed.
    expect(page.locator("#deep-omit-rows .omit-count").last).to_have_text("2 of 2 (+2)")
    expect(page.locator("#deep-omit-share")).to_be_hidden()
    page.locator("#deep-omit-rows button").last.click()
    expect(page.locator("#deep-omissions")).to_be_hidden()
    expect(result).to_contain_text("0.019001 Ma")
    expect(page.locator("#deep-sources a[href^='javascript']")).to_have_count(0)
    expect(page.locator("#deep-share")).to_be_hidden()
    local = save()
    assert "Do not export" not in json.dumps(local) and "Private" not in json.dumps(local)
    assert set(local["credits"]["origins"]) == {"clarkLgm"}
    page.route("**/data/earth-history.json", lambda route: route.fulfill(status=200, body="{}"))
    page.goto(explorer)
    expect(page.locator("#deep-snapshot")).to_contain_text("differs from catalog")
    expect(page.locator("#deep-cycles")).to_be_enabled()
    expect(page.locator("#deep-ice")).to_be_disabled()
    replay(local)
    expect(result).to_contain_text("0.019001 Ma")
    assert save() == local
    local.pop("credits")
    replay(local)
    expect(page.locator("#deep-replay-note")).to_contain_text("no archive credits")
    assert "credits" not in save()
    page.unroute("**/data/earth-history.json")
    page.route("**/data/catalog.json", lambda route: route.abort())
    page.goto(explorer)
    expect(page.locator("#deep-snapshot")).to_contain_text("Catalog unavailable")
    expect(result).to_contain_text("65.98 Ma")
    assert "credits" not in save()
    page.close()
    assert not errors, errors

    plain = browser.new_page(java_script_enabled=False, viewport={"width": 320, "height": 810})
    plain.goto(ages)
    expect(plain.locator("#series-list article:visible")).to_have_count(47)
    expect(plain.locator("#series-list li")).to_have_count(2047)
    plain.locator("#age-lgm summary").click()
    expect(plain.locator("#age-lgm li")).to_contain_text("0.019–0.0265 Ma")
    assert plain.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    plain.close()
    print(f"Checked age filters, {len(cases)} saved searches, omissions, sunlight, directions, thresholds, "
          "variants, private imports and stale inputs")

def check_trial_browser(browser, base, expect):
    """Test selecting a ranked condition, its CSV, retry and changing sets mid-computation."""
    page = browser.new_page(viewport={"width": 320, "height": 870})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    root = urljoin(base, "deep-time.html")
    page.goto(root + "?example=terminations#deep-trials")
    panel = page.locator("#deep-trial-results")
    table = page.locator("#deep-trial-rows")
    message = page.locator("#deep-trial-current")
    expect(panel).to_be_visible(timeout=30000)
    expect(table.locator("tr")).to_have_count(36)
    expect(message).to_contain_text("35,572 rotations (7.33%)")
    expect(table.locator("tr").first).to_contain_text("10 kyr later · edge")
    expect(table.locator("tr").first).to_contain_text("3.01%")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    assert table.evaluate("el => [...el.querySelectorAll('td,th')].every(td => td.scrollWidth <= td.clientWidth + 1)")
    with page.expect_download() as download:
        page.locator("#deep-trial-download").click()
    records = list(DictReader(download.value.path().read_text(encoding="utf-8").splitlines()))
    assert len(records) == 36
    match = next(r for r in records if r["conditions"] == "precessionLow+tiltHigh")
    assert match["best_this_choice"] == "2321" and match["best_any_choice"] == "35572"
    page.locator("#deep-trial-mode").select_option("zero")
    expect(message).to_contain_text("467,336 rotations (96.30%)")
    link = page.locator("#deep-trial-share").get_attribute("href")
    page.goto(urljoin(base, link))
    expect(panel).to_be_visible(timeout=30000)
    expect(page.locator("#deep-trial-mode")).to_have_value("zero")
    expect(message).to_contain_text("96.30%")
    page.locator("#deep-trial-mode").select_option("best")
    table.locator("button").first.click()
    expect(page.locator("#deep-lag")).to_have_value("10")
    expect(page.locator("#deep-lag-reading")).to_contain_text("4,920 of 6,000")
    expect(page.locator("#deep-lag-events li")).to_have_count(6)
    expect(page.locator("#deep-lag-events li").nth(2)).to_contain_text("0 / 1,000")
    page.locator("#deep-trial-events").click()
    expect(panel).to_be_visible(timeout=30000)
    expect(message).to_contain_text("96.56%")
    expect(table.locator("tr").first).to_contain_text("17.64%")
    expect(page.locator("#deep-lag-events li")).to_have_count(9)
    page.set_viewport_size({"width": 1200, "height": 940})
    page.locator("#deep-width").fill("0.01")
    page.locator("#deep-width").fill("0.0025")
    expect(panel).to_be_visible(timeout=30000)
    expect(table.locator("tr").first).to_contain_text("56.05%")
    page.locator("#deep-older").fill("0.7")
    expect(page.locator("#deep-trials")).to_be_hidden()
    expect(page.locator("#deep-lag-rotations")).to_contain_text("0.654 Ma")
    page.goto(urljoin(base, match["relative_link"]))
    expect(page.locator("#deep-lag")).to_have_value("-5")
    expect(page.locator("#deep-lag-reading")).to_contain_text("3,829 of 6,000")
    expect(page.locator("#deep-lag-events li").nth(1)).to_contain_text("922 / 1,000")
    worker = "**/glacial-trials-worker.js"
    page.route(worker, lambda route: route.fulfill(status=503))
    page.locator("#deep-trials summary").click()
    expect(page.locator("#deep-trial-retry")).to_be_visible(timeout=12000)
    page.unroute(worker)
    page.locator("#deep-trial-retry").click()
    expect(panel).to_be_visible(timeout=30000)
    expect(message).to_contain_text("7.33%")
    assert not errors, errors
    page.close()
    print("Checked all 36 ranked conditions, share links, lag inspection, worker cancellation and recovery")
