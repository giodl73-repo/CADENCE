import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { perseidDay, profile, butterfly, switchDuration, virtualPole } from "../web/activity-model.js";

const data = JSON.parse(readFileSync(new URL("../web/data/butterfly.json", import.meta.url)));

test("Radiant and darkness are independent filters over one UT day", () => {
  const input = { date: "2025-08-12", latitude: 34, longitude: -116, minimum: 20, dark: -18 };
  const day = latitude => perseidDay(A, { ...input, latitude }).rows;
  const rows = day(34);
  assert.equal(rows.length, 96);
  assert.equal(rows.filter(r => r.ok).length, 21);
  assert.ok(Math.abs(rows[36].radiant - 39.48) < 0.02);
  assert.ok(Math.abs(rows[36].sun + 38.32) < 0.02);
  assert.ok(day(-34).every(r => r.radiant < 0));
  assert.ok(day(66).every(r => r.sun > -18));
  assert.equal(day(0).filter(r => r.ok).length, 10);
  assert.throws(() => perseidDay(A, { ...input, date: "2025-12-12" }));
});

test("Shower rates respect exposure and preserve missing nights", () => {
  const gem = profile("Geminids", "zhr", 0);
  assert.equal(gem[4].fraction, 15.5 / 174.3);
  assert.equal(profile("Geminids", "rate", 0)[4].value, 4);
  assert.equal(profile("Geminids", "zhr", 2)[4].fraction, null);
  const per = profile("Perseids", "zhr", 0);
  assert.deepEqual(per.slice(-3).map(r => r.fraction), [null, null, 63.5 / 178.2]);
  assert.ok(profile("Perseids", "rate", 10).every(r => r.fraction == null));
});

test("Check the solar rotation boundaries, bins and empty rotations", () => {
  const { rows, latitude, starts } = butterfly(data, 1874, 2016);
  assert.equal(rows.length, 1907);
  assert.ok(rows.every((r, i) => r.rotation === 275 + i && r.areas.length === 50));
  assert.ok(rows.every(r => r.areas.every((a, i) => a === 0 || Math.abs(latitude[i]) < 65)));
  assert.equal(rows[0].total, 326);
  assert.deepEqual(starts.at(-1), [24, "2008-12"]);
  assert.equal(rows.find(r => !r.total).average, null);
  assert.throws(() => butterfly(data, 2001, 1993));
});

test("Switch duration and stratigraphic spacing use distinct scales", () => {
  const core = switchDuration(3, 100, 0.5);
  assert.ok(Math.abs(core.width - 0.55) < 1e-9);
  assert.ok(Math.abs(core.duration - 0.61) < 1e-9);
  assert.equal(core.stepYears, 2000);
  assert.ok(core.steps < 1);
  assert.equal(core.duration, switchDuration(3, 5, 2).duration);
  assert.throws(() => switchDuration(2, 2, 0));
});

test("Virtual poles track orientation, reversed polarity and longitude singularity", () => {
  const p = virtualPole(35, 140, 10, 55);
  assert.ok(Math.abs(p.latitude - 81.82144) < 1e-5);
  assert.ok(Math.abs(p.longitude + 136.59377) < 1e-5);
  const opposite = virtualPole(35, 140, -170, -55);
  assert.equal(opposite.classification, "Reversed");
  assert.ok(Math.abs(opposite.latitude + p.latitude) < 1e-10);
  assert.equal(virtualPole(0, 60, 0, 0).longitude, null);
  assert.equal(virtualPole(0, 60, 90, 0).classification, "Intermediate");
});
