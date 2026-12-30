import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import {gulf,ancientDate,configuration,gulfSky} from "../web/return-search-model.js"
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL("../web/data/gulf-approaches.json", import.meta.url)))
const g={gulfLat:26,gulfLon:51,dt:10580,uncertainty:260,floorG:5,dawn:6}
const v={anchor:"2026-01-01",skip:100,horizon:3653,stride:6,moons:"Both",align:"Relative",system:"All",radiusDeg:10,radiusPct:0}
import { overlapText } from "../web/observatory.js";
import { readEvents } from "../web/overlap-events.js";

test("Q281 · reproduce direct site calculations and keep daytime and no-crossing cases", () => {
  const arcs = gulf(data, g);
  const reference = [
    [1720105.609921, .8983300, -31.38158, -30.57888, -24.11593],
    [1720877.983792, 8.7742628, 58.93652, 66.33871, 87.14471],
    [1720929.805853, .7928195, 36.32168, 36.34275, 29.03087]
  ];
  for (const [i, r] of arcs.entries()) {
    const [tt, angle, ...alts] = reference[i];
    const p = r.central.best;
    assert.ok(Math.abs(p.ms / 86400000 + 2440587.5 - tt) < .00002);
    assert.ok(Math.abs(p.angle - angle) < .00001);
    assert.ok(Math.abs(r.geo.angle - data.arcs[i].minDegrees) < .000001);
    assert.ok([p.jupiter, p.other, p.sun].every((x, j) => Math.abs(x - alts[j]) < .01));
    assert.equal(r.tests.length, 2);
    assert.notEqual(r.tests[0].best.jupiter, r.tests[1].best.jupiter);
  }
  assert.deepEqual(arcs.map(r => r.central.crossings.length), [1, 0, 1]);
  assert.ok(arcs[0].central.view.jupiter > 5 && arcs[0].central.view.sun < -6);
  assert.equal(arcs[2].central.view, null);
  const t = arcs[2].central.best.ms - g.dt * 1000;
  assert.match(ancientDate(t, "Gregorian"), /^2 BCE 08-24 04:24/);
  assert.match(ancientDate(t, "Julian"), /^2 BCE 08-26 04:24/);
  assert.equal(readEvents(overlapText([["Approach", t, t, "DE441"]]))[0].date, "-000001-08-24");
  assert.throws(() => gulfSky(data.arcs[2], t + 9 * 86400000, data.rotation, 0, 0, 0));
});
test("Q259 · adding the lunar constraint can eliminate the return", () => {
  const pair = { ...v, system: "Venus", moons: "None", radiusDeg: 2 };
  const r = configuration(A, pair);
  assert.equal(r.runs.length, 2);
  assert.equal(new Date(r.best.ms).toISOString().slice(0, 10), "2033-12-29");
  assert.ok(Math.abs(r.best.angle - .14834) < .0001);
  const withMoon = configuration(A, { ...pair, moons: "Moon" });
  assert.equal(withMoon.runs.length, 0);
  assert.ok(Math.abs(withMoon.best.angle - 5.81589) < .0001);
  const all = configuration(A, { ...v, horizon: 115 });
  assert.equal(all.names.length, 13);
  assert.equal(all.best.details.length, 13);
  assert.throws(() => configuration(A, { ...v, stride: 24 }));
  assert.throws(() => configuration(A, { ...v, horizon: 99 }));
});
test("Q259 · fixed axes, radius tolerance and comparison dates", () => {
  const fixed = configuration(A, { ...v, radiusDeg: 180, horizon: 125, align: "Fixed" });
  const radial = configuration(A, { ...v, radiusDeg: 180, horizon: 125, radiusPct: .01 });
  assert.equal(fixed.runs.length, 1);
  assert.equal(radial.runs.length, 0);
  assert.match(radial.best.limiting, /distance/);
  assert.ok(fixed.best.details.find(p => p.name === "Earth").angle > 30);
  assert.equal(readEvents(overlapText([["Trial", fixed.runs[0].first, fixed.runs[0].last, "UT"]])).length, 1);
});
