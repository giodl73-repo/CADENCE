import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { twilight, brightness, visualLimit, emptyNights } from "../web/evening-sky-model.js";
import { above, union, duration } from "../web/sky-intervals.js";

const here = { sunLat: 40, sunLon: -74, sunZone: -5, sunDay: "2026-03-20", edge: "Evening", wait: 72, angle: 12 };
test("Q214 · March and June differ, morning goes backwards, absent crossings remain absent", () => {
  const rows = twilight(A, here).months;
  assert.ok(Math.abs(rows[0].offset - 58.7) < .1);
  assert.ok(Math.abs(rows[3].offset - 74.66) < .1);
  assert.ok(rows[0].center < rows[0].edge.ms && rows[0].edge.ms < rows[0].angular);
  const morning = twilight(A, { ...here, edge: "Morning" }).months[0];
  assert.ok(morning.angular < morning.edge.ms && morning.edge.ms < morning.center);
  const month = twilight(A, { ...here, angle: 18, sunLat: 55, sunDay: "2024-01-31" }).months;
  assert.equal(month[1].day, "2024-02-29");
  assert.equal(month[2].day, "2024-03-31");
  assert.equal(month[5].angular, null);
  assert.equal(twilight(A, { ...here, sunLat: 70 }).months[3].edge, undefined);
});

test("Q264/275 · V calibration, field factor, flux addition and angular limits", () => {
  const patch = { depression: 10, altitude: 90, az: 0, moonAlt: 35, moonAz: 82.91,
    extinction: .15, background: 21.6, factor: 2, lunar: "Include", measured: 18 };
  const b = brightness(patch);
  assert.ok(Math.abs(visualLimit(21.83, 1, .15) - 6.93) < .03);
  assert.ok(Math.abs(b.phase - 90) < .01 && Math.abs(b.rho - 55) < .01);
  assert.ok(Math.abs(b.moon - 102.42) < .05 && Math.abs(b.total - 17.95) < .01);
  assert.ok(Math.abs(b.limit - 4.97) < .01);
  const noMoon = brightness({ ...patch, lunar: "Exclude" });
  assert.ok(Math.abs(noMoon.total - 18.005) < 1e-8);
  assert.ok(b.observed > 0 && b.limit < noMoon.limit);
  assert.ok(b.trials[0].limit > b.trials[2].limit);
  assert.throws(() => brightness({ ...patch, depression: 16 }));
  assert.throws(() => brightness({ ...patch, moonAlt: 89 }));
});

test("Q298 · count only the union, including spanning planets and polar exclusions", () => {
  assert.deepEqual(union([[5, 8], [0, 2], [7, 9], [2, 3], [4, 4]]), [[0, 3], [5, 9]]);
  const v = { nLat: 40, nLon: -74, nZone: -5, nStart: "2026-05-20", nDays: 3, dark: 18, floor: 20, group: "Five" };
  const { rows } = emptyNights(A, v);
  assert.ok(rows[0].minutes > 0);
  assert.equal(rows[1].minutes, 0);
  assert.ok(emptyNights(A, { ...v, floor: 0 }).rows.every(r => r.minutes > 0));
  const { dusk, dawn } = rows[0];
  const site = new A.Observer(v.nLat, v.nLon, 0);
  assert.equal(duration(above(A, "Sun", site, dusk, dawn, -89)), dawn - dusk);
  const high = emptyNights(A, { ...v, nLat: 75 });
  assert.ok(high.rows.every(r => r.reason && r.minutes == null));
});
