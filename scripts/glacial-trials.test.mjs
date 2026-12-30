import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { presetSelection } from "../web/deep-time-data.js";
import { glacialStudy, lagGrid, lagCsv } from "../web/glacial-chronology.js";
import { choiceLabel, closestLag, lagMaxima, matchesChoice, trialChoices, trialInputs, trialStudy, trialCsv }
  from "../web/glacial-trials.js";
import { compareAges } from "../web/deep-time-search.js";

const data = ["glacial-onsets.json", "orbital-ages.json"];
const groups = new Map(data.flatMap(file =>
  Object.entries(JSON.parse(readFileSync(new URL("../web/data/" + file, import.meta.url))))
    .map(([id, row]) => [id, { ...row, id, file }])));
const { options } = presetSelection("terminations");
const testChoice = ["precessionLow", "tiltHigh"];

test("search 26 nonempty orbital choices and 10 individual sunlight extremes without duplicates", () => {
  assert.equal(trialInputs.length, 16);
  assert.equal(new Set(trialChoices.map(ids => ids.join("+"))).size, 36);
  for (const id of trialInputs) assert.ok(groups.has(id), id);
  for (const ids of trialChoices) {
    assert.equal(new Set(ids.map(id => id.replace(/(High|Low)$/, ""))).size, ids.length);
    assert.ok(!choiceLabel(ids).includes("undefined"));
  }
  assert.equal(trialChoices.filter(ids => ids.length === 1).length, 16);
  assert.equal(trialChoices.filter(ids => ids.length === 2).length, 12);
  assert.equal(trialChoices.filter(ids => ids.length === 3).length, 8);
  assert.equal(closestLag([-5000, -1000, 1000, 3000]), -1000);
  assert.equal(closestLag(lagGrid), 0);
});

test("sliding maxima include both lag endpoints, circular wraps, ties and uneven final steps", () => {
  for (const n of [20001, 23456, 36000, 99531]) {
    const sample = Uint16Array.from({ length: n }, (_, i) => 997 * i % 9001);
    sample.fill(42, 11547, 13679);
    sample[n - 1] = 9000;
    const peaks = new Uint16Array(n);
    lagMaxima(sample, peaks);
    for (let i = 0; i < n; i++) {
      let expected = 0;
      for (let j = -10; j <= 10; j++) expected = Math.max(expected, sample[(i + j * 1000 + n) % n]);
      assert.equal(peaks[i], expected);
    }
  }
});

test("rank both zero and the searched maximum across 36 synchronized choices for six and nine onsets", () => {
  for (const [id, accepted, peak, count, adjusted] of [
    ["terminationFull", 485293, 3829, 2321, 35572], ["terminationAll", 391932, 4656, 3960, 69144],
  ]) {
    const onset = groups.get(id);
    const study = trialStudy(groups, onset, options);
    assert.equal(study.accepted, accepted);
    assert.equal(study.rows.length, 36);
    const row = study.rows.find(r => matchesChoice(r.ids, new Set([id, ...testChoice])));
    assert.deepEqual(row.best, { fits: peak, asGood: count, any: adjusted });
    assert.deepEqual(row.lags, [-5000]);
    if (id === "terminationFull") {
      assert.deepEqual(row.zero, { fits: 1453, asGood: 89654, any: 467336 });
      const top = study.rows.find(r => r.ids[0] === "brightEnergyLow");
      assert.deepEqual(top.best, { fits: 4920, asGood: 992, any: 14614 });
      assert.deepEqual(top.lags, [10000]);
    }
    for (const key of ["zero", "best"]) {
      const ordered = [...study.rows].sort((a,b) => a[key].asGood - b[key].asGood);
      let previous = 0;
      for (const record of ordered) {
        const { asGood, any } = record[key];
        assert.ok(1 <= asGood && asGood <= any && any <= accepted && previous <= any);
        previous = any;
      }
    }
    const csv = trialCsv(study, "abcdef").trim().split("\r\n");
    assert.equal(csv.length, 37);
    for (const line of csv.slice(1)) {
      const fields = line.split(",");
      assert.equal(fields.length, 18);
      const { searchParams: params } = new URL(fields.at(-1), "https://example.org/CADENCE/");
      assert.deepEqual(params.getAll("event"), [...fields[1].split("+"), id]);
      assert.equal(params.get("catalog"), "abcdef");
      assert.equal(Number(params.get("lag")) * 1000, closestLag(fields[15].split(" ").map(Number)));
    }
  }
});

test("small subsets, complete ties, impossible settings and single-choice counts agree", () => {
  const onset = groups.get("terminationFull");
  assert.throws(() => trialStudy(groups, onset, { ...options, older: 1 }), /654/);
  assert.throws(() => trialStudy(groups, groups.get("tiltHigh"), options), /onset/);
  const local = { ...options, younger: .115, older: .156, width: .003 };
  const study = trialStudy(groups, onset, local);
  for (const row of study.rows) {
    const comparison = compareAges([onset, ...row.ids.map(id => groups.get(id))], local);
    const s = glacialStudy(comparison);
    assert.equal(study.scanSize, s.scanSize);
    assert.equal(study.accepted, s.control.accepted);
    assert.equal(row.zero.asGood, s.control.atZero);
    assert.equal(row.best.asGood, s.control.atBest);
    assert.equal(row.best.fits, Math.max(...s.scan.map(x => x.matches)));
  }
  const tied = trialStudy(groups, onset, { ...local, width: 0, rule: "guaranteed" });
  assert.ok(tied.rows.every(r => r.best.any === tied.accepted && r.best.asGood === tied.accepted));
});

test("each lag, in the table and the CSV, equals the sum of the individual event contributions", () => {
  const value = compareAges([...testChoice, "terminationFull"].map(id => groups.get(id)), options);
  const s = glacialStudy(value);
  const lines = lagCsv(value, s, "abc").trim().split("\r\n");
  const headings = lines.shift().split(",");
  for (const [j, row] of s.scan.entries()) {
    const fields = lines[j].split(",");
    assert.equal(fields.length, headings.length);
    assert.equal(s.rows.reduce((v, r) => v + r.lagMatches[j], 0), row.matches);
    assert.equal(s.rows.reduce((v, r) => v + r.scanEligible, 0), s.scanSize);
    for (const event of s.rows) assert.equal(Number(fields[headings.indexOf(event.name + "_fits")]), event.lagMatches[j]);
  }
  assert.deepEqual(s.rows.map(r => r.lagMatches[5]), [1000, 922, 0, 960, 0, 947]);
});
