import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { monthGrid, gridCsv } from "../web/lunation-model.js";

const { instance: { exports: wasm } } = await WebAssembly.instantiate(
  readFileSync(new URL("../dist/cadence.wasm", import.meta.url)));
const round = pair => [pair.f, pair.g, Number(pair.minutes.toFixed(2))];

test("the three-body grid pairs every annual and lunar start with one circular reference", () => {
  const grid = monthGrid(wasm, .0167, .0549, true);
  const cells = grid.rows.flat();
  assert.equal(cells.length, 1728);
  assert.equal(new Set(cells.map(p => p.f + "/" + p.g)).size, 1728);
  assert.deepEqual(round(grid.lowest), [160, 120, -96.35]);
  assert.deepEqual(round(grid.highest), [340, 105, 100.21]);
  assert.deepEqual(round(grid.rows[0][0]), [0, 0, 91.5]);
  assert.deepEqual(round(grid.rows[0][36]), [180, 0, -88.32]);
  for (const row of grid.rows) {
    assert.equal(new Set(row.map(p => p.base)).size, 1);
    for (const pair of row) assert.ok(Math.abs(pair.base + pair.minutes / 1440 - pair.trial) < 1e-10);
  }
  const csv = gridCsv(grid).trim().split("\r\n");
  assert.equal(csv.length, 1729);
  assert.ok(csv.every(row => row.split(",").length === 8));
});

test("identical orbits cancel, a circular lunar start has no independent perigee, and the models differ", () => {
  const same = monthGrid(wasm, 0, .0549, true);
  assert.ok(same.rows.flat().every(item => item.minutes === 0));
  const circular = monthGrid(wasm, .0167, 0, false);
  assert.equal(circular.rows.length, 1);
  assert.deepEqual(round(circular.lowest), [165, 0, -110.72]);
  assert.deepEqual(round(circular.highest), [345, 0, 115.91]);
  const ellipses = monthGrid(wasm, .0167, .0549, false);
  assert.deepEqual(round(ellipses.lowest), [165, 150, -125.59]);
  assert.deepEqual(round(ellipses.highest), [345, 150, 131.56]);
  assert.throws(() => monthGrid(wasm, .11, .0549, true), /No valid/);
});
