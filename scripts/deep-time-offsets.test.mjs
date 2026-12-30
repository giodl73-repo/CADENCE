import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { ageFiles, alternativeChronology, presetSelection } from "../web/deep-time-data.js";
import { compareAges, ma, matchingRecords } from "../web/deep-time-search.js";
import { timingOffsets } from "../web/deep-time-offsets.js";
import { makeBundle, restoreBundle } from "../web/deep-time-bundle.js";

// Independent enumeration: explicitly rotate all movable records, skip cut
// intervals, then try every integer-year end for every individual record.
function bruteForce(comparison, index) {
  const { scenarios: [groups], settings: { first, last, width, guaranteed } } = comparison;
  const length = last - first + 1;
  const histogram = new Map();
  let observed = 0;
  let accepted = 0;
  let atLeast = 0;
  for (let offset = 0; offset < length; offset++) {
    const shifted = groups[index].map(row => {
      const startDay = first + ((row.startDay - first + offset) % length);
      return { startDay, day: startDay + row.day - row.startDay };
    });
    if (shifted.some(row => row.day > last)) continue;
    let count = 0;
    for (const moving of shifted) {
      for (let end = first; end <= last; end++) {
        const start = Math.max(first, end - width);
        const fits = row => guaranteed ? start <= row.startDay && row.day <= end :
          row.startDay <= end && row.day >= start;
        if (fits(moving) && groups.every((rows, i) => index === i || rows.some(fits))) {
          count++;
          break;
        }
      }
    }
    if (!offset) observed = count;
    if (count >= observed) atLeast++;
    histogram.set(count, (histogram.get(count) ?? 0) + 1);
    accepted++;
  }
  return { id: comparison.series[index].id, eligible: groups[index].length, total: length, observed, accepted,
    atLeast, distribution: [...histogram].sort((a, b) => a[0] - b[0]) };
}

test("an offset sweep agrees with individual rotations, including plateaus, empty series and edge cuts", () => {
  let state = 675231;
  const rand = n => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) >>> 8) % n;
  for (let i = 0; i < 600; i++) {
    const length = 1 + rand(24);
    const groups = Array.from({ length: 2 + rand(3) }, (_, j) => ({
      id: "custom:" + j, entries: Array.from({ length: 1 + rand(4) }, () => {
        const a = rand(length + 6);
        return ["sample", ma(a), ma(a + rand(5)), "source"];
      }),
    }));
    groups[0].entries.push(["point", ma(3), ma(3), "origin"]);
    for (const rule of ["possible", "guaranteed"]) {
      const result = compareAges(groups, { younger: ma(3), older: ma(2 + length), width: ma(rand(length + 3)), rule });
      const actual = timingOffsets(result, groups[0].id);
      assert.deepEqual(actual, bruteForce(result, 0));
      assert.equal(actual.observed, matchingRecords(result, result.settings.width)[0].matched);
    }
  }
});

const data = new Map(ageFiles.flatMap(file =>
  Object.entries(JSON.parse(readFileSync(new URL("../web/data/" + file, import.meta.url))))
    .map(([id, group]) => [id, { id, file, ...group }])));

function cycles(untuned, options = {}) {
  const preset = presetSelection("cycles");
  const ids = untuned ? alternativeChronology(preset.ids) : preset.ids;
  return compareAges(ids.map(id => data.get(id)), { ...preset.options, ...options });
}

test("rotating only the proxy keeps the three orbital features fixed across all offsets", () => {
  const result = cycles(false);
  const offsets = timingOffsets(result, "lr04High");
  assert.deepEqual(offsets, { id: "lr04High", eligible: 19, observed: 1, accepted: 751001, total: 800001,
    atLeast: 179018, distribution: [[0, 571983], [1, 179018]] });
  const alternate = timingOffsets(cycles(true), "lr04HighUntuned");
  assert.equal(alternate.observed, 1);
  assert.equal(alternate.accepted, 751941);
  assert.equal(alternate.atLeast, 182877);
  assert.equal(timingOffsets(cycles(false, { width: 0.015 }), "lr04High").observed, 4);
  const negative = timingOffsets(cycles(false, { width: 0.0025 }), "lr04High");
  assert.equal(negative.observed, 0);
  assert.equal(negative.atLeast, negative.accepted);
  assert.equal(negative.distribution[1][1], 89117);
  const saved = makeBundle(result, undefined, undefined, offsets);
  const replay = restoreBundle(saved);
  assert.deepEqual(replay.offsets, offsets);
  assert.equal(replay.offsetsChanged, false);
  saved.offsets.atLeast--;
  assert.equal(restoreBundle(saved).offsetsChanged, true);
  saved.offsets.id = "other";
  assert.throws(() => restoreBundle(saved));
});

// Independent dense reference for the two published chronology examples.
// Mark every allowed end in the physical timeline then visit all 800,001
// offsets literally. No interval transforms, rotations or sweep helpers.
function everyOffset(groups, width) {
  const n = 800001;
  const toYears = age => 800000 - Math.round(age * 1e6);
  const fixed = new Uint8Array(n).fill(1);
  for (const group of groups.slice(0, -1)) {
    const allowed = new Uint8Array(n);
    for (const [, younger, older] of group.entries) {
      if (younger > 0.8) continue;
      allowed.fill(1, Math.max(0, toYears(older)), Math.min(n, toYears(younger) + width + 1));
    }
    for (let i = 0; i < n; i++) fixed[i] &= allowed[i];
  }
  const cumulative = new Uint32Array(n + 1);
  for (let i = 0; i < n; i++) cumulative[i + 1] = cumulative[i] + fixed[i];
  const moving = groups.at(-1).entries.filter(row => row[1] <= 0.8)
    .map(([, a, b]) => [Math.max(0, toYears(b)), toYears(a)]);
  const counts = new Uint32Array(moving.length + 1);
  outer: for (let shift = 0; shift < n; shift++) {
    let count = 0;
    for (let k = 0; k < moving.length; k++) {
      const row = moving[k];
      const start = (row[0] + shift) % n;
      const finish = start + row[1] - row[0];
      if (finish >= n) continue outer;
      if (cumulative[Math.min(n, finish + width + 1)] > cumulative[start]) count++;
    }
    counts[count]++;
  }
  return Array.from(counts, (n, k) => [k, n]).filter(row => row[1]);
}

test("the complete 800,001-year enumeration matches both chronologies at four tolerances", () => {
  for (const untuned of [false, true]) {
    for (const width of [2500, 5000, 10000, 15000]) {
      const comparison = cycles(untuned, { width: width / 1e6 });
      const offsets = timingOffsets(comparison, comparison.series.at(-1).id);
      assert.deepEqual(everyOffset(comparison.series, width), offsets.distribution);
    }
  }
});
