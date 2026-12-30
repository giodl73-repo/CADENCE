import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { featureAngles, foldedTurns, limbSamples, seriesStats, umbralSeasons } from "../web/lunar-windows-model.js";
import { eclipseSeasonEvents, latestEclipseSeasonMatch } from "../web/eclipse-geometry-model.js";

const require = createRequire(import.meta.url);
const sky = require("../web/data/lunar-sites.json");
const data = require("../web/data/lunar-windows.json");
const pairs = require("../web/data/saros-pairs.json");
const a = require("../web/vendor/astronomy-engine-2.1.19.js");

test("finite lunar distance moves the limb inside 90 degrees and longitudes wrap", () => {
  const row = [0, 25, 355, 0, 355, 0, 384400, 100];
  assert.deepEqual(featureAngles(-5, 0, row), { earth: 90, sun: 90 });
  assert.ok(featureAngles(85, 0, row).earth < -0.25);
  const test = { lon: -94.67, lat: -19.87, view: 1, light: 5, site: "Greenwich" };
  const times = limbSamples(sky, test);
  assert.equal(times.length, 35);
  assert.equal(new Date(times[0].time).toISOString(), "2026-06-07T02:00:00.000Z");
  assert.ok(times[0].earth < 2 && times[0].sun > 64);
  assert.ok(limbSamples(sky, { ...test, view: 2 }).length < times.length);
  assert.equal(limbSamples(sky, { ...test, lon: 180 }).length, 0);
});

test("turns alternate, monthly folds distinguish wraps from interval drift", () => {
  assert.equal(data.extrema.length, 5374);
  assert.ok(data.extrema.slice(1).every(([t, dec], i) =>
    t > data.extrema[i][0] && data.extrema[i][1] * dec < 0));
  const view = { first: 2008, last: 2026, pole: "north", period: 27.321661 };
  const turns = foldedTurns(data, view);
  assert.equal(turns.length, 254);
  assert.equal(turns.filter(r => r.drift < 0).length, 132);
  assert.ok(turns.every(row => row.phase >= 0 && row.phase < 1));
  assert.equal(foldedTurns(data, { ...view, period: 29.530589 }).filter(r => r.drift < 0).length, 253);
  assert.ok(foldedTurns(data, { ...view, pole: "south" }).every(r => r.dec < 0));
  assert.throws(() => foldedTurns(data, { ...view, first: 2030 }));
});

test("eligible windows retain empty seasons and the separate grazing disagreement", () => {
  const s = umbralSeasons(data, { from: 1900, to: 2100 });
  assert.equal(s.windows.length, 423);
  assert.equal(s.peaks, 290);
  assert.deepEqual([s.low, s.median, s.high].map(n => n.toFixed(2)), ["19.36", "21.11", "23.66"]);
  assert.ok(s.windows.every(w => !w.kind || (w.peak >= w.lo && w.peak <= w.hi)));
  assert.equal(s.exceptions.length, 1);
  assert.ok(s.exceptions[0][1] < 0);
  assert.equal(umbralSeasons(data, { from: 1901, to: 2100 }).exceptions.length, 0);
});

test("greatest eclipse comparisons depend on the cutoff and assumed Earth rotation", () => {
  const groups = seriesStats(pairs, 250, 0);
  assert.deepEqual(groups.map(g => g.matches), [0, 6, 0]);
  assert.equal(groups[1].km, 165.55);
  assert.equal(groups[1].gamma, 0.0079);
  assert.equal(groups[1].duration, 7);
  assert.equal(seriesStats(pairs, 252, 0)[1].matches, 7);
  assert.equal(seriesStats(pairs, 250, 300)[1].matches, 7);
});

test("Saros near-return tolerances and the selected equinox apply independently", () => {
  const gap = (days, period) => Math.abs(days - Math.round(days / period) * period);
  const n = Array.from({ length: 223 }, (_, j) => j + 1);
  assert.deepEqual(n.filter(i => gap(i * 29.530589, 27.212221) < .05 &&
    gap(i * 29.530589, 27.55455) < .25), [223]);
  const events = eclipseSeasonEvents(a, 2015, 2015);
  assert.equal(latestEclipseSeasonMatch(events, 28, "total", "March").length, 3);
  assert.equal(latestEclipseSeasonMatch(events, 28, "lunar", "March").length, 0);
  assert.equal(latestEclipseSeasonMatch(events, 28, "total", "September").length, 0);
});
