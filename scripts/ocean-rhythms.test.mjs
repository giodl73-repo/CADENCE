import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { perigeePairs, harborCheck, rmm, flow, currentRose } from "../web/ocean-rhythms-model.js";

const get = name => JSON.parse(readFileSync(new URL("../web/data/" + name + ".json", import.meta.url)));

test("Phase perigee pairs change monotonically with tolerance and agree with Boston harbor comparison", () => {
  const all = perigeePairs(A, 2001, 2030, 36);
  assert.equal(all.length, 742);
  assert.equal(all.filter(r => r.match).length, 167);
  assert.equal(all.filter(r => Math.abs(r.offset) <= 24).length, 115);
  const b = harborCheck(A, get("harbor-tides-2025"), "8443970", 36);
  const group = b.filter(p => p.match && p.complete);
  assert.equal(group.length, 6);
  assert.equal(b.filter(p => p.complete && !p.match).length, 18);
  assert.equal(group[1].observed, 4.242);
  assert.equal(group[1].predicted, 4.172);
  assert.ok(Math.abs(group[1].offset - 3.2) < 0.1);
  assert.throws(() => perigeePairs(A, 2045, 2043, 36));
});

test("RMM quadrants, boundary ties, zero and independent published values", () => {
  for (const [i, [x, y]] of [[-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1]].entries()) {
    assert.equal(rmm(x, y).phase, i + 1);
  }
  assert.equal(rmm(0, 0).phase, null);
  assert.throws(() => rmm(999, 999));
  const data = get("rmm-checks");
  assert.equal(data.tested, 18552);
  for (const [, x, y, phase, amplitude] of data.examples) {
    const p = rmm(x, y);
    assert.equal(p.phase, phase);
    assert.ok(Math.abs(p.amplitude - amplitude) < 1e-5);
  }
});

test("M6 rose counts toward true bearings, keeps empty months empty and preserves partial coverage", () => {
  const data = get("m6-velocity");
  assert.deepEqual([[0, 1], [1, 0], [0, -1], [-1, 0]].map(v => flow(...v).sector), [0, 4, 8, 12]);
  assert.equal(flow(0, 0).sector, null);
  const r = currentRose(data, 3, 0, 0);
  assert.equal(r.used, 1116);
  assert.equal(r.selected.length, 3);
  assert.equal(r.bins[12].reduce((s, v) => s + v, 0), 377);
  assert.equal(r.bins[13].reduce((s, v) => s + v, 0), 377);
  assert.equal(r.monthly.length, 29);
  assert.ok(r.monthly.at(-1).count < r.monthly.at(-1).expected);
  assert.equal(r.monthly.reduce((s, v) => s + v.count, 0), data.values.length);
  assert.equal(currentRose(data, 9, 2019, 0).available, 0);
  assert.equal(currentRose(data, 3, 2018, 100).used, 0);
});
