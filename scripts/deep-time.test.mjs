import test from "node:test";
import assert from "node:assert/strict";
import { geology } from "../web/deep-time-data.js";
import { modelGrid, modelEvents, shiftedBaseline, supportBands, survey, tick } from "../web/deep-time-search.js";
import { galacticPhases } from "../web/galactic-events.js";

const point = time => ({ startDay: time, day: time });

test("the K–Pg age comparison needs all three source series", () => {
  const series = ["chicxulub", "kpg", "deccan"].map(id => geology[id].entries.map(([, younger, older]) =>
    ({ startDay: tick(older), day: tick(younger) })));
  const settings = { first: tick(67), last: tick(65), width: 20, guaranteed: false };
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
  assert.deepEqual(modelEvents("plane", grid[13]).slice(0, 3).map(event => event.day), [-25000, -59000, -93000]);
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
