"""Check the built artifact through the same URL prefix used by project Pages."""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urljoin
from urllib.request import urlopen
import json
import sys

from site_catalog import ROOT


def check_browser(base, snapshot):
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(urljoin(base, "overlap.html?catalog=old&before=2026-12-27"))
        expect(page.locator("#overlap-snapshot")).to_contain_text("different dataset snapshot")
        share = page.locator("#overlap-share").get_attribute("href")
        assert f"catalog={snapshot}" in share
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
