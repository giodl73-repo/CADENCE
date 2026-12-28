import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { analyzeMoons, galileanRange, innerGap, moonState, pairName, phaseAngle } from "../web/galilean-model.js";

const astronomy = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
const { start, end } = galileanRange("2026-01-01", 30);
const { samples, events } = analyzeMoons(astronomy, start, end);

test("the inner three preserve the modeled Laplace angle and Callisto's substitution circulates", () => {
  const actual = samples.map(sample => phaseAngle(sample.state));
  assert.ok(actual.every(value => Math.abs(value - 180) < 5));
  const comparison = samples.map(sample => phaseAngle(sample.state, 3));
  assert.ok(Math.min(...comparison) < 10 && Math.max(...comparison) > 350);
  assert.ok(samples.every(sample => innerGap(sample.state) > 60));
});

test("pairwise conjunctions land at zero longitude difference without a triple", () => {
  assert.equal(events.length, 29);
  assert.equal(pairName(events[0].pair), "Io–Ganymede jovicentric conjunction");
  const [first, second] = events[0].pair;
  const state = moonState(astronomy, events[0].time);
  const difference = Math.abs(state[first].longitude - state[second].longitude);
  assert.ok(Math.min(difference, 360 - difference) < 0.002);
  assert.ok(innerGap(state) > 10);
});

test("rejects unsupported and invalid date ranges", () => {
  assert.throws(() => galileanRange("2026-02-30", 30));
  assert.throws(() => galileanRange("1899-12-31", 7));
  assert.throws(() => galileanRange("2026-01-01", 40));
});
