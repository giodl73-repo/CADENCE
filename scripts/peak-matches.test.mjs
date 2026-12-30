import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compareAges, matchingRecords } from "../web/deep-time-search.js";
import { comparePeaks, peakCurve, peakMeasures, peakCsv, readHistories } from "../web/peak-matches.js";

const file = key => readFileSync(new URL("../dist/" + key, import.meta.url));
const data = key => JSON.parse(file("data/" + key + ".json"));
const { instance: { exports: wasm } } = await WebAssembly.instantiate(file("cadence.wasm"));
const orbit = data("climate-records").la2004.map(([t, ...elements]) => [-t - .05, ...elements]);
const groups = data("glacial-onsets");
const archived = { ...data("orbital-ages"), ...groups };
const histories = readHistories(groups);
const points = file("data/spratt-lisiecki-v2.tsv").toString().split("*/")[1].trim().split(/\r?\n/).slice(1)
  .map(row => row.split("\t")).filter(row => Number(row[0]) >= 5).map(row => [Number(row[0]), Number(row[5])]);
const curves = Object.fromEntries(Object.keys(peakMeasures).map(key => [key, peakCurve(wasm, orbit, key)]));
const options = { key: "solstice", radius: 1, rule: "possible", events: "full", width: 5000, lead: 20, strength: 100 };
function study(overrides = {}) {
  const opts = { ...options, ...overrides };
  return comparePeaks(curves[opts.key], points, histories, opts);
}

test("live peaks reproduce archived Deep Time matches, including clipped range edges", () => {
  for (const [key, { id }] of Object.entries(peakMeasures)) {
    if (!id) continue;
    for (const events of ["full", "all"]) {
      const series = [id + "High", events === "full" ? "terminationFull" : "terminationAll"]
        .map(id => ({ id, ...archived[id] }));
      for (const rule of ["possible", "guaranteed"]) {
        for (const width of [0, 500, 5000, 7500, 15000]) {
          const live = study({ key, rule, width, events });
          const archive = compareAges(series, { younger: 0, older: .65, rule, width: width / 1e6 });
          const [a, b] = matchingRecords(archive, width);
          assert.deepEqual([live.eligible, live.matched.count, live.onsets.length, live.hits.size],
            [a.eligible, a.matched, b.eligible, b.matched], [key, rule, width, events].join(" "));
        }
      }
    }
  }
  assert.equal(study({ key: "excess" }).rows.at(-1).high, 650000);
  assert.equal(study({ rule: "guaranteed" }).eligible, 29);
});

test("the strongest two peaks distinguish full from partial events and the other direction has its own count", () => {
  const s = study();
  assert.equal(histories.size, 9);
  assert.deepEqual([s.hits.size, s.matched.count, s.eligible, s.missed.count], [5, 5, 30, 25]);
  assert.deepEqual(s.rows.filter(r => r.matches.length).map(r => [r.age, r.count]),
    [[10950, 119], [126950, 495], [242950, 1000], [333950, 993], [425950, 983]]);
  assert.deepEqual([s.matched.level, s.missed.level, s.overlaps], [-93.03, -36.11, 0]);
  assert.equal(study({ lead: 10 }).overlaps, 1);
  const all = study({ events: "all" });
  assert.deepEqual([all.hits.size, all.matched.count, all.eligible], [8, 8, 30]);
  const top = all.rows.toSorted((a, b) => b.value - a.value).slice(0, 2);
  assert.deepEqual(top.map(r => [r.age, ...r.matches, r.count]), [[219950, "TIIIa*", 1000], [577950, "TVIIa*", 384]]);
  assert.equal(study({ rule: "central" }).matched.count, 3);
  assert.equal(study({ rule: "guaranteed" }).matched.count, 0);
  const wide = study({ width: 10000 });
  assert.deepEqual([wide.hits.size, wide.matched.count], [6, 7]);
});

test("caloric definitions, peak neighborhood and rank filters stay separate", () => {
  const continuous = study({ key: "caloric", radius: 4 });
  const table = study({ key: "table", radius: 4 });
  const adjacent = study({ key: "table" });
  assert.deepEqual([continuous.eligible, continuous.matched.count, table.eligible, table.matched.count,
    adjacent.eligible, adjacent.matched.count, adjacent.hits.size], [25, 4, 25, 3, 45, 6, 4]);
  const quarter = study({ strength: 25 });
  assert.deepEqual([quarter.matched.count, quarter.missed.count, quarter.eligible], [3, 5, 8]);
  const csv = peakCsv(quarter, "local").trim().split("\r\n").map(line => line.split(","));
  assert.equal(csv.length, 31);
  assert.ok(csv.every(line => line.length === 21));
  assert.equal(csv[1][0], "local");
  assert.equal(csv.slice(1).filter(line => line[13] === "1").length, 8);
  assert.equal(csv[1][17], "119");
  const flat = curves.solstice.map(() => 1);
  assert.equal(comparePeaks(flat, [], null, options).eligible, 0);
  flat[50] = flat[100] = flat[170] = 2;
  assert.equal(comparePeaks(flat, [], null, { ...options, strength: 25 }).eligible, 3);
});

test("retain published bounds on missing data and count at most one match per age model", () => {
  const edited = structuredClone(groups);
  edited.terminationAll.onsets[2].drawsBP.pop();
  assert.equal(readHistories(edited), null);
  assert.equal(readHistories({}), null);
  const s = comparePeaks(curves.solstice, [], null, options);
  assert.equal(s.hits.size, 5);
  assert.equal(s.rows[0].count, null);
  assert.equal(s.matched.level, null);
  const fixed = new Map(Array.from(histories.keys(), name => [name, [10950, 10950, 42000]]));
  assert.equal(comparePeaks(curves.solstice, points, fixed, options).rows[0].count, 2);
});
