import test from "node:test";
import assert from "node:assert/strict";
import { armHistory, nodeHistory, nearestArm, turn } from "../web/spiral-patterns-model.js";

const wasm = {
  galactic_circular_myr: (r, v) => 2 * Math.PI * r * 3.085677581491367e16 / v / 31557600e6,
  ascending_node_angle: (omega, nu, n) => 360 * n * (omega / nu - 1),
};
const defaults = { radius: 8.15, speed: 236, pattern: 20, arms: 4, phase: 15 };

test("arm centers satisfy the angular difference in either direction", () => {
  for (const pattern of [0, 20, 40]) {
    const m = armHistory(wasm, { ...defaults, pattern });
    for (const [i, c] of m.crossings.entries()) {
      assert.ok(Math.abs(c.time) <= 500);
      assert.ok(nearestArm(m, defaults.phase, c.time) < 1e-10);
      assert.ok(Math.abs(turn(c.angle - pattern * 360 * c.time / m.unit - defaults.phase -
        (c.arm - 1) * m.width)) < 1e-9);
      if (i) assert.ok(Math.abs(c.time - m.crossings[i - 1].time - m.period) < 1e-9);
    }
  }
  const model = armHistory(wasm, defaults);
  assert.equal(model.crossings.length, 6);
  assert.ok(Math.abs(model.period - 171.475155) < .000001);
  assert.ok(Math.abs(model.crossings[2].time + 142.89596) < .00001);
});

test("corotation and nearly matching rates are distinct from a dated encounter", () => {
  const v = { ...defaults, radius: 8, speed: 240, pattern: 30, phase: 0 };
  const m = armHistory(wasm, v);
  assert.equal(m.period, null);
  assert.equal(m.crossings.length, 0);
  assert.equal(nearestArm(m, 0, 430), 0);
  assert.equal(nearestArm(m, 15, -430), 15);
  assert.equal(armHistory(wasm, { ...v, pattern: 30.0001 }).crossings.length, 1);
  assert.equal(armHistory(wasm, { ...v, pattern: 30.0001, phase: 15 }).crossings.length, 0);
});

test("every ascending crossing is on the stellar azimuth, even on a wrapped branch", () => {
  for (const nu of [24, 30, 40, 80]) {
    const h = nodeHistory(wasm, { omega: 30, nu });
    for (const p of h.rising) {
      assert.ok(Math.abs(p.height) < 1e-12);
      assert.ok(Math.abs(p.azimuth - p.orbit) < 1e-10);
      assert.equal(Math.sign(p.diff || 0), p.n ? Math.sign(30 - nu) : 0);
    }
  }
});
