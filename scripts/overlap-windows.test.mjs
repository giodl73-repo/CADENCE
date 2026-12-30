import assert from "node:assert/strict";
import { test } from "node:test";
import { latestRange, matchingEnds } from "../web/overlap-windows.js";

const at = day => ({ startDay: day, day });
const range = (startDay, day) => ({ startDay, day });

test("matches exact dates with inclusive tolerance and a witnessed end", () => {
  const series = [[at(1), at(7)], [at(3), at(7), at(8)]];
  assert.deepEqual(matchingEnds(series, 2, false, 0, 12), [[3, 3], [7, 8]]);
  assert.deepEqual(matchingEnds(series, 0, true, 0, 12), [[7, 7]]);
});

test("clips end dates while retaining earlier records needed for a match", () => {
  assert.deepEqual(matchingEnds([[at(1)], [at(3)]], 2, false, 3, 3), [[3, 3]]);
  assert.deepEqual(matchingEnds([[at(1)], [at(3)]], 1, false, 3, 3), []);
});

test("keeps possible and guaranteed date ranges distinct", () => {
  const series = [[range(1, 4)], [range(3, 6)]];
  assert.deepEqual(matchingEnds(series, 0, false, 0, 8), [[3, 4]]);
  assert.deepEqual(matchingEnds(series, 4, true, 0, 8), []);
  assert.deepEqual(matchingEnds(series, 5, true, 0, 8), [[6, 6]]);
});

test("coalesces adjacent end days and requires each series", () => {
  const series = [[range(-9, -5), range(-8, -6)], [range(-7, -5)], [at(-8), at(-6)]];
  assert.deepEqual(matchingEnds(series, 1, false, -10, -3), [[-7, -5]]);
  assert.deepEqual(matchingEnds([...series, []], 1, false, -10, -3), []);
});

test("counts eligible window ends even when no event falls on the end date", () => {
  const pair = [[at(1)], [at(3)]];
  assert.deepEqual(matchingEnds(pair, 4, true, 0, 8, false), [[3, 5]]);
  assert.deepEqual(matchingEnds([...pair, [at(4)]], 4, true, 0, 8, false), [[4, 5]]);
});

test("latest range returns original supporting rows for possible and guaranteed dates", () => {
  const series = [[range(1, 30)], [at(21)]];
  const group = series.map(items => items[0]);
  assert.deepEqual(latestRange(series, 31, 0, false), { group, first: 21, last: 21 });
  assert.equal(latestRange(series, 31, 0, true), null);
  assert.equal(latestRange(series, 29, 30, true), null);
  assert.deepEqual(latestRange(series, 31, 29, true), { group, first: 1, last: 30 });
  assert.equal(latestRange([...series, []], 31, 30, false), null);
  assert.equal(latestRange([[at(4)]], 5, 3, false), null);
  assert.equal(latestRange([[range(-8, -2)], [range(-4, 1)]], -3, 0, false).last, -3);
});

// Independent small-calendar oracle. Expand each interval to individual days
// and try every end day, including dates strictly inside a recorded interval.
function dailyScan(series, cutoff, width, guaranteed) {
  const expanded = series.map(group => group.map(row => ({
    row, days: Array.from({ length: row.day - row.startDay + 1 }, (_, i) => row.startDay + i),
  })));
  const matches = [];
  for (let end = -12; end <= cutoff; end++) {
    const candidates = expanded.map(group => group.flatMap(({ row, days }) => {
      const inside = days.filter(d => end - width <= d && d <= end);
      return !inside.length || (guaranteed && inside.length < days.length) ? [] : [{ row, inside }];
    }));
    if (candidates.some(group => !group.length) || !candidates.flat().some(item => item.inside.includes(end))) continue;
    const group = candidates.map(items => items.sort((a, b) => b.row.day - a.row.day)[0]);
    const first = Math.min(...group.map(item => guaranteed ? item.inside[0] : item.inside.at(-1)));
    matches.push({ group: group.map(item => item.row), first, last: end });
  }
  return matches;
}

test("latest ranges and timeline agree with exhaustive day checks for 2,000 seeded calendars", () => {
  let state = 48162;
  function random(n) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  }
  for (let i = 0; i < 2000; i++) {
    const series = Array.from({ length: 2 + random(3) }, () =>
      Array.from({ length: random(5) + 1 }, () => {
        const start = random(20) - 12;
        return range(start, start + random(6));
      }));
    const cutoff = random(22) - 9;
    const width = random(11);
    for (const guaranteed of [false, true]) {
      const expected = dailyScan(series, cutoff, width, guaranteed);
      assert.deepEqual(latestRange(series, cutoff, width, guaranteed), expected.at(-1) ?? null);
      const ends = matchingEnds(series, width, guaranteed, -12, cutoff)
        .flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, j) => a + j));
      assert.deepEqual(ends, expected.map(row => row.last));
    }
  }
});
