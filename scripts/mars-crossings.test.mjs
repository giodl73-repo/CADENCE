import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { targetId, crossings, compareEpoch, crossingSelection, crossingTsv, partners, handoff, spanDays,
  inspectWindow, isMarked, motionComparison, solarEclipse, mercuryEast } from "../web/mars-crossings-model.js";
import { readEvents, findLatest, parseDay } from "../web/overlap-events.js";
import { latestRange } from "../web/overlap-windows.js";
import { archiveEvents, restoreCredits, selectedCredits } from "../web/overlap-credits.js";

const file = "mars-crossings.json";
const raw = readFileSync(new URL("../web/data/" + file, import.meta.url), "utf8");
const data = JSON.parse(raw);
const defaults = { marsStar: targetId, marsEra: "reported", marsLoop: "all", marsBand: "date" };
const catalogData = JSON.parse(readFileSync(new URL("../dist/data/catalog.json", import.meta.url)));
const allPartners = partners(catalogData);
const solar = allPartners.find(p => p.event === solarEclipse);
const mercury = allPartners.find(p => p.event === mercuryEast);
const eclipseLinks = handoff(defaults, [solar], "7", catalogData.snapshot);
const series = crossings(data[targetId].events, "all", "date");
const report = compareEpoch(series, "reported", 7);
const summary = result => [result.used, result.west, result.marks.length, result.matches, result.windows.length,
  result.doubles, result.pairs.length];

test("the two 79-year tests retain their phase, their denominators and their outside years", () => {
  assert.deepEqual(summary(report), [85, 0, 11, 6, 6, 1, 1]);
  assert.deepEqual(summary(compareEpoch(series, "earlier", 7)), [482, 8, 46, 9, 41, 2, 36]);
  assert.deepEqual(summary(compareEpoch(series, "later", 7)), [528, 8, 49, 4, 44, 0, 39]);
  assert.deepEqual(report.windows.map(w => w.shift), [0, 1, 2, 3, 4, 0]);
  assert.deepEqual(report.windows[0].counts, [8, 7, 7, 8, 7]);
  assert.deepEqual(report.marks.map(m => m.year), [1877, 1894, 1909, 1924, 1941, 1956, 1973, 1988, 2003, 2020, 2035]);
  assert.equal(report.marks[0].priorYear, 1875);
  assert.equal(compareEpoch(series, "reported", 1).matches, 0);
  const near = [{ year: 2036, priorYear: 2035, marked: true }];
  assert.equal(compareEpoch(near, "later", 7).marks.length, 0);
  assert.ok(near[0].marked);
});

test("a timing match alone does not count, and tolerance is inclusive", () => {
  const marks = [0, 9, 17, 25, 34, 42].map((index, i) => ({ index, jd: i * (spanDays + 7) / 5 }));
  assert.ok(inspectWindow(marks, 0, 7).match);
  assert.equal(inspectWindow(marks, 0, 6).match, false);
  marks[5].jd += 0.000001;
  assert.equal(inspectWindow(marks, 0, 7).match, false);
  marks[5].jd -= 0.000001;
  marks[1].index = 8;
  assert.equal(inspectWindow(marks, 0, 7).shift, 2);
  marks[1].index = 7;
  assert.equal(inspectWindow(marks, 0, 7).match, false);
  assert.equal(inspectWindow(marks, 0, 7).close, true);
  assert.deepEqual([542.9999, 543, 553, 553.0001].map(elapsed => isMarked({ elapsed }, "elapsed")),
    [false, true, true, false]);
  const exact = compareEpoch(crossings(data[targetId].events, "all", "elapsed"), "reported", 7);
  assert.deepEqual(report.marks.filter(r => !isMarked(r, "elapsed")).map(r => r.year), [1909, 1988]);
  assert.deepEqual(summary(exact), [85, 0, 9, 0, 4, 0, 0]);
  assert.deepEqual(summary(compareEpoch(crossings(data[targetId].events, "all", "wide"), "later", 7)),
    [528, 8, 69, 18, 64, 4, 59]);
});

test("the 2050 retrograde loop and the comparison stars retain all actual crossings", () => {
  assert.deepEqual(series.filter(r => r.year === 2050).map(r => [r.date, r.direction]),
    [["2050-06-25", 1], ["2050-08-04", -1], ["2050-10-18", 1]]);
  assert.equal(Object.keys(data).length, 9);
  assert.equal(Object.values(data).reduce((n, item) => n + item.events.length, 0), 10122);
  for (const [k, { latitude, events }] of Object.entries(data)) {
    assert.ok(Math.abs(latitude - data[targetId].latitude) <= 1);
    const merged = crossings(events, "middle", "wide");
    assert.equal(merged.length, events.length);
    assert.equal(merged.filter(row => !row.used).length, 2 * events.filter(row => row[1] < 0).length);
    for (const [i, [t, d, s]] of events.entries()) {
      assert.ok((i === 0 || t > events[i - 1][0]) && [1, -1].includes(d) && s > 0 && s < 20);
      if (d === -1) {
        assert.equal(events[i - 1][1], 1);
        assert.equal(events[i + 1][1], 1);
        assert.ok(events[i + 1][0] - events[i - 1][0] < 200);
      }
    }
    const result = compareEpoch(crossings(events, "all", "date"), "entire", 7);
    if (k !== targetId && /^\d+$/.test(k)) assert.equal(result.matches, 0);
  }
  const shifts = series.map((r, i) => Math.abs(r.jd - data.frozen.events[i][0]));
  assert.equal((24 * Math.max(...shifts)).toFixed(1), "15.5");
  const compared = motionComparison(data);
  assert.equal(series.filter(row => compared.get(row.jd).changed).length, 38);
  assert.equal(compared.get(report.rows[0].jd).hours.toFixed(2), "-0.20");
  assert.equal(motionComparison({ ...data, frozen: { events: data.frozen.events.slice(1) } }), null);
});

test("all catalog partners route the proper archive, dates, controls and snapshot into Find overlaps", () => {
  assert.equal(allPartners.length, 69);
  const loadFlags = { "modeled-events.tsv": "modeled=1", "m6-westward-months.tsv": "ocean=m6",
    "eclipses-five-millennia.tsv": "deep=1" };
  for (const item of allPartners) {
    assert.equal(item.load, loadFlags[item.file] ?? "");
    const link = handoff(defaults, [item], "7", catalogData.snapshot);
    const params = new URL(link.used, "https://example.org").searchParams;
    assert.ok(params.has("event", item.event) && params.has("catalog", catalogData.snapshot));
    assert.equal(params.get("after"), "1877-01-01");
    assert.equal(params.get("before"), "2035-12-31");
    if (item.load) assert.ok(link.marked.includes(item.load));
  }
  const selected = [solar, mercury];
  const example = handoff(defaults, selected, "5", catalogData.snapshot);
  const three = new URL(example.used, "https://example.org").searchParams;
  assert.equal(three.getAll("event").length, 3);
  assert.ok(three.has("deep", "1") && three.has("modeled", "1") && three.has("days", "5"));
  assert.match(handoff(defaults, [solar, solar], "0").error, /different/);
  assert.match(handoff(defaults, selected, "1.5").error, /whole/);
  assert.match(handoff({ ...defaults, marsEra: "earlier" }, [mercury], "7").warning, /No records/);
});

test("Mars dates in the two TSVs agree with the direct eclipse search, including a previous match", () => {
  const solar = readEvents(readFileSync(new URL("../web/data/eclipses-five-millennia.tsv", import.meta.url), "utf8"))
    .filter(r => r.event.startsWith("Solar"));
  for (const marked of [false, true]) {
    const query = new URL(marked ? eclipseLinks.marked : eclipseLinks.used, "https://example.org/CADENCE/").searchParams;
    const text = crossingSelection(data, query);
    assert.equal(text, crossingTsv(report, targetId, "all", "date", marked));
    const rows = readEvents(text);
    assert.equal(rows.length, marked ? 11 : 85);
    const chosen = new Set(query.getAll("event"));
    const events = solar.concat(rows).filter(r => r.day >= parseDay(query.get("after")));
    const hits = findLatest(events, chosen, parseDay(query.get("before")), Number(query.get("days")));
    assert.deepEqual(hits.map(r => r.date), marked ? ["2003-05-31", "2003-06-03"] : ["2026-02-17", "2026-02-22"]);
    const previous = findLatest(events, chosen, hits[1].day - 1, 7);
    if (!marked) assert.ok(previous[1].day < hits[1].day);
    for (const field of ["marsStar", "marsEra", "marsLoop", "marsBand", "marsUse"]) {
      const bad = new URLSearchParams(query);
      bad.set(field, "__proto__");
      assert.throws(() => crossingSelection(data, bad), /Check the star/);
    }
  }
});

test("one Mars date, a monthly current and a solstice preserve the full measurement interval", () => {
  const selected = ["M6 strong westward month", "June solstice (ephemeris)"]
    .map(name => allPartners.find(row => row.event === name));
  const link = handoff({ ...defaults, marsEra: "entire" }, selected, "51", catalogData.snapshot);
  const query = new URL(link.used, "https://example.org").searchParams;
  assert.ok(query.has("modeled", "1") && query.has("ocean", "m6") && !query.has("deep"));
  const groups = [readEvents(crossingSelection(data, query)), ...selected.map(({ file, event }) =>
    readEvents(readFileSync(new URL("../web/data/" + file, import.meta.url), "utf8")).filter(row => row.event === event))];
  for (const [guaranteed, width] of [[false, 51], [true, 80]]) {
    const find = n => latestRange(groups, parseDay(query.get("before")), n, guaranteed);
    assert.equal(find(width - 1), null);
    const hit = find(width);
    assert.equal(hit.last - hit.first, width);
    assert.deepEqual(hit.group.map(row => row.date), ["2020-05-04", "2020-04-30", "2020-06-20"]);
    assert.equal(hit.group[1].startDate, "2020-04-01");
  }
});

test("derived calendar rows verify their full input and retain both sources on replay", async () => {
  const catalog = JSON.parse(readFileSync(new URL("../dist/data/catalog.json", import.meta.url)));
  const params = new URL(eclipseLinks.marked, "https://example.org/CADENCE/").searchParams;
  const read = text => crossingSelection(JSON.parse(text), params);
  const input = readFileSync(new URL("../dist/data/" + file, import.meta.url));
  await assert.rejects(archiveEvents(file, new Response(input + " "), catalog, read), /does not match/);
  const records = await archiveEvents(file, new Response(input), catalog, read);
  catalog.series.push({ event: records[0].event, file, origin: "jpl", additionalOrigins: ["xhip"],
    kind: "Ephemeris", clock: "TDB" });
  const credits = selectedCredits(catalog, records);
  assert.deepEqual(Object.keys(credits.origins).sort(), ["jpl", "xhip"]);
  const fresh = () => readEvents(read(raw));
  const restored = fresh();
  restoreCredits(credits, restored);
  assert.deepEqual(selectedCredits(credits, restored), credits);
  for (const invalid of [["jpl"], ["absent"], "xhip", null]) {
    const corrupt = structuredClone(credits);
    corrupt.series[0].additionalOrigins = invalid;
    assert.throws(() => restoreCredits(corrupt, fresh()), /Invalid archive credits/);
  }
});
