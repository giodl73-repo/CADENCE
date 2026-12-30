"""Boundary tests for offline catalog generation. Run with Python's unittest."""
from decimal import Decimal
from math import pi, remainder
from statistics import median
from pathlib import Path
import json
from tempfile import TemporaryDirectory
from unittest import TestCase, main

from calendar_checks import compare_dates
from cave_ages import CHINA, check_groups, china_samples, nevada_samples, peaks, read_rows
from glacial_ages import AGES, FULL, check_groups as check_glacial, interpolate, project, verify_isotopes
from selected_calendar import historical_reports, julian_date, planetary_dates
from site_catalog import age_index, check_notices, date_key, packaged_bytes, series_index, year_runs
from orbital_ages import DATA, crossings, extrema, orbital_ages


class AgeIndex(TestCase):
    def test_discontinuity_and_excluded_large_step(self):
        self.assertEqual(list(crossings([6.2, 0.02])), [(0, "September equinox")])
        self.assertEqual(list(crossings([0.01, 0, 6.2])), [(1, "September equinox")])
        self.assertEqual(list(crossings([pi + 0.03, pi - 0.03])), [(0, "March equinox")])
        self.assertEqual(list(crossings([pi / 2 + 0.1, pi / 2 - 0.2])), [(0, "December solstice")])
        self.assertEqual(list(crossings([3 * pi / 2 - 0.1, 3 * pi / 2 + 0.2])), [(0, "June solstice")])
        self.assertEqual(list(crossings([0, pi / 2, 3 * pi / 2])), [])

    def test_plateaus_and_neighborhood_requirements(self):
        self.assertEqual(list(extrema([0, 1, 2, 3, 4], [0, 2, 2, 1, 1])), [(1, 2, "High")])
        self.assertEqual(list(extrema([0, 1, 2, 3, 4], [0, 2, 3, 2, 0], 2)), [(2, 2, "High")])
        self.assertEqual(list(extrema([0, 2, 4, 6, 8, 10, 12], [0, 1, 2, 1, 2, 1, 0], 4)), [])
        self.assertEqual(list(extrema([0, 1, 2, 3], [0, 1, 2, 3])), [])

    def test_la2004_and_lr04_brackets(self):
        ages = orbital_ages()
        self.assertEqual(ages, json.loads((DATA / "orbital-ages.json").read_bytes()))
        self.assertEqual(len(ages), 24)
        self.assertEqual(sum(len(v["entries"]) for v in ages.values()), 1805)
        self.assertEqual(ages["periDecember"]["entries"][0][1:3], [0.02195, 0.02295])
        self.assertEqual(ages["lr04High"]["entries"][0][1:3], [0.017, 0.019])
        solution = json.loads((DATA / "climate-records.json").read_bytes())["la2004"]
        omitted = [i for i, (a, b) in enumerate(zip(solution, solution[1:]))
                   if abs(remainder(b[3] - a[3], 2 * pi)) >= pi / 2]
        self.assertEqual(omitted, [1126, 1681])
        for key, group in ages.items():
            if key.startswith("peri"):
                self.assertFalse(any(round(row[1] * 1000 + 0.05) in omitted for row in group["entries"]))

    def test_invalid_ages_and_sources(self):
        provider = {"paper": {"refs": {"Article": "https://example.org/"}}}
        group = dict(topic="Ice", label="Date", kind="Interval", clock="Ma", note="From study", origin="paper")
        with TemporaryDirectory() as tmp:
            target = Path(tmp) / "ages.json"
            for y, o, source in [(0, 551, True), (3, 2, True), (-1, 0, True), (0.0000005, 1, True),
                                 (True, 5, True), (1, 2, False)]:
                record = ["Label", y, o, "https://example.org/" if source else "wrong"]
                target.write_text(json.dumps({"ice": dict(group, entries=[record])}), encoding="utf-8")
                with self.subTest(record=record), self.assertRaises(ValueError):
                    age_index({"origins": ["paper"]}, target, provider)


class CaveRecords(TestCase):
    def test_equal_reported_ages_are_aggregated_before_searching(self):
        readings = [("-0.017", "-8"), ("1.1", "-7.5"), ("1.10", "-6.5"), ("1.100", "-4")]
        self.assertEqual(china_samples(readings), [(-17, -8, 1), (1100, -6, 3)])
        self.assertEqual(china_samples(readings, median)[1], (1100, Decimal("-6.5"), 3))
        for bad in [("0.0001", "-8"), ("1", "NaN"), ("NaN", "-7")]:
            with self.assertRaises(ValueError):
                china_samples([bad])
        with self.assertRaisesRegex(ValueError, "original bytes"):
            read_rows(CHINA, b"unexpected file contents", "")

    def test_nevada_missing_data_are_neither_zero_nor_measured_ages(self):
        def sample(age, value="-15", error="68", core="D"):
            return ["12.34", value, "NaN", str(age), error, core, "study"]

        result = nevada_samples([sample(25999), sample(26000), sample(27000, "NaN"),
                                 sample(28000, error="NaN", core="P"), sample(582000),
                                 sample("NaN", "NaN", "NaN", "Hiatus location")])
        self.assertEqual([(age, error) for age, _, error, *_ in result], [(26000, 68), (28000, None)])
        for row in [sample(26000, error="0"), sample(27000, error="NaN"), sample(27000, core="X")]:
            with self.assertRaises(ValueError):
                nevada_samples([row])

    def test_feature_edges_ties_reversals_and_gaps(self):
        samples = [(i * 1000, int(i == 10)) for i in range(21)]
        self.assertEqual(list(peaks(samples)), [("High", (10000, 1), 9000, 11000)])
        self.assertEqual(list(peaks(samples[:-1])), [])
        for bad in [samples[:4] + samples[5:], samples[::-1], samples[:4] + samples[3:]]:
            with self.assertRaisesRegex(ValueError, "gap"):
                list(peaks(bad))

    def test_same_dh2_samples_are_paired_and_can_be_audited_offline(self):
        groups = json.loads((DATA / "cave-ages.json").read_bytes())
        check_groups(groups)
        self.assertEqual(sum(len(row["entries"]) for row in groups.values()), 108)
        groups["dh2LowBounds"]["entries"][0][2] += 0.000001
        with self.assertRaisesRegex(ValueError, "correspond"):
            check_groups(groups)


class TerminationModels(TestCase):
    def test_fixed_depth_joint_columns_and_year_rounding(self):
        self.assertEqual(FULL, (0, 1, 3, 4, 5, 8))
        self.assertEqual(AGES, (17.5, 133.0, 219.9, 246.3, 336.7, 429.9, 533.5, 585.1, 629.4))
        depths, samples = project([0, 5, 10], [[1, 3], [7, 5], [9, 11]], [2, 4, 6, 8, 10])
        self.assertEqual(depths, [0, 2.5, 5, 7.5, 10])
        self.assertEqual(samples, [[1000, 3000], [4000, 4000], [7000, 5000], [8000, 8000], [9000, 11000]])
        self.assertEqual(project([0, 1], [[1.0002], [2.0009]], [1.0002, 2.0009])[1], [[1000], [2001]])
        for x in [-1, 11]:
            with self.assertRaises(ValueError):
                interpolate(x, [0, 10], [100, 200])

    def test_irregular_grids_are_rejected(self):
        for depths, models in [([0, 1], [[1, 4], [5, 3]]), ([0, 0], [[1], [2]]),
                               ([0, 1], [[1, 2], [5]]), ([0, 1], [[1], [float("nan")]])]:
            with self.assertRaises(ValueError):
                project(depths, models, [2])
        with self.assertRaisesRegex(ValueError, "no longer align"):
            verify_isotopes([[0, 3, .1]], [[1, 3.01, .1]])

    def test_both_selections_preserve_draw_identity(self):
        groups = json.loads((DATA / "glacial-onsets.json").read_bytes())
        check_glacial(groups)
        groups["terminationFull"]["onsets"][0]["drawsBP"].reverse()
        with self.assertRaisesRegex(ValueError, "differ"):
            check_glacial(groups)


class CalendarIndex(TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.archive = self.root / "history.tsv"
        self.record = dict(topic="Test", kind="Historical table", clock="Calendar", origins=["table"])

    def index(self, text):
        self.archive.write_text(text, encoding="utf-8")
        return series_index(self.record, self.archive)

    def test_hash_inputs_normalize_checkout_endings_only_for_text(self):
        for suffix in (".js", ".json", ".tsv", ".wasm"):
            source = self.root / ("asset" + suffix)
            original = b"one\r\ntwo\n"
            source.write_bytes(original)
            expected = original if suffix == ".wasm" else b"one\ntwo\n"
            self.assertEqual(packaged_bytes(source), expected)
            self.assertEqual(source.read_bytes(), original)

    def test_astronomical_years_and_leap_rule(self):
        labels = ["-001999-05-25", "-000400-02-29", "-000001-12-31", "0000-02-29",
                  "0001-01-01", "9999-12-31", "+010000-01-01"]
        self.assertEqual(sorted(reversed(labels), key=date_key), labels)
        for label in ["-000000-01-01", "+001900-01-01", "-000100-02-29", "1900-02-29",
                      "2000-00-01", "2001-1-01", "2001-04-31", "−000135-04-12",
                      "-271821-04-19", "+275760-09-14"]:
            with self.subTest(label=label), self.assertRaises(ValueError):
                date_key(label)

    def test_julian_conversion_including_old_style_and_bce(self):
        self.assertEqual(julian_date(-135, 4, 15), "-000135-04-12")
        self.assertEqual(julian_date(1582, 10, 4), "1582-10-14")
        self.assertEqual(julian_date(1700, 2, 29), "1700-03-11")
        self.assertEqual(julian_date(1715, 4, 22), "1715-05-03")
        with self.assertRaises(ValueError):
            julian_date(1701, 2, 29)
        self.assertEqual(len({row["id"] for row in historical_reports()}), 8)

    def test_naoj_midnight_crossing(self):
        changed = [row for row in planetary_dates() if row["date"] != row["jcst"][:10]]
        self.assertEqual([(row["event"], row["utc"]) for row in changed],
                         [("Uranus opposition", "2026-11-25T22:41Z")])

    def test_unsorted_intervals_include_year_zero_and_nested_ends(self):
        rows = self.index("event\tstart\tend\tsource\n"
                          "A\t0002-06-01\t0002-06-01\tT\n"
                          "A\t-000005-01-01\t0003-02-01\tT\n"
                          "A\t-000009-10-10\t-000009-12-11\tT\n")
        self.assertEqual(rows[0]["years"], [[-9, -9], [-5, 3]])
        self.assertEqual(rows[0]["first"], "-000009-10-10")
        self.assertEqual(rows[0]["last"], "0003-02-01")
        self.assertEqual(rows[0]["ranges"], 2)
        self.assertEqual(year_runs([(1986, 1986), (1985, 1985), (1910, 1910)]), [[1910, 1910], [1985, 1986]])

    def test_bad_or_ambiguous_rows(self):
        for body in ["", "A\t2001-01-01\t\n", "A\t2001-01-01\tX\tY", "A\t2001-02-29\tX",
                     "A\t2001-01-01\tX\nA\t2001-01-01\tY", "A\t2001-01-01\tX\n\n"]:
            with self.subTest(body=body), self.assertRaises(ValueError):
                self.index("event\tdate\tsource\n" + body)
        with self.assertRaises(ValueError):
            self.index("event\tstart\tend\tsource\nA\t2000-03-01\t2000-02-29\tX")
        with self.assertRaises(ValueError):
            self.index("event\tage\tsource\nA\t2 ka BP\tX")

    def test_require_explicit_origin_for_every_mixed_series(self):
        data = "event\tdate\tsource\nA\t2001-01-01\tX\nB\t2001-01-02\tY"
        self.record["origins"].append("second")
        self.record["groups"] = [{"events": ["A"], "origin": "table"}]
        with self.assertRaisesRegex(ValueError, "Identify the source"):
            self.index(data)
        self.record["groups"].append({"events": ["B"], "origin": "second", "clock": "UTC"})
        self.assertEqual(self.index(data)[1]["clock"], "UTC")
        self.record["groups"][1]["events"].append("A")
        with self.assertRaisesRegex(ValueError, "Two groups"):
            self.index(data)

    def test_calendar_check_keeps_ambiguous_neighbors_unpaired(self):
        for name, rows in {
            "sky-history.tsv": ["A\t2001-01-01\tUSNO", "A\t2001-01-03\tUSNO", "A\t2001-06-01\tUSNO"],
            "modeled-events.tsv": ["A (ephemeris)\t2001-01-02\tAE", "A (ephemeris)\t2001-06-01\tAE"],
            "eclipses-five-millennia.tsv": ["Solar eclipse\t0000-01-01\tNASA"],
        }.items():
            (self.root / name).write_text("event\tdate\tsource\n" + "\n".join(rows), encoding="utf-8")
        index = [{"file": "sky-history.tsv", "event": "A", "first": "2001-01-01",
                  "last": "2001-06-01", "origin": "usno"},
                 {"file": "modeled-events.tsv", "event": "A (ephemeris)", "origin": "ae"}]
        check = compare_dates(self.root, index)[0]
        self.assertEqual(check["matches"], 1)
        self.assertEqual(check["shifts"], [])
        self.assertEqual(check["referenceOnly"], ["2001-01-01", "2001-01-03"])
        self.assertEqual(check["otherOnly"], ["2001-01-02"])

    def test_require_documentation_even_when_review_is_open(self):
        source = dict(credit="Catalog", status="review", basis="Check", note="Needs review",
                      refs={"Archive": "https://example.org/"})
        for bad in [dict(status="cleared"), dict(basis=" "), dict(refs={}),
                    dict(refs={"Archive": "http://example.org/"}), dict(refs={"": "https://example.org/"})]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                check_notices(dict(reviewed="2026-12-29", origins={"table": source | bad}))


if __name__ == "__main__":
    main()
