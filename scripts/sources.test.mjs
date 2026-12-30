import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";

import { archiveEvents, restoreCredits, selectedCredits } from "../web/overlap-credits.js";
import { formatDay } from "../web/overlap-events.js";
import { comparisonQuery, coverageWarning, examples, parseYear, sharedYears, validateWindow } from "../web/sources-model.js";

test("catalog years support BCE and astronomical year zero without silently inventing a year", () => {
  for (const label of ["136 BCE", "136bc", "-000135", "−135"]) assert.equal(parseYear(label), -135);
  assert.equal(parseYear("1 BCE"), 0);
  assert.equal(parseYear("0000"), 0);
  assert.equal(parseYear("1 CE"), 1);
  assert.equal(parseYear(" 1986 "), 1986);
  assert.equal(parseYear(""), null);
  for (const label of ["0 BC", "0 AD", "+5 BCE", "-9 CE", "2020.5", "12abc", "1000000"]) {
    assert.ok(Number.isNaN(parseYear(label)), label);
  }
});

test("occupied years preserve gaps, interval endpoints and sparse historical reports", () => {
  const rows = [
    { years: [[-135, -135], [1910, 1910], [1986, 1986]] },
    { years: [[-135, 1950], [1980, 1990]] },
    { years: [[1900, 1910], [1950, 1985]] },
  ];
  assert.deepEqual(sharedYears(rows), [[1910, 1910]]);
  assert.deepEqual(sharedYears(rows.slice(0, 2)), rows[0].years);
  assert.deepEqual(sharedYears([...rows, { years: [[1911, 2000]] }]), []);
  assert.deepEqual(sharedYears([]), []);
});

test("the comparison URL requests each selected archive once, retaining signed dates and order", () => {
  const settings = { after: "-000135-01-01", before: "2020-06-01", days: "0", certainty: "guaranteed" };
  const rows = [
    { event: "Lunar eclipse", load: "" }, { event: "Solar (model)", load: "deep=1" },
    { event: "M6", load: "ocean=m6" }, { event: "Moon + node", load: "modeled=1" },
    { event: "Moon & Sun", load: "modeled=1" },
  ];
  const query = new URLSearchParams(comparisonQuery(rows, settings, "abcd").toString());
  assert.deepEqual(query.getAll("event"), rows.map(row => row.event));
  assert.deepEqual(query.getAll("modeled"), ["1"]);
  assert.equal(query.get("ocean"), "m6");
  assert.equal(query.get("deep"), "1");
  assert.equal(query.get("catalog"), "abcd");
  for (const [key, value] of Object.entries(settings)) assert.equal(query.get(key), value);
  assert.throws(() => comparisonQuery(rows.slice(0, 1), settings, "abcd"));
});

test("comparison inputs reject empty, fractional and reversed windows", () => {
  const dates = { before: "2024-02-29", after: "", days: "0" };
  assert.equal(validateWindow(dates), "");
  for (const values of [{ before: "2025-02-29" }, { after: "2024-03-01" }, { days: "" },
    { days: " " }, { days: "-1" }, { days: "2.1" }, { days: "9007199254740992" }]) {
    assert.ok(validateWindow({ ...dates, ...values }));
  }
});

test("coverage messages retain year gaps and allow a search across New Year", () => {
  const comet = { event: "Comet", first: "1910-04-20", last: "1986-02-09",
    years: [[1910, 1910], [1986, 1986]] };
  const winter = { event: "Solstice", first: "1985-12-21", last: "1985-12-21", years: [[1985, 1985]] };
  const ancient = { event: "Historical", first: "-000135-04-12", last: "-000135-04-12", years: [[-135, -135]] };
  const settings = { before: "1986-02-09", after: "", days: "0" };
  assert.match(coverageWarning([comet], { ...settings, after: "1940-01-01", before: "1950-12-31" }), /No records/);
  assert.equal(coverageWarning([ancient], { ...settings, before: "-000135-04-12" }), "");
  assert.match(coverageWarning([ancient, comet], settings), /apart/);
  assert.equal(coverageWarning([comet, winter], { ...settings, days: "50" }), "");
  assert.equal(coverageWarning([comet], { ...settings, after: "1986-02-09" }), "");
  assert.match(coverageWarning([comet], { ...settings, after: "1986-02-10", before: "1986-12-31" }), /No records/);
});

const archive = "event\tdate\tsource\nA\t2020-01-01\tSource 1\nB\t2020-02-01\tSource 2\nA\t2020-03-01\tSource 1\n";
const file = "example.tsv";
const catalog = {
  reviewed: "2026-12-29",
  datasets: [{ file, reuse: "Full table note", sha256: createHash("sha256").update(archive).digest("hex") }],
  origins: { one: { credit: "First", basis: "Data" }, two: { credit: "Second", basis: "Calculation" } },
  series: ["A", "B"].map((event, i) => ({ event, origin: i ? "two" : "one", file, clock: "UTC", kind: "Test" })),
};

test("archive credits follow rows, including a same-name import, replay and a narrower export", async () => {
  const rows = await archiveEvents(file, new Response(archive), catalog);
  const imported = { ...rows[0] };
  delete imported.archive;
  rows.splice(1, 0, imported);
  const credits = selectedCredits(catalog, rows);
  assert.deepEqual(credits.datasets[0].rows, [[1, 1], [3, 4]]);
  assert.deepEqual(credits.origins, catalog.origins);
  assert.equal(selectedCredits(catalog, [imported]), undefined);
  const replay = rows.map(({ archive, ...rest }) => rest);
  restoreCredits(JSON.parse(JSON.stringify(credits)), replay);
  assert.deepEqual(selectedCredits(credits, replay), credits);
  const narrower = selectedCredits(credits, replay.filter(row => row.event === "A"));
  assert.deepEqual(narrower.datasets[0].rows, [[1, 1], [3, 3]]);
  assert.deepEqual(Object.keys(narrower.origins), ["one"]);
  assert.equal(narrower.series.length, 1);
});

test("old bundles remain uncredited and inconsistent source spans are rejected", async () => {
  const rows = await archiveEvents(file, new Response(archive), catalog);
  const credits = selectedCredits(catalog, rows);
  const bare = () => rows.map(({ event }) => ({ event }));
  const legacy = bare();
  restoreCredits(undefined, legacy);
  assert.equal(selectedCredits(undefined, legacy), undefined);
  for (const spans of [[[0, 1]], [[1, 4]], [[2, 1]], [[1, 2], [2, 3]], [[1, 1.2]]]) {
    const bad = structuredClone(credits);
    bad.datasets[0].rows = spans;
    assert.throws(() => restoreCredits(bad, bare()), /Invalid archive credits/);
  }
  assert.throws(() => restoreCredits(credits, [{ event: "unknown" }, ...bare()]), /Invalid archive credits/);
});

test("a stale response cannot inherit a different file hash", async () => {
  const changed = archive.replace("2020-01-01", "2020-01-02");
  await assert.rejects(archiveEvents(file, new Response(changed), catalog), /does not match/);
  const rows = await archiveEvents(file, new Response(archive), undefined);
  assert.equal(rows.length, 3);
  assert.equal(selectedCredits(undefined, rows), undefined);
});

const data = name => readFileSync(new URL("../dist/data/" + name, import.meta.url));

test("all 69 indexed series agree with the browser parser on dates, years and precision", async () => {
  const manifest = JSON.parse(data("catalog.json"));
  const indexed = new Map(manifest.series.map(item => [item.event, item]));
  const groups = new Map();
  assert.equal(indexed.size, 69);
  for (const entry of manifest.datasets.filter(record => record.archive)) {
    const rows = await archiveEvents(entry.file, new Response(data(entry.file)), manifest);
    for (const row of rows) {
      if (!groups.has(row.event)) groups.set(row.event, []);
      groups.get(row.event).push(row);
    }
    const metadata = selectedCredits(manifest, rows);
    assert.deepEqual(metadata.datasets[0].rows, [[1, rows.length]]);
    assert.deepEqual(Object.keys(metadata.origins).sort(), [...entry.origins].sort());
  }
  assert.equal(groups.size, indexed.size);
  for (const [name, entries] of groups) {
    const item = indexed.get(name);
    assert.equal(item.file, entries[0].archive);
    assert.equal(item.count, entries.length);
    assert.equal(item.ranges, entries.filter(row => row.startDay !== row.day).length);
    assert.equal(item.first, formatDay(Math.min(...entries.map(row => row.startDay))));
    assert.equal(item.last, formatDay(Math.max(...entries.map(row => row.day))));
    const years = new Set();
    for (const row of entries) {
      for (let year = Number(row.startDate.slice(0, -6)); year <= Number(row.date.slice(0, -6)); year++) years.add(year);
    }
    const advertised = new Set();
    for (const [start, end] of item.years) for (let year = start; year <= end; year++) advertised.add(year);
    assert.deepEqual(advertised, years, name);
  }
  for (const example of Object.values(examples)) {
    for (const name of example.series) assert.ok(indexed.has(name), name);
  }
});

test("USNO and model comparisons preserve midnight differences and distinguish the two NASA extracts", () => {
  const { calendarChecks } = JSON.parse(data("catalog.json"));
  assert.equal(calendarChecks.length, 17);
  const totals = origin => calendarChecks.filter(check => check.origin === origin)
    .reduce((n, check) => n + check.matches, 0);
  assert.equal(totals("usno"), 1441);
  assert.equal(totals("naoj"), 9);
  assert.equal(totals("eclipses"), 452);
  for (const check of calendarChecks) assert.equal(check.sameOrigin, check.origin === "eclipses");
  assert.deepEqual(calendarChecks.flatMap(check => [...check.referenceOnly, ...check.otherOnly]), []);
  assert.deepEqual(calendarChecks.flatMap(check => check.shifts).sort(), [
    ["2008-01-02", "2008-01-03"], ["2014-07-04", "2014-07-03"],
  ]);
  const engine = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
  const january = year => engine.SearchPlanetApsis("Earth", new Date((year - 1) + "-12-01T00:00:00Z"));
  assert.equal(january(2008).time.date.toISOString().slice(0, 16), "2008-01-03T00:00");
  assert.equal(engine.NextPlanetApsis("Earth", january(2014)).time.date.toISOString().slice(0, 16), "2014-07-03T23:58");
});

test("the eight reports and nine NAOJ dates reproduce the links in the archive", async () => {
  const catalog = JSON.parse(data("catalog.json"));
  const { reports, planets } = catalog.calendarSelections;
  const { reports: fallback } = await import("../web/eclipse-observations.js");
  const { skyEvents } = await import("../web/sky-events.js");
  assert.equal(reports.length, 8);
  assert.equal(planets.length, 9);
  assert.deepEqual(reports.map(({ matched, ...row }) => row), fallback);
  assert.ok(reports.every(report => report.matched));
  assert.equal(planets.filter(item => !item.jcst.startsWith(item.date)).length, 1);
  for (const { event, date, source, jcst, utc } of planets) {
    assert.equal(new Date(jcst + "+09:00").toISOString(), utc.replace("Z", ":00.000Z"));
    assert.ok(utc.startsWith(date));
    assert.ok(skyEvents.some(row => row.event === event && row.date === date && row.source === source));
  }
  for (const [file, selected] of [["cadence-history.tsv", reports], ["sky-history.tsv", planets]]) {
    const rows = await archiveEvents(file, new Response(data(file)), catalog);
    for (const record of selected) {
      const picked = rows.filter(row => row.event === record.event && row.date === record.date);
      assert.equal(picked.length, 1);
      assert.equal(picked[0].source, record.source);
      assert.deepEqual(Object.keys(selectedCredits(catalog, picked).origins), [record.origin ?? "naoj"]);
    }
  }
});
