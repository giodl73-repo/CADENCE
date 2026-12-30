import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ageFiles, defaults, modelSeries, presets, presetSelection } from "../web/deep-time-data.js";
import { compareAges, isModel, matchingRecords, minimumSpan } from "../web/deep-time-search.js";
import { omitOne, omissionRows, omissionCsv } from "../web/deep-time-omissions.js";

const data = Object.assign({}, ...ageFiles.map(name =>
  JSON.parse(readFileSync(new URL("../dist/data/" + name, import.meta.url)))));
function preset(key, rule = "possible") {
  const { ids, options } = presetSelection(key);
  return compareAges(ids.map(id => isModel(id) ? modelSeries(id) : { ...data[id], id }), { ...options, rule });
}

test("remove one condition without changing target, filtering or scenario for every preset", () => {
  for (const name of Object.keys(presets)) {
    for (const rule of ["possible", "guaranteed"]) {
      const full = preset(name, rule);
      const tests = [...omitOne(full)];
      if (full.series.length < 3) {
        assert.deepEqual(tests, []);
        continue;
      }
      const fresh = new Map(tests.map(({ omitted }) => {
        const trial = compareAges(full.series.filter(group => group !== omitted), full.options);
        return [omitted, { min: minimumSpan(trial), counts: matchingRecords(trial, trial.settings.width) }];
      }));
      for (const { id } of full.series) {
        const rows = omissionRows(full, tests, id);
        if (isModel(id)) {
          assert.deepEqual(rows, []);
          continue;
        }
        assert.equal(rows.length, full.series.length);
        for (const row of rows) {
          const { min, counts } = fresh.get(row.omitted);
          const { eligible, matched } = counts.find(item => item.id === id);
          assert.deepEqual([row.minimum, row.eligible, row.matched], [min, eligible, matched], name + " " + id);
          assert.equal(row.matched, rows[0].matched + row.extra.length);
          if (rows[0].minimum !== null) assert.ok(row.minimum !== null && row.minimum <= rows[0].minimum);
        }
      }
    }
  }
});

test("four-way ice comparison keeps the named peak, onset, and CSV indices distinct", () => {
  const c = preset("caloric");
  const rows = omissionRows(c, [...omitOne(c)], "terminationFull");
  assert.deepEqual(rows.map(r => [r.omitted?.id, r.matched, r.minimum, r.extra.map(x => x.name.split(" ")[0])]), [
    [undefined, 2, 1850, []], ["caloricSummerHigh", 2, 1850, []],
    ["precessionLow", 3, 1750, ["TIII"]], ["tiltHigh", 4, 850, ["TI", "TIII"]],
  ]);
  const lines = omissionCsv(c, rows, "terminationFull", "a77").trim().split("\r\n");
  assert.equal(lines.length, 5);
  assert.ok(lines[1].startsWith("a77,4,,0,650000,possible,5000,1850,6,2,0,"));
  assert.equal(lines.at(-1), "a77,4,3,0,650000,possible,5000,850,6,4,2,1|3");
  const caves = preset("archives");
  const byCave = omissionRows(caves, [...omitOne(caves)], "dh2Low");
  assert.deepEqual(byCave.filter(r => r.matched).map(r => [r.omitted.id, r.matched, r.minimum]), [["chinaHigh", 1, 4950]]);
});

function series(id, ages) {
  return { id, entries: ages.map(([lo, hi], i) => ["row " + i, lo / 1e6, hi / 1e6, "source"]) };
}

test("enumerating all allowable years independently checks new row identities and minimum spans", () => {
  const target = series("custom:T", [[0, 0], [0, 3], [3, 3], [6, 7], [6, 7], [8, 11], [12, 12]]);
  const groups = [target, series("A", [[1, 1], [8, 9]]), series("B", [[4, 6], [8, 8]]), series("C", [[2, 3], [8, 10]])];
  for (const rule of ["guaranteed", "possible"]) {
    for (let years = 0; years <= 9; years++) {
      const c = compareAges(groups, { ...defaults, rule, younger: .000001, older: .00001, width: years / 1e6 });
      const rows = omissionRows(c, [...omitOne(c)], target.id);
      const inside = ([, a, b]) => rule === "possible" ? a <= .00001 && b >= .000001 : a >= .000001 && b <= .00001;
      const eligible = target.entries.filter(inside);
      let baseline;
      for (const row of rows) {
        const rest = groups.slice(1).filter(g => g !== row.omitted);
        const hits = new Set();
        let minimum = null;
        for (let t = 1; t <= 10; t++) {
          for (let u = t; u <= 10; u++) {
            const fits = ([, a, b]) => rule === "possible" ? a <= u / 1e6 && b >= t / 1e6 :
              a >= t / 1e6 && b <= u / 1e6;
            if (!rest.every(g => g.entries.some(fits))) continue;
            for (const [i, record] of eligible.entries()) {
              if (!fits(record)) continue;
              minimum = Math.min(minimum ?? Infinity, u - t);
              if (u - t <= years) hits.add(i + 1);
            }
          }
        }
        baseline ??= hits;
        assert.equal(row.minimum, minimum);
        assert.equal(row.eligible, eligible.length);
        assert.equal(row.matched, hits.size);
        assert.deepEqual(row.extra.map(x => x.position), [...hits].filter(i => !baseline.has(i)).sort((a, b) => a - b));
      }
    }
  }
});

test("an empty series can block every span and only its omission admits the matching pair", () => {
  const c = compareAges([series("one", [[3, 3]]), series("two", [[5, 5]]), series("empty", [[99, 99]])],
    { ...defaults, younger: 0, older: .00001, width: .000002 });
  const tests = [...omitOne(c)];
  assert.deepEqual(omissionRows(c, tests, "one").map(row => [row.minimum, row.matched]), [[null, 0], [null, 0], [2, 1]]);
  assert.ok(omissionRows(c, tests, "empty").every(row => row.eligible === 0 && row.minimum === null));
});
