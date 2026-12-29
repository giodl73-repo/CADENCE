import assert from "node:assert/strict";
import { test } from "node:test";
import { matchingEnds } from "../web/overlap-windows.js";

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
