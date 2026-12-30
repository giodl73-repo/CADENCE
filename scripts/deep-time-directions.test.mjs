import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ageFiles, presetSelection } from "../web/deep-time-data.js";
import { directionCsv, directionFields, directionStudy } from "../web/deep-time-directions.js";
import { compareAges } from "../web/deep-time-search.js";

const groups = new Map(ageFiles.flatMap(file =>
  Object.entries(JSON.parse(readFileSync(new URL("../web/data/" + file, import.meta.url))))
    .map(([id, group]) => [id, { id, file, ...group }])));
function scan(example, parameters = "", changes = {}) {
  const { ids, options } = presetSelection(example, new URLSearchParams(parameters));
  return directionStudy(compareAges(ids.map(id => groups.get(id)), { ...options, ...changes }), groups);
}

test("the search changes just one direction per variable with no duplicated archives", () => {
  for (const ids of [["chinaHigh"], ["plane", "chinaHigh"], ["chinaLow", "chinaHigh"],
    ["dh2High", "dh2LowBounds"], ["lr04High", "lr04HighUntuned"], ["custom:chinaHigh", "dh2Low"]]) {
    assert.deepEqual(directionFields(ids, groups), []);
  }
  const partial = new Map(groups);
  partial.delete("chinaLow");
  assert.deepEqual(directionFields(["chinaHigh", "tiltLow"], partial), []);
  const study = scan("archives", "chronology=untuned&dh2=bounds");
  assert.equal(study.rows.length, 64);
  assert.equal(new Set(study.rows.map(row => row.ids.join(","))).size, 64);
  for (const { ids } of study.rows) {
    assert.match(ids[3], /^lr04(High|Low)Untuned$/);
    assert.match(ids[5], /^dh2(High|Low)Bounds$/);
  }
  const empty = scan("caves", "", { younger: 3, older: 4 });
  assert.equal(empty.best, null);
  assert.equal(empty.rotations.length, 0);
  assert.ok(empty.rows.every(row => row.minimum === null && row.endMa === null && !row.fits));
});

test("the five-series table includes the misses and the current row", () => {
  const study = scan("caves");
  assert.equal(study.rows.length, 32);
  assert.equal(study.rows.filter(r => r.selected).length, 1);
  assert.equal(study.rows.find(r => r.selected).minimum, 5298);
  assert.equal(study.rows.filter(r => r.fits).length, 1);
  assert.deepEqual(study.rows[0], {
    ids: ["precessionLow", "tiltLow", "eccHigh", "chinaLow", "dh2High"],
    minimum: 1000, endMa: 0.31195, selected: false, fits: true,
  });
  assert.deepEqual(study.rotations.map(row => [row.name, row.withFit, row.accepted]),
    [["china", 65616, 533981], ["dh2", 97410, 545755]]);
  assert.deepEqual([2500, 5000, 10000, 15000].map(w => study.rows.filter(r => r.minimum <= w).length),
    [1, 1, 17, 32]);
  for (const [name, count, minimum, fits] of [["archives", 64, 5400, 0], ["cycles", 16, 1950, 7]]) {
    const other = scan(name);
    assert.equal(other.rows.length, count);
    assert.equal(other.best, minimum);
    assert.equal(other.rows.filter(r => r.fits).length, fits);
  }
});

test("the CSV records the age bounds and all alternatives with reopening links", () => {
  const study = scan("caves", "dh2=bounds", { rule: "guaranteed" });
  const lines = directionCsv(study, "b".repeat(64)).trim().split("\r\n");
  assert.equal(lines.length, 33);
  const headers = lines.shift().split(",");
  for (const [index, line] of lines.entries()) {
    const values = line.split(",");
    assert.equal(values.length, headers.length);
    const fields = Object.fromEntries(headers.map((name, k) => [name, values[k]]));
    const url = new URL(fields.relative_link, "https://example.org/CADENCE/");
    assert.equal(url.pathname, "/CADENCE/deep-time.html");
    assert.equal(url.searchParams.get("rule"), "guaranteed");
    assert.equal(url.searchParams.get("catalog"), "b".repeat(64));
    assert.deepEqual(url.searchParams.getAll("event"), study.rows[index].ids);
    assert.equal(Number(fields.min_span_years), study.rows[index].minimum);
    assert.equal(Number(fields.dh2_usable_offsets), study.rotations[1].accepted);
    assert.equal(Number(fields.best_of_all_years), 5074);
  }
});

// Independent dense oracle. Mark feasible ends on a calendar for each fixed
// sign combination. For every integer shift, explicitly place each of the
// moving samples and reject any cut at the edge, including in the other sign.
function countEveryShift(study, move) {
  const { options, choices, best } = study;
  const first = Math.round(options.older * 1e6);
  const n = first - Math.round(options.younger * 1e6) + 1;
  const whole = options.rule === "guaranteed";
  function ranges(id) {
    const rows = [];
    for (const [, a, b] of groups.get(id).entries) {
      const x = first - Math.round(b * 1e6);
      const y = first - Math.round(a * 1e6);
      if (whole ? x >= 0 && y < n : x < n && y >= 0) rows.push([Math.max(0, x), Math.min(n - 1, y)]);
    }
    return rows;
  }
  const fixed = choices.filter(field => field.name !== move).map(field =>
    field.ids.map(id => {
      const ends = new Uint8Array(n);
      for (const [a, b] of ranges(id)) {
        const lo = whole ? b : a, hi = Math.min(n - 1, (whole ? a : b) + best);
        if (lo <= hi) ends.fill(1, lo, hi + 1);
      }
      return ends;
    }));
  const allowed = new Uint8Array(n);
  const candidate = new Uint8Array(n);
  for (let i = 0; i < 2 ** fixed.length; i++) {
    candidate.fill(1);
    for (const [j, pair] of fixed.entries()) {
      const ends = pair[(i >> j) & 1];
      for (let t = 0; t < n; t++) candidate[t] &= ends[t];
    }
    for (let t = 0; t < n; t++) allowed[t] |= candidate[t];
  }
  const prefix = new Uint32Array(n + 1);
  for (let t = 0; t < n; t++) prefix[t + 1] = prefix[t] + allowed[t];
  const records = choices.find(field => field.name === move).ids.flatMap(ranges);
  let accepted = 0, withFit = 0;
  outer: for (let shift = 0; shift < n; shift++) {
    let fits = false;
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const a = (row[0] + shift) % n;
      const b = a + row[1] - row[0];
      if (b >= n) continue outer;
      const lo = whole ? b : a, hi = Math.min(n - 1, (whole ? a : b) + best);
      if (lo <= hi && prefix[hi + 1] > prefix[lo]) fits = true;
    }
    accepted++;
    if (fits) withFit++;
  }
  return [withFit, accepted, n];
}

test("repeat the full direction search at every offset of both caves and the marine stack", () => {
  for (const study of [scan("caves"), scan("caves", "dh2=bounds"),
    scan("caves", "", { rule: "guaranteed" }), scan("caves", "dh2=bounds", { rule: "guaranteed" }),
    scan("archives"), scan("cycles"), scan("cycles", "chronology=untuned")]) {
    for (const row of study.rotations) {
      assert.deepEqual([row.withFit, row.accepted, row.total], countEveryShift(study, row.name));
    }
  }
});
