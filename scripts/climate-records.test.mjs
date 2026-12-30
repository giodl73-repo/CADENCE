import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fluxCurve, transitions, temperatures, rateWindows, climateTimeline, nearestAge, bands, carbon } from "../web/climate-records-model.js";

const data = JSON.parse(readFileSync(new URL("../web/data/climate-records.json", import.meta.url)));
const wasm = (await WebAssembly.instantiate(readFileSync(new URL("../dist/cadence.wasm", import.meta.url)))).instance.exports;

test("Peak count respects annual wrap and two hemispheres", () => {
  const circular = transitions(wasm, 23.44, 0, 102.9);
  assert.deepEqual(circular[1], { from: -14.3, to: 14.3, count: 2 });
  const actual = transitions(wasm, 23.44, 0.0167, 102.9);
  assert.deepEqual(actual[1], { from: -9.2, to: 14.5, count: 2 });
  for (const step of [0.1, 0.25, 0.5]) {
    assert.deepEqual(fluxCurve(wasm, 0, 23.44, 0, 0, step).peaks.map(p => p[0]), [0, 180]);
    assert.equal(fluxCurve(wasm, 20, 23.44, 0.0167, 102.9, step).peaks.length, 1);
  }
});

test("Global bins convert 1950 to 2000 origin and Greenland has its own baseline", () => {
  const g = temperatures(data, { record: "global", younger: 0, older: 24 });
  assert.equal(g.rows[0].age, 0.15);
  assert.equal(g.cold.date, 17900);
  assert.equal(g.cold.central, -7.41243);
  assert.equal(g.rows[0].low, 0);
  assert.ok(g.rows.every(r => r.low <= r.central && r.central <= r.high));
  const n = temperatures(data, { record: "greenland", younger: 10, older: 120 });
  assert.equal(n.rows.length, 1100);
  assert.ok(Math.abs(n.rows.slice(0, 10).reduce((s, r) => s + r.central, 0)) < 1e-4);
  assert.throws(() => temperatures(data, { record: "global", younger: 50, older: 100 }));
});

test("Matched rates preserve two equal averages while instrumental trend stays separate", () => {
  const r = rateWindows(data, { window: 200, edge: 11600, length: 50 });
  assert.deepEqual(r.past, [-0.13515, 0.17777, 0.51616]);
  assert.deepEqual(r.common, [0.03832, 0.08273, 0.20551]);
  assert.ok(Math.abs(r.slope - 2.0641) < 0.001);
  assert.equal(r.recent[0][0], 1976);
  assert.equal(rateWindows(data, { window: 800, edge: 11600, length: 100 }).common[1], -0.02115);
  assert.throws(() => rateWindows(data, { window: 400, edge: 11601, length: 100 }));
});

test("Irregularly spaced regression recovers a sine plus linear trend and rejects short spans", () => {
  const synthetic = Array.from({ length: 200 }, (_, i) => {
    const age = i + Math.cos(i) * 0.1;
    return { age, proxy: 2 + 0.3 * age + Math.sin(age * Math.PI * 2 / 41) };
  });
  assert.ok(Math.abs(bands(synthetic, "proxy")[2] - 1) < 1e-10);
  assert.equal(bands(synthetic, "proxy")[4], null);
  const older = climateTimeline(data, wasm, { near: 1200, far: 2000, field: "tilt" });
  const later = climateTimeline(data, wasm, { near: 0, far: 800, field: "june" });
  assert.ok(Math.abs(older.proxyBands[2] - 0.4267) < 0.0001);
  assert.ok(Math.abs(later.proxyBands[3] - 0.3681) < 0.0001);
  assert.ok(Math.abs(later.rows[0].e - (0.95 * data.la2004[0][1] + 0.05 * data.la2004[1][1])) < 1e-10);
  assert.throws(() => climateTimeline(data, wasm, { near: 800, far: 805, field: "e" }));
});

test("Both plots resolve every LR04 age and select the younger row at half steps", () => {
  const { rows } = climateTimeline(data, wasm, { near: 0, far: 2000, field: "tilt" });
  assert.equal(rows.length, 1251);
  for (const [i, row] of rows.entries()) {
    assert.equal(nearestAge(rows, row.age), i);
    if (i) assert.equal(nearestAge(rows, (rows[i - 1].age + row.age) / 2), i - 1);
  }
  assert.equal(nearestAge(rows, -10), 0);
  assert.equal(nearestAge(rows, 2100), rows.length - 1);
});

test("Mauna Loa seasonal component reconstructs NOAA monthly values", () => {
  const rows = carbon(data, 2025, 2025);
  assert.equal(rows[4].value, 430.51);
  assert.ok(Math.abs(rows[4].seasonal - 3.29) < 1e-9);
  assert.equal(carbon(data, 1958, 2025).length, 814);
  assert.equal(carbon(data, 1958, 1958).length, 10);
});
