import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ageFiles, ageWarnings, presetSelection } from "../web/deep-time-data.js";
import { ageCredits, makeBundle, restoreBundle } from "../web/deep-time-bundle.js";
import { compareAges, matchingRecords, minimumSpan } from "../web/deep-time-search.js";
import { glacialCsv, glacialStudy, validOnsets } from "../web/glacial-chronology.js";
import { terminations } from "../web/termination-ages.js";

const data = file => JSON.parse(readFileSync(new URL("../dist/data/" + file, import.meta.url)));
const groups = new Map(ageFiles.flatMap(file =>
  Object.entries(data(file)).map(([id, group]) => [id, { ...group, id, file }])));
const base = presetSelection("terminations");
const compare = (changes = {}, events = base.ids) =>
  compareAges(events.map(id => groups.get(id)), { ...base.options, ...changes });
const all = presetSelection("terminations", new URLSearchParams("onsets=all")).ids;

test("the two event sets keep the same point ages, limits and model columns", () => {
  const full = groups.get("terminationFull");
  const expanded = groups.get("terminationAll");
  assert.ok(validOnsets(full) && validOnsets(expanded));
  assert.deepEqual(full.onsets, expanded.onsets.filter(event => !event.name.endsWith("*")));
  for (const [i, [name, point, lo, hi]] of terminations.entries()) {
    assert.equal(expanded.onsets[i].name, name);
    assert.equal(expanded.onsets[i].yearsBP, Math.round(point * 1e3));
    assert.deepEqual(expanded.entries[i].slice(1, 3), [Math.round(lo * 1e3) / 1e6, Math.round(hi * 1e3) / 1e6]);
  }
  const duplicate = [...all, "terminationFull"];
  assert.equal(glacialStudy(compare({}, duplicate)), undefined);
  assert.match(ageWarnings(duplicate).join(" "), /one set/);
  assert.match(ageWarnings([...all, "chinaHigh"]).join(" "), /share evidence/);
  assert.match(ageWarnings([...all, "lr04Low"]).join(" "), /initial alignment/);
  assert.equal(glacialStudy(compare({}, ["tiltHigh", "eccLow"])), undefined);
});

test("published ranges, centers and fixed-depth ages give different counts", () => {
  const value = compare();
  assert.equal(minimumSpan(value), 1850);
  assert.deepEqual(matchingRecords(value, 5000).at(-1), { id: "terminationFull", eligible: 6, matched: 2 });
  const study = glacialStudy(value);
  assert.deepEqual(study.rows.map(row => row.nominal), [false, false, false, true, false, false]);
  assert.deepEqual(study.rows.map(row => row.matched), [0, 495, 0, 958, 0, 0]);
  assert.deepEqual(study.distribution, [21, 505, 474, 0, 0, 0, 0]);
  assert.equal(study.complete, 1000);
  assert.equal(study.scanSize, 6000);
  assert.equal(study.scan[10].matches, 1453);
  assert.equal(study.scan[5].matches, 3829);
  const expanded = glacialStudy(compare({}, all));
  assert.deepEqual(expanded.rows.map(row => row.matched), [0, 495, 0, 0, 958, 0, 0, 384, 0]);
  assert.deepEqual(expanded.distribution, [9, 318, 500, 173, 0, 0, 0, 0, 0, 0]);
  const guaranteed = compare({rule: "guaranteed"});
  assert.equal(minimumSpan(guaranteed), 10450);
  assert.deepEqual(glacialStudy(guaranteed).rows.map(row => row.matched), [0, 0, 0, 575, 0, 0]);
});

// Independently enumerate the pairs of orbital brackets. For a point age
// and a pair, the shortest possible span is the largest lower bound minus
// the smallest upper bound, clipped at zero. For guaranteed fits use the
// two outermost edges. Shift the fixed records, not the onset ages.
test("direct three-record windows reproduce all lag positions, histograms and boundary cases", () => {
  for (const rule of ["possible", "guaranteed"]) {
    for (const [younger, older, width] of [[0, .65, .005], [.128, .34, .003], [0, .65, 0], [0, .65, .01]]) {
      const value = compare({ younger, older, width, rule }, all);
      const observed = glacialStudy(value);
      const [p, t, group] = value.series;
      const lo = Math.round(younger * 1e6), hi = Math.round(older * 1e6), limit = Math.round(width * 1e6);
      const valid = g => g.entries.flatMap(([, a, b]) => {
        const x = Math.round(a * 1e6), y = Math.round(b * 1e6);
        if (rule === "guaranteed" ? x < lo || y > hi : x > hi || y < lo) return [];
        return [[Math.max(x, lo), Math.min(y, hi)]];
      });
      const pairs = [];
      for (const [a,b] of valid(p)) for (const [c,d] of valid(t)) {
        const upper = rule === "possible" ? Math.max(a, c) : Math.max(b, d);
        const lower = rule === "possible" ? Math.min(b, d) : Math.min(a, c);
        if (upper - lower <= limit) pairs.push([lower, upper]);
      }
      const fits = (age, lag) => pairs.some(([low, high]) =>
        Math.max(age, high - lag) - Math.min(age, low - lag) <= limit);
      const hist = Array(group.onsets.length + 1).fill(0);
      const lagHits = Array(21).fill(0);
      let eligible = 0;
      for (let i = 0; i < 1000; i++) {
        let count = 0, used = false;
        for (const event of group.onsets) {
          const age = event.drawsBP[i];
          if (age < lo || age > hi) continue;
          used = true;
          if (fits(age, 0)) count++;
          if (age < lo + 10000 || age > hi - 10000) continue;
          eligible++;
          for (let j = -10; j <= 10; j++) if (fits(age, j * 1000)) lagHits[j + 10]++;
        }
        if (used) hist[count]++;
      }
      assert.equal(observed.scanSize, eligible);
      assert.deepEqual(observed.distribution, hist);
      assert.deepEqual(observed.scan.map(row => row.matches), lagHits);
    }
  }
});

test("positive lag means the onset comes later, and zero-width tests preserve individual years", () => {
  const single = { ...groups.get("terminationFull"), onsets: [
    { name: "TI", yearsBP: 17500, drawsBP: Array(1000).fill(17500) },
  ] };
  const shift = (other, younger = 0) => glacialStudy(compareAges([
    single, { id: "custom:date", entries: [["x", other, other, "test"]] },
  ], { ...base.options, width: 0, younger }));
  assert.equal(shift(.0185).scan[11].matches, 1000);
  assert.equal(shift(.0165).scan[9].matches, 1000);
  assert.equal(shift(.017501).scan.some(row => row.matches), false);
  assert.equal(shift(.0175, .0175).scanSize, 0);
  assert.equal(shift(.0175, .0175).rows[0].matched, 1000);
  const empty = shift(.0185, .018);
  assert.equal(empty.usable, 0);
  assert.equal(empty.rows[0].nominal, null);
});

test("the chronology CSV accounts for every draw and the bundle detects changes", () => {
  const value = compare();
  const lines = glacialCsv(value).trim().split("\r\n");
  assert.equal(lines.length, 1001);
  const headers = lines.shift().split(",");
  const counts = [0, 0, 0];
  for (const [j, line] of lines.entries()) {
    const row = line.split(",");
    assert.equal(row.length, headers.length);
    assert.equal(Number(row[0]), j + 1);
    assert.equal(Number(row[headers.indexOf("TII_yr_BP")]), value.series[2].onsets[1].drawsBP[j]);
    assert.equal(Number(row.at(-2)), 6);
    counts[Number(row.at(-1))]++;
  }
  assert.deepEqual(counts, [21, 505, 474]);
  const saved = JSON.parse(JSON.stringify(makeBundle(value, ageCredits(data("catalog.json"), value.series))));
  assert.equal(Object.keys(saved.credits.files["glacial-onsets.json"].derivedFrom).length, 5);
  assert.equal(restoreBundle(saved).resultChanged, false);
  saved.result.chronology.scan[0].matches++;
  assert.equal(restoreBundle(saved).resultChanged, true);
  const event = saved.series[2].onsets[0];
  event.drawsBP[1] = 500000;
  assert.throws(() => restoreBundle(saved), /glacial/);
  event.drawsBP.pop();
  assert.throws(() => restoreBundle(saved), /glacial/);
});

// Independently construct the possible point ages from the Cartesian product
// of fixed brackets. Count rotated point dates by querying a cumulative
// histogram, then scan every year as a candidate origin of the 21 lags.
function enumerateRotations(value) {
  const { first, last, width: w, guaranteed } = value.settings;
  const [p, t, onset] = value.series;
  const youngest = -last, oldest = -first, length = oldest - youngest + 1;
  const brackets = group => group.entries.flatMap(([, a, b]) => {
    const x = Math.round(a * 1e6), y = Math.round(b * 1e6);
    if (guaranteed ? x < youngest || y > oldest : x > oldest || y < youngest) return [];
    return [[Math.max(x, youngest), Math.min(y, oldest)]];
  });
  const feasible = new Uint8Array(length);
  for (const [a, b] of brackets(p)) for (const [c, d] of brackets(t)) {
    const low = guaranteed ? Math.min(a, c) : Math.min(b, d);
    const high = guaranteed ? Math.max(b, d) : Math.max(a, c);
    if (high - low > w) continue;
    for (let x = Math.max(youngest, high - w); x <= Math.min(oldest, low + w); x++) {
      feasible[x - youngest] = 1;
    }
  }
  const bands = [];
  for (let i = 0; i < length; i++) {
    if (feasible[i]) {
      const start = i;
      while (feasible[i + 1]) i++;
      bands.push([start, i]);
    }
  }
  const ages = new Uint16Array(2 * length + 1);
  const ranges = [];
  for (const event of onset.onsets) {
    const samples = event.drawsBP.map(year => year - youngest)
      .filter(age => age >= 10000 && age < length - 10000);
    if (!samples.length) continue;
    ranges.push([Math.min(...samples) - 10000, Math.max(...samples) + 10000]);
    for (const x of samples) {
      ages[x + 1]++;
      ages[x + length + 1]++;
    }
  }
  for (let i = 1; i < ages.length; i++) ages[i] += ages[i - 1];
  const counts = new Uint16Array(length);
  for (let i = 0; i < length; i++) {
    for (const [a, b] of bands) counts[i] += ages[b + 1 + length - i] - ages[a + length - i];
  }
  function maximum(shift) {
    let best = 0;
    for (let j = -10; j <= 10; j++) {
      best = Math.max(best, counts[(shift + j * 1000 + length) % length]);
    }
    return best;
  }
  const result = { total: length, accepted: 0, atZero: 0, atBest: 0 };
  const best = maximum(0);
  for (let i = 0; i < length; i++) {
    if (ranges.some(([a, b]) => (a + i) % length > (b + i) % length)) continue;
    result.accepted++;
    if (counts[i] >= counts[0]) result.atZero++;
    if (maximum(i) >= best) result.atBest++;
  }
  return result;
}

test("every timing rotation repeats the full lag scan and never splits any onset's age spread", () => {
  for (const value of [compare(), compare({}, all), compare({ rule: "guaranteed" }),
    compare({ younger: .115, older: .36, width: .008 }), compare({ width: 0, rule: "guaranteed" })]) {
    const study = glacialStudy(value);
    assert.deepEqual(study.control, enumerateRotations(value));
  }
  assert.deepEqual(glacialStudy(compare()).control,
    { total: 650001, accepted: 485293, atZero: 89654, atBest: 2321 });
  assert.equal(glacialStudy(compare({ older: .654001 })).control, undefined);
  assert.ok(glacialStudy(compare({ older: .654 })).control);
  assert.equal(glacialStudy(compare({ older: .018 })).control, undefined);
});
