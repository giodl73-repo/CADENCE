"""Exercise the ten explorers added for requests 201–300 over the Pages prefix."""
import csv
from io import StringIO
from urllib.parse import parse_qs, urljoin, urlsplit


def check_third_tools(page, base, expect, only=None):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    locate = page.locator
    checks = set()

    def includes(selector, text):
        expect(locate(selector)).to_contain_text(text, timeout=15000)

    def layout():
        assert not errors, (page.url, errors)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), page.url

    def visit(path):
        if path == page.url:
            page.goto("about:blank")  # Require a fresh load, even for a cursor-only change.
        page.goto(urljoin(base, path))
        results = locate("form[aria-controls]").evaluate_all("fs => fs.map(f => f.getAttribute('aria-controls'))")
        for result in results:
            expect(locate("#" + result)).to_be_visible(timeout=60000)
        checks.update((urlsplit(page.url).path, result) for result in results)
        if results:
            page.wait_for_function("""() => [...document.querySelectorAll('canvas')].every(c => {
                if (!c.clientWidth || !c.style.height) return false;
                const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
                return pixels.some((v, i) => i % 4 === 3 && v !== 0);
            })""")
            if "#" in path:
                page.wait_for_function("""() => {
                    const r = document.querySelector('section:target')?.getBoundingClientRect();
                    return r && r.top >= -1 && (r.top < 70 || r.bottom <= innerHeight + 1);
                }""")
        layout()

    def set_fields(**params):
        for key, value in params.items():
            control = locate(f'[name="{key}"]')
            if control.evaluate("c => c.tagName === 'SELECT'"):
                control.select_option(value)
            else:
                control.fill(str(value))

    def submit(section, problem=None):
        form = "#" + section + "-form"
        result = locate("#" + section + "-results")
        locate(form + " button:not([type=button])").click()
        if problem:
            includes(form + " [role=status]", problem)
            expect(result).to_be_hidden()
        else:
            expect(result).to_be_visible(timeout=60000)
            assert urlsplit(page.url).fragment == section, page.url
        layout()

    def download(selector):
        with page.expect_download() as info:
            locate(selector).click()
        return info.value.path().read_text(encoding="utf-8")

    def rows(selector, count=None, delimiter=","):
        data = list(csv.reader(StringIO(download(selector)), delimiter=delimiter))
        assert data and all(len(r) == len(data[0]) > 1 for r in data), selector
        if count is not None:
            assert len(data) == count + 1, (selector, len(data) - 1)
        return data[1:]

    def upload(selector, content):
        locate(selector).set_input_files({"name": "private.tsv", "mimeType": "text/plain",
                                          "buffer": content.encode("utf-8")})

    def move(slider, key):
        control = locate("#" + slider)
        button = locate("#" + slider + "-play")
        original = control.input_value()
        button.click()
        expect(button).to_have_text("Pause")
        expect(control).not_to_have_value(original)
        button.click()
        expect(button).to_have_text("Play")
        value = control.input_value()
        assert parse_qs(urlsplit(page.url).query)[key] == [value]
        layout()
        return value

    def colors(selector, expected):
        # A present canvas can still be unreadable if multiple series use one color.
        missing = locate(selector).evaluate("""(c, expected) => {
            const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            const seen = new Set();
            for (let i = 0; i < pixels.length; i += 4) {
                if (pixels[i+3] > 180) seen.add(pixels[i] * 65536 + pixels[i+1] * 256 + pixels[i+2]);
            }
            return expected.filter(rgb => !seen.has(rgb));
        }""", expected)
        assert not missing, (selector, missing)

    page.set_viewport_size({"width": 320, "height": 850})
    if not only or "climate-timeline" in only:
        visit("climate-timeline.html#records")
        includes("#records-summary", "7 records · 3 series")
        includes("#meet-summary", "0 years")
        includes("#cover-summary", "30 years")
        includes("#selected-records", "JJA")
        example = download("#timeline-tsv")
        assert "plot_cadence" in download('[href="plot_cadence.m"]')
        locate("#use-caves").click()
        includes("#records-summary", "46 records")
        includes("#meet-summary", "4,629 years")
        includes("#cover-summary", "12,261 years")
        picked = rows("#meet-tsv", 3, "\t")
        assert [r[0] for r in picked] == ["China highs", "Nevada highs", "Onsets"]
        assert all("https://" in r[-1] for r in picked)
        assert picked == rows("#cover-tsv", 3, "\t")
        locate("#inspect-meet").click()
        includes("#focus-age", "336,385")
        expect(locate("[name=margin]")).to_have_value("2315")
        assert locate("#selected-records tr").count() == 3
        visit(page.url)
        includes("#records-summary", "46 records")
        includes("#focus-age", "336,385")
        expect(locate("[name=margin]")).to_have_value("2315")
        locate("#inspect-cover").click()
        expect(locate("[name=margin]")).to_have_value("6131")
        full = download("#timeline-tsv")
        ages = download("#transfer-tsv")
        assert len(ages.splitlines()) == len(full.splitlines()) == 47
        assert "1950" in ages and "Cheng" in ages
        upload("#open-records", "bad header")
        includes("#open-status", "unchanged")
        assert full == download("#timeline-tsv")
        upload("#open-records", example)
        includes("#records-summary", "7 records")
        assert not {"sample", "age"}.intersection(parse_qs(urlsplit(page.url).query))
        set_fields(margin=100)
        submit("records")
        assert locate("#selected-records tr").count() == 7
        assert "private" not in page.url and "Illustration" not in page.url
        locate("#focus").fill("8001")
        includes("#focus-age", "8,001")
        page.goto(urljoin(base, "deep-time.html#deep-import"))
        expect(locate("#deep-cloud-mpt")).to_be_enabled()
        upload("#deep-import", ages)
        includes("#deep-import-status", "Loaded 46")
        layout()
        print("Checked timeline round trip, failed import recovery and 46 age ranges in Deep Time")

    if not only or "tidal-motion" in only:
        visit("tidal-motion.html#galway")
        includes("#galway-summary", "1103 of 9770")
        rows("#galway-csv", 9770)
        rows("#galway-sweep", 56)
        set_fields(anchor=5, window="Long", holdout="February", tolerance=30)
        submit("galway")
        includes("#galway-summary", "±30 min")
        locate("#neap").click()
        includes("#station", "177.25 h")
        saved = move("hour", "elapsed")
        visit(page.url)
        expect(locate("#hour")).to_have_value(saved)
        expect(locate('[name="holdout"]')).to_have_value("February")
        rows("#tide-export", 1421)
        print("Checked Galway prediction errors, anchor sweep and channel playback")

    if not only or "evening-sky" in only:
        visit("evening-sky.html#empty")
        includes("#twilight-summary", "-14.49°")
        includes("#empty-summary", "31 of 45")
        nights = rows("#night-csv", 225)
        assert len({r[0] for r in nights if r[3] == "Empty"}) == 31
        set_fields(nLat=80, nStart="2026-06-10", nDays=5)
        submit("empty")
        includes("#empty-summary", "No complete dusk")
        rows("#night-csv", 5)
        set_fields(lunar="Exclude", measured=19)
        submit("patch")
        includes("#light-budget", "Moon excluded")
        includes("#residual", "Measured minus model")
        print("Checked incomplete polar nights and a moonless twilight estimate")

    if not only or "lunar-paths" in only:
        visit("lunar-paths.html#longitude")
        includes("#eclipse-summary", "2029-06-25")
        includes("#pair-summary", "3 qualifying dates")
        includes("#rim-summary", "8 separate tangent")
        includes("#month-summary", "1 at this site")
        rows("#pairs-tsv", 3, "\t")
        rows("#passes-csv", 3)
        assert rows("#total-tsv", delimiter="\t")
        colors("#rim-plot", [0x66dccb, 0xf6be67])
        set_fields(origin="Earth", frame="J2000", target=359)
        submit("longitude")
        includes("#longitude-summary", "359.0000°")
        includes("#longitude-summary", "J2000")
        set_fields(eclFloor=85, eclYears=1)
        submit("eclipse")
        includes("#eclipse-summary", "No totality above")
        expect(locate("#total-tsv")).to_be_hidden()
        assert locate("#total-tsv").get_attribute("href") is None
        print("Checked local eclipses, unavailable dates, rising points and longitude frames")

    if not only or "disk-events" in only:
        visit("disk-events.html#giants")
        includes("#overlap-summary", "Smallest gap 2.719 days")
        includes("#solar-summary", "22 full occultations")
        includes("#star-summary", "No disk crossing")
        includes("#energy-summary", "934.9 ppm")
        includes("#comet-summary", "0 nucleus and 8 coma")
        rows("#coma-tsv", 8, "\t")
        rows("#comet-csv", 20)
        rows("#giants-table", 10)
        includes("#giant-state", "partially overlap")
        set_fields(passage="June")
        submit("giants")
        includes("#giants-summary", "2.619″")
        includes("#giant-state", "Saturn’s globe is hidden")
        track = rows("#giants-csv", 145)
        assert track[72][1] == "0" and track[72][0].startswith("7541-06-18")
        move("giant-step", "passMinutes")
        locate("#giant-step").fill("360")
        includes("#giant-state", "separate")
        colors("#blocked", [0x66dccb, 0xf6be67])
        print("Checked modeled transit gaps, comet selection and both 7541 passes")

    if not only or "return-search" in only:
        visit("return-search.html#gulf")
        includes("#configuration-summary", "13 bodies")
        expect(locate("#returns-tsv")).to_be_hidden()
        set_fields(stride="24")
        submit("configuration", "at most six hours")
        set_fields(system="Venus", moons="None", stride="6", radiusDeg=2)
        submit("configuration")
        includes("#best-match", "2033-12-29")
        returned = download("#returns-tsv")
        assert "2033-12-29" in returned and "radiusDeg=2" in returned
        set_fields(calendar="Julian")
        submit("gulf")
        includes("#gulf-summary", "Julian calendar")
        locate("#encounter").select_option("2")
        assert parse_qs(urlsplit(page.url).query)["pairIndex"] == ["2"]
        ancient = download("#gulf-tsv")
        assert "-000003-" in ancient and "-000001-" in ancient and "UT1" in ancient
        for data in [returned, ancient]:
            page.goto(urljoin(base, "overlap.html#event-file"))
            upload("#event-file", data)
            includes("#event-import", f"Added {len(data.splitlines()) - 1}")
        layout()
        print("Checked 13-body search, Earth–Venus returns and BCE dates in Find overlaps")

    if not only or "spin-lab" in only:
        visit("spin-lab.html#seasons")
        includes("#vectors-summary", "north poles")
        includes("#torque-summary", "15.949")
        includes("#quarters", "198.56")
        includes("#apsides-summary", "5.33132")
        mars = rows("#season-csv", 4)
        assert abs(sum(float(r[5]) for r in mars) - 686.9726) < 0.0001
        rows("#seasons-tsv", 4, "\t")
        move("cone", "conePct")
        set_fields(tilt=0)
        submit("torque")
        includes("#torque-summary", "No moving cone")
        expect(locate("#cone-play")).to_be_disabled()
        set_fields(world="Custom", ecc=0)
        submit("seasons")
        assert all(abs(float(r[5]) - 365.2422 / 4) < 1e-6 for r in rows("#season-csv", 4))
        move("orbit-time", "yearPct")
        print("Checked WebAssembly spin and seasonal models including stationary and circular limits")

    if not only or "clock-lab" in only:
        visit("clock-lab.html#rotation")
        includes("#history-note", "1972-04-12")
        includes("#history-note", "2818")
        includes("#epoch-summary", "11:58:55.816 UTC")
        rows("#rank-tsv", 8, "\t")
        locate("#rotation-form summary").click()
        upload("#c04", "unrecognized")
        submit("rotation", "midnight text header")
        local = ("# YR UT1-UTC(s) LOD(s) LOD Er\n"
                 "2000 1 1 0 51544 0 0 .3554724 0 0 0 0 .0009394 0 0 .0000295 0 0 0 0 .0000274\n")
        upload("#c04", local)
        submit("rotation")
        includes("#rotation-summary", "Local C04 file")
        assert rows("#rank-csv", 1)[0][:3] == ["2000-01-01", "+0.9394", "0.0274"]
        assert "private" not in page.url
        locate("#reset-c04").click()
        includes("#rotation-summary", "23,709")
        set_fields(direction="UTC", utcDate="2016-12-30")
        submit("epoch", "inserted leap second")
        set_fields(utcDate="2016-12-31")
        submit("epoch")
        includes("#epoch-summary", "23:59:60.000 UTC")
        assert [r[1][11:19] for r in rows("#clock-csv", 3)] == ["23:59:59", "23:59:60", "00:00:00"]
        set_fields(delta=-60)
        submit("shift")
        includes("#shift-summary", "19.71 km westward")
        print("Checked C04 import and restoration, valid and invalid leap seconds and shadow direction")

    if not only or "signal-lab" in only:
        visit("signal-lab.html#pulse")
        includes("#star-summary", "7644 readings")
        includes("#allan-summary", "NIST SP 1065")
        includes("#pulse-summary", "500 ms · DM 24")
        includes("#bands-summary", "2.11e-9")
        assert len(rows("#grid-csv", 1681)) == 41 ** 2
        for panel, label in [("star", "Local input"), ("allan", "Local residuals"), ("pulse", "Local voltages")]:
            locate("#" + panel + "-form summary").click()
            sample = download("#" + panel + "-sample")
            upload("#" + panel + "-file", " ")
            submit(panel, "empty")
            upload("#" + panel + "-file", sample)
            submit(panel)
            includes("#" + panel + "-summary", label)
            assert "private" not in page.url
        includes("#pulse-summary", "500 ms · DM 24")
        saved = move("focus", "trial")
        visit(page.url)
        expect(locate("#focus")).to_have_value(saved)
        includes("#star-summary", "T CrB")
        includes("#pulse-summary", "Simulation")
        print("Checked all three signal files, recovery, trial playback and reload without private rows")

    if not only or "spiral-patterns" in only:
        visit("spiral-patterns.html#arms")
        includes("#arms-summary", "171.48 Myr")
        includes("#nodes-summary", "retrograde")
        rows("#shear-csv", 116)
        move("disk-time", "diskMyr")
        set_fields(radius=8, speed=240, pattern=30)
        submit("arms")
        includes("#arms-summary", "At corotation")
        includes("#crossings", "No separate crossings")
        rows("#arms-csv", 0)
        set_fields(nu=30)
        submit("nodes")
        includes("#nodes-summary", "stationary")
        saved = move("node-time", "nodePct")
        page.set_viewport_size({"width": 1280, "height": 850})
        visit(page.url)
        expect(locate("#node-time")).to_have_value(saved)
        includes("#arms-summary", "At corotation")
        print("Checked Galactic corotation, node rates and mobile-to-desktop playback")

    layout()
    if not only:
        assert len(checks) == 32, checks
        print('Checked all 32 panels on ten third-study explorers')
