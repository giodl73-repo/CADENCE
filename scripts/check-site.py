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

from site_catalog import ROOT


def check_browser(base, snapshot):
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844})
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
                                  ("tide lag", "Boston and San Francisco tides"),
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
        expect(page.locator("#deep-result")).to_contain_text("2.7")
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
        expected = manifest.pop("snapshot")
        assert expected == sha256(json.dumps(manifest, sort_keys=True).encode()).hexdigest()
        for record in manifest["datasets"]:
            name = record["file"]
            assert sha256(read(f"data/{name}")).hexdigest() == record["sha256"], name
            read(urljoin("data/catalog.json", record["source"]))
        for name, expected_hash in manifest["overlapInputs"].items():
            assert sha256(read(name)).hexdigest() == expected_hash, name
        if "--browser" in sys.argv:
            check_browser(base, expected)
        print(f"Checked /CADENCE/ and {len(manifest['datasets'])} dataset records")
    finally:
        server.shutdown()
        thread.join()
