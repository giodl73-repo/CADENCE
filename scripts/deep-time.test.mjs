import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ageFiles, ageQuery, ageWarnings, alternativeBounds, alternativeChronology, loadGroupFile, modelSeries, presetSelection, presets, readAges, validateOptions } from "../web/deep-time-data.js";
import { archiveComparisons, compareAges, evidenceAt, formatAge, ma, matchingRecords, minimumSpan, modelGrid, modelEvents,
  shiftedBaseline, spanSensitivity, supportBands, survey, tick, validAge } from "../web/deep-time-search.js";
import { ageCredits, makeBundle, restoreBundle } from "../web/deep-time-bundle.js";
import { chartBounds } from "../web/deep-time-chart.js";
import { galacticPhases } from "../web/galactic-events.js";

const point = time => ({ startDay: time, day: time });
const data = file => readFileSync(new URL("../dist/data/" + file, import.meta.url));
const catalog = JSON.parse(data("catalog.json"));
const geology = JSON.parse(data("earth-history.json"));
const groups = new Map();
for (const file of ageFiles) {
  for (const group of await loadGroupFile(file, new Response(data(file)), catalog)) groups.set(group.id, group);
}
function preset(key, values = {}) {
  const { ids, options } = presetSelection(key);
  return compareAges(ids.map(id => groups.get(id) ?? modelSeries(id)), { ...options, ...values });
}

test("the K–Pg age comparison needs all three source series", () => {
  const series = ["chicxulub", "kpg", "deccan"].map(id => geology[id].entries.map(([, younger, older]) =>
    ({ startDay: tick(older), day: tick(younger) })));
  const settings = { first: tick(67), last: tick(65), width: 20000, guaranteed: false };
  assert.deepEqual(survey([series], settings), [[[tick(66.066), tick(65.98)]]]);
  assert.deepEqual(survey([series], { ...settings, guaranteed: true }), [[]]);
});

test("pairwise matches do not produce a false shared window", () => {
  const rows = [[point(10), point(30)], [point(10), point(20)], [point(20), point(30)]];
  const settings = { first: 0, last: 40, width: 0, guaranteed: false };
  assert.ok(survey([[rows[0], rows[1]]], settings)[0].length);
  assert.ok(survey([[rows[0], rows[2]]], settings)[0].length);
  assert.ok(survey([[rows[1], rows[2]]], settings)[0].length);
  assert.deepEqual(survey([rows], settings), [[]]);
});

test("model support changes across overlapping end-age bands", () => {
  assert.deepEqual(supportBands([[[0, 2]], [[2, 4]], []]), [
    { first: 0, last: 1, count: 1 }, { first: 2, last: 2, count: 2 }, { first: 3, last: 4, count: 1 },
  ]);
  const grid = modelGrid(160, 68, 8);
  assert.equal(grid.length, 27);
  assert.deepEqual(modelEvents("plane", grid[13]).slice(0, 3).map(event => event.day), [-25000000, -59000000, -93000000]);
});

test("the shifted baseline repeats the same experiment across models", () => {
  const scenarios = [[[point(15)], [point(15)]], [[point(15)], [point(16)]]];
  const settings = { first: 0, last: 19, width: 0, guaranteed: false };
  const result = shiftedBaseline(scenarios, settings);
  assert.equal(result.observed, 1);
  assert.equal(result.accepted, 99);
  assert.deepEqual(shiftedBaseline(scenarios, settings), result);
});

test("phase coordinates agree with the modeled turning points and crossings", () => {
  const model = { radial: 160, vertical: 68, phase: 8 };
  assert.equal(galacticPhases(12, model)[0], 0);
  assert.equal(galacticPhases(92, model)[0], 0.5);
  assert.equal(galacticPhases(25, model)[1], 0.25);
  assert.equal(galacticPhases(59, model)[1], 0.75);
  assert.equal(galacticPhases(230, model)[2], 0);
});

test("the age index has the same labels, bounds and sources as the five archives", async () => {
  assert.equal(groups.size, 47);
  let count = 0;
  for (const item of catalog.ageSeries) {
    const group = groups.get(item.id);
    assert.deepEqual(group.entries.map(row => row.slice(1, 3)), item.spans);
    assert.equal(group.entries.length, item.count);
    for (const key of ["file", "origin", "kind", "label", "topic", "clock", "note"]) assert.equal(group[key], item[key]);
    const refs = Object.values(catalog.origins[group.origin].refs);
    assert.ok(group.entries.every(row => refs.includes(row[3])));
    count += item.count;
  }
  assert.equal(count, 2047);
  const inputs = new Map(catalog.datasets.map(row => [row.file, row]));
  assert.equal(inputs.get("orbital-ages.json").derivedFrom["climate-records.json"], inputs.get("climate-records.json").sha256);
  await assert.rejects(loadGroupFile(ageFiles[0], new Response("{}"), catalog), /differs from catalog/);
  assert.equal((await loadGroupFile(ageFiles[0], new Response(data(ageFiles[0])))).length, 13);
});

test("age inputs preserve a one-year separation and reject sub-year imports", () => {
  const header = "event\tyounger_ma\tolder_ma\tsource\n";
  for (const age of [0, 0.000001, 0.019, 0.0265, 0.000101, 251.978, 549.999999, 550]) {
    assert.ok(validAge(age));
    assert.equal(ma(tick(age)), age);
  }
  assert.equal(formatAge(tick(0)), "0");
  assert.equal(formatAge(tick(0.018951)), "0.018951");
  for (const value of ["0xFF", "-1", "550.000001", "1.0000002", "", "Infinity", "0.00000001"]) {
    assert.throws(() => readAges(header + "A\t" + value + "\t" + value + "\tSource"), /row 2/);
  }
  assert.throws(() => readAges("event\tdate\tsource\nEclipse\t2026-01-01\tTest"), /four TSV/);
  assert.throws(() => readAges(header + "A\t1\t0\tTest"), /row 2/);
  assert.throws(() => readAges(header + "A\t0\t1\tTest\nA\t0\t1\t"), /row 3/);
  const records = readAges(header + "A\t0.019901\t0.019901\tX\nB\t0.019902\t0.019902\tY");
  const result = compareAges([...records.values()], { ...presetSelection("ice").options, width: 0 });
  assert.equal(minimumSpan(result), 1);
  assert.equal(result.bands.length, 0);
  assert.throws(() => validateOptions({ ...result.options, width: 0.0000005 }), /whole years/);
  assert.throws(() => validateOptions({ ...result.options, vertical: 0 }), /teaching-model/);
  assert.throws(() => validateOptions({ ...result.options, rule: "loose" }), /age-range/);
});

test("two thousand years are not sufficient for the glacial triple and the complete bounds take 9,500", () => {
  assert.equal(minimumSpan(preset("ice")), 2950);
  assert.equal(minimumSpan(preset("ice", { rule: "guaranteed" })), 9500);
  for (const [rule, width] of [["possible", 2950], ["guaranteed", 9500]]) {
    assert.equal(preset("ice", { rule, width: ma(width - 1) }).bands.length, 0);
    assert.equal(preset("ice", { rule, width: ma(width) }).bands.length, 1);
  }
  assert.deepEqual(preset("ice").bands, [{ first: -19000, last: -18950, count: 1 }]);
  assert.equal(minimumSpan(preset("cycles")), 4950);
  assert.equal(minimumSpan(preset("cycles", { rule: "guaranteed" })), 8950);
  assert.equal(minimumSpan(preset("cloud-mpt")), 750000);
  assert.equal(minimumSpan(preset("cloud")), 0);
  assert.equal(minimumSpan(preset("ice", { older: 0.018 })), null);
  const clipped = preset("ice", { younger: 0.019 });
  const { groups: rows } = evidenceAt(clipped, -19000);
  assert.equal(rows[1][0].day, -19000);
  assert.equal(rows[1][0].younger, -17000);
  assert.equal(evidenceAt(clipped, -18500), null);
  assert.equal(minimumSpan(preset("ice", { younger: 0.019, rule: "guaranteed" })), null);
});

test("minimum span agrees with independent exhaustive time windows in seeded calendars", () => {
  let seed = 23041986;
  const random = n => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) >>> 8) % n;
  for (let i = 0; i < 500; i++) {
    const series = Array.from({ length: 2 + random(3) }, (_, index) => ({
      id: "custom:" + index, entries: Array.from({ length: 1 + random(4) }, () => {
        const a = random(24);
        return ["test", ma(a), ma(a + random(6)), "test"];
      }),
    }));
    const ages = series.map(group => group.entries.map(row => [-tick(row[1]), -tick(row[2])]));
    for (const rule of ["possible", "guaranteed"]) {
      let best = null;
      // Try all pairs of integer-year endpoints. No calls to sweep or clipping functions.
      for (let y = 3; y <= 21; y++) for (let o = y; o <= 21; o++) {
        if (ages.every(rows => rows.some(([a, b]) => rule === "possible" ?
          a <= o && b >= y : a >= y && b <= o))) best = Math.min(best ?? Infinity, o - y);
      }
      const result = compareAges(series, { younger: ma(3), older: ma(21), width: 0, rule });
      assert.equal(minimumSpan(result), best);
    }
  }
});

test("all presets replay the same windows and individual supporting model variants", () => {
  for (const key of Object.keys(presets)) {
    const value = preset(key);
    const credits = ageCredits(catalog, value.series);
    const baseline = shiftedBaseline(value.scenarios, value.settings);
    const bundle = makeBundle(value, credits, baseline);
    const { comparison, resultChanged, variantsChanged, ...saved } = restoreBundle(JSON.parse(JSON.stringify(bundle)));
    assert.deepEqual(saved, { credits, baseline });
    assert.equal(resultChanged, false);
    assert.equal(variantsChanged, false);
    assert.deepEqual(comparison.scenarios, value.scenarios);
    assert.deepEqual(comparison.results, value.results);
    assert.deepEqual(comparison.bands, value.bands);
    assert.deepEqual(shiftedBaseline(comparison.scenarios, comparison.settings), baseline);
    const params = ageQuery(value.series.map(item => item.id), value.options, credits.snapshot);
    assert.deepEqual(params.getAll("event"), presets[key][0]);
    assert.equal(params.get("catalog"), catalog.snapshot);
  }
  const result = preset("galactic");
  assert.equal(result.variants.length, 27);
  assert.equal(result.supporting, 5);
  assert.equal(result.bands[0].last, -250000000);
  assert.equal(minimumSpan(result), 2000000);
  const changed = structuredClone(makeBundle(result));
  changed.variants[0].ages.plane[0] += 1;
  changed.result.bands = [];
  const restored = restoreBundle(changed);
  assert.equal(restored.variantsChanged, true);
  assert.equal(restored.resultChanged, true);
  assert.equal(restored.credits, undefined);
  assert.deepEqual(restored.comparison.variants, changed.variants);
});

test("incomplete variants, mixed clocks, corrupt bounds and borrowed credits are rejected", () => {
  const galactic = preset("galactic");
  const bundle = makeBundle(galactic, ageCredits(catalog, galactic.series));
  for (const change of [
    v => v.format = "Calendar",
    v => v.options.width = -1,
    v => v.variants.pop(),
    v => v.variants[0].model.radial++,
    v => v.variants[0].ages.inner.unshift(552),
    v => v.variants[0].ages.plane = [null],
    v => v.series[0].file = "earth-history.json",
    v => v.series.push(v.series[2]),
    v => v.series[2].entries[0][1] = 290,
    v => v.series[2].entries[0][1] = "2000-01-01",
    v => v.series[2].entries[0][3] = "Unrelated",
    v => v.series[2].id = "custom:" + v.series[2].label,
    v => v.credits.files["earth-history.json"].sha256 = "bad",
    v => v.credits.origins.xhip = catalog.origins.xhip,
    v => v.credits.origins.burgess.refs.bad = "javascript:example",
    v => v.baseline = { accepted: 1, atLeast: 2, observed: 0 },
  ]) {
    const bad = structuredClone(bundle);
    change(bad);
    assert.throws(() => restoreBundle(bad));
  }
});

test("a private name collision carries only selected local rows and no archive credit", () => {
  const name = groups.get("lgm").label;
  const incoming = readAges("event\tyounger_ma\tolder_ma\tsource\r\n" +
    name + "\t0.019\t0.021\tLocal\r\nUnselected\t1\t1\tPRIVATE\r\n" +
    name + "\t0.02\t0.022\tLocal\r\n");
  const selected = [incoming.get("custom:" + name), groups.get("periDecember")];
  const result = compareAges(selected, presetSelection("ice").options);
  const credits = ageCredits(catalog, selected);
  assert.deepEqual(Object.keys(credits.origins), ["la04"]);
  const text = JSON.stringify(makeBundle(result, credits));
  assert.ok(!text.includes("PRIVATE"));
  assert.ok(!text.includes("clarkLgm"));
  const restored = restoreBundle(JSON.parse(text));
  assert.deepEqual(restored.comparison.series[0].entries, selected[0].entries);
  assert.equal(restored.resultChanged, false);
});

test("record coverage counts each original interval once across partners and model variants", () => {
  const cycles = preset("cycles");
  const columns = spanSensitivity(cycles, minimumSpan(cycles));
  assert.deepEqual(columns.map(c => [c.years, ...c.records.map(row => row.matched)]),
    [[0, 0, 0, 0, 0], [2500, 0, 0, 0, 0], [5000, 1, 1, 1, 1], [10000, 1, 1, 1, 1]]);
  assert.deepEqual(columns[2].records.map(row => row.eligible), [37, 19, 12, 19]);
  for (const key of Object.keys(presets)) {
    for (const rule of ["possible", "guaranteed"]) {
      const result = preset(key, { rule });
      for (const { records, years } of spanSensitivity(result, minimumSpan(result))) {
        for (const { id, eligible, matched } of records) {
          const index = result.series.findIndex(group => group.id === id);
          // Independently rerun the joint search for every single fixed record.
          const expected = result.scenarios[0][index].filter(row =>
            result.scenarios.some(groups => survey([groups.map((rows, i) => i === index ? [row] : rows)],
              { ...result.settings, width: years })[0].length)).length;
          assert.equal(eligible, result.scenarios[0][index].length);
          assert.equal(matched, expected, key + " " + rule + " " + id);
        }
      }
    }
  }
  assert.deepEqual(matchingRecords(preset("galactic"), 10000000), [{ id: "extinction", eligible: 1, matched: 1 }]);
});

test("changing the chronology keeps the same isotope features and recalculates all timing results", () => {
  const alternate = (name, options = {}) => {
    const result = preset(name, options);
    const ids = result.series.map(row => row.id);
    const other = alternativeChronology(ids);
    assert.deepEqual(alternativeChronology(other), ids);
    return compareAges(other.map(id => groups.get(id)), result.options);
  };
  assert.equal(alternativeChronology(["plane", "inner"]), null);
  assert.equal(alternativeChronology(["lr04High", "lr04LowUntuned"]), null);
  for (const key of ["lr04High", "lr04Low"]) {
    const rows = groups.get(key).entries;
    const other = groups.get(key + "Untuned").entries;
    assert.equal(rows.length, other.length);
    for (const [index, [name]] of rows.entries()) assert.ok(other[index][0].startsWith(name + " · untuned age "));
  }
  const result = alternate("cycles");
  assert.equal(minimumSpan(result), 2000);
  assert.equal(minimumSpan(alternate("cycles", { rule: "guaranteed" })), 6000);
  assert.equal(minimumSpan(alternate("ice")), 3500);
  assert.deepEqual(result.bands, [{ first: -112950, last: -110950, count: 1 }]);
  assert.match(evidenceAt(result, -110950).groups[3][0].name, /109 ka BP · untuned age 113.02 ka BP/);
  const credits = ageCredits(catalog, result.series);
  assert.deepEqual(Object.keys(credits.origins), ["la04", "lr04Untuned"]);
  const archived = restoreBundle(JSON.parse(JSON.stringify(makeBundle(result, credits))));
  assert.deepEqual(archived.comparison.bands, result.bands);
  assert.equal(archived.resultChanged, false);
  for (const [young, old, tuned, untuned, size] of [
    [0, 0.8, [0, 0, 1, 1, 4, 6], [0, 1, 1, 2, 4, 4], 19],
    [0.8, 2, [0, 0, 0, 6, 9, 11], [0, 0, 2, 6, 9, 11], 29],
  ]) {
    for (const [compute, expected] of [[preset, tuned], [alternate, untuned]]) {
      const comparison = compute("cycles", { younger: young, older: old });
      const rows = [0, 2500, 5000, 10000, 15000, 20000].map(width => matchingRecords(comparison, width).at(-1));
      assert.deepEqual(rows.map(row => row.matched), expected);
      assert.ok(rows.every(row => row.eligible === size));
    }
  }
});

test("a zoomed view keeps the highlighted window, including both ends of the search", () => {
  const settings = { first: -800000, last: 0, width: 5000 };
  for (const time of [-800000, -799999, -109950, -1000, 0]) {
    const view = chartBounds(settings, time);
    assert.ok(view.first >= settings.first && view.last <= settings.last);
    assert.ok(view.first <= Math.max(settings.first, time - settings.width) && time <= view.last);
    assert.ok(view.last - view.first < settings.last - settings.first);
  }
  assert.deepEqual(chartBounds({ ...settings, width: 800000 }, -20000), { first: -800000, last: 0 });
  assert.deepEqual(chartBounds({ first: -42, last: -42, width: 0 }, -42), { first: -42, last: -42 });
});

// An independent reference calculation. For a chosen end age, ask how far
// back each series forces us to reach. The optimum is attained at a record
// start (possible) or finish (guaranteed). No window merging or span search.
function endpointMinimum({ scenarios: [records], settings: { guaranteed } }) {
  const ends = records.flat().map(row => guaranteed ? row.day : row.startDay);
  let best = Infinity;
  for (const end of ends) {
    let required = 0;
    for (const group of records) {
      const distances = group.map(({ startDay, day }) => {
        if (guaranteed) return day <= end ? end - startDay : Infinity;
        return startDay <= end ? Math.max(0, end - day) : Infinity;
      });
      required = Math.max(required, Math.min(...distances));
    }
    best = Math.min(required, best);
  }
  return best === Infinity ? null : best;
}

test("an orbit can fit the two caves separately and miss the combined window", () => {
  const value = preset("caves");
  assert.deepEqual(archiveComparisons(value).map(row => [row.bands, row.minimum]),
    [[1, 2000], [1, 2450], [1, 4848], [0, 5298]]);
  assert.equal(preset("caves", { width: 0.005297 }).bands.length, 0);
  const nearest = preset("caves", { width: 0.005298 });
  assert.deepEqual(nearest.bands, [{ first: -110102, last: -110102, count: 1 }]);
  const evidence = evidenceAt(nearest, -110102).groups;
  assert.match(evidence[3][0].name, /115,500 yr BP/);
  assert.match(evidence[4][0].name, /109,998 yr BP/);
  assert.equal(minimumSpan(preset("caves", { rule: "guaranteed" })), 7056);
  const out = preset("caves", { younger: 0.7, older: 0.8 });
  assert.equal(archiveComparisons(out).at(-1).minimum, null);
  for (const name of ["cycles", "earth", "galactic", "ice"]) assert.deepEqual(archiveComparisons(preset(name)), []);
});

test("the 2σ switch changes Nevada bounds alone and preserves paired evidence", () => {
  const ids = presets.caves[0];
  assert.deepEqual(alternativeBounds(alternativeBounds(ids)), ids);
  assert.equal(alternativeBounds(["dh2Low", "dh2HighBounds"]), null);
  assert.equal(alternativeBounds(["dh2Low", "dh2LowBounds"]), null);
  assert.match(ageWarnings(["dh2Low", "dh2LowBounds"]).join(" "), /same samples/);
  assert.equal(alternativeBounds(["chinaHigh"]), null);
  for (const id of ["dh2High", "dh2Low"]) {
    const main = groups.get(id).entries, bounds = groups.get(id + "Bounds").entries;
    assert.equal(bounds.length, 14);
    for (let i = 0; i < bounds.length; i++) {
      const [name, younger, older, url] = bounds[i];
      assert.equal(main[i][0], name);
      assert.equal(main[i][3], url);
      const center = (younger + older) / 2;
      assert.ok(main[i][1] < center && center < main[i][2]);
      assert.doesNotMatch(name, /234,166 yr BP/);
    }
  }
  const { ids: alternate, options } = presetSelection("caves", new URLSearchParams("dh2=bounds"));
  const result = compareAges(alternate.map(id => groups.get(id)), options);
  assert.deepEqual(result.bands, [{ first: -110935, last: -110400, count: 1 }]);
  assert.deepEqual(archiveComparisons(result).map(row => row.minimum), [2000, 2450, 4015, 4465]);
  const credits = ageCredits(catalog, result.series);
  assert.deepEqual(Object.keys(credits.origins), ["la04", "cheng2016", "wendt2025"]);
  assert.equal(Object.keys(credits.files["cave-ages.json"].derivedFrom).length, 2);
  assert.deepEqual(archiveComparisons(restoreBundle(makeBundle(result, credits)).comparison), archiveComparisons(result));
});

test("marine chronology and Nevada uncertainty switches commute across all combinations", () => {
  const primary = presets.archives[0];
  assert.deepEqual(alternativeBounds(alternativeChronology(primary)), alternativeChronology(alternativeBounds(primary)));
  for (const [query, possible, guaranteed] of [
    ["", 5400, 8950], ["chronology=untuned", 5298, 7056],
    ["dh2=bounds", 5400, 8950], ["chronology=untuned&dh2=bounds", 4465, 7889],
  ]) {
    const { ids, options } = presetSelection("archives", new URLSearchParams(query));
    for (const [rule, expected] of [["possible", possible], ["guaranteed", guaranteed]]) {
      const evaluate = width => compareAges(ids.map(id => groups.get(id)), { ...options, rule, width });
      const result = evaluate(options.width);
      assert.equal(minimumSpan(result), expected);
      assert.equal(endpointMinimum(result), expected);
      assert.equal(archiveComparisons(result).at(-1).minimum, expected);
      assert.equal(evaluate((expected - 1) / 1e6).bands.length, 0);
      assert.equal(evaluate(expected / 1e6).bands.length, 1);
    }
  }
});

test("vary the orbital and regional signs under both rules, including negative controls", () => {
  for (const pole of ["tiltHigh", "tiltLow"]) for (const phase of ["precessionHigh", "precessionLow"]) {
    for (const oval of ["eccHigh", "eccLow"]) for (const cn of ["chinaHigh", "chinaLow"]) {
      for (const dh2 of ["dh2High", "dh2Low", "dh2HighBounds", "dh2LowBounds"]) {
        const series = [phase, pole, oval, cn, dh2].map(id => groups.get(id));
        for (const rule of ["possible", "guaranteed"]) {
          const result = compareAges(series, { ...presetSelection("caves").options, rule });
          assert.equal(minimumSpan(result), endpointMinimum(result));
        }
      }
    }
  }
});
