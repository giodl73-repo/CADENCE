import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { angleEvents } from "../web/angle-events.js";
import { delta } from "../web/site-time.js";
import {lunarDays,totality,lunarLongitudes,lunarMonth,meridianRises} from "../web/lunar-paths-model.js"
import {localStamp,horizontal} from "../web/site-time.js"
const date=t=>localStamp(t,0)
const ec={eclLat:44.98,eclLon:-93.27,eclZone:-6,eclDate:"2026-12-29",eclFloor:0,eclYears:5};
const pair={pairLat:40,pairLon:-74,pairZone:-5,pairDate:"2026-01-01",pairDays:180}
const month={joinLat:40,joinLon:-74,joinZone:-5,joinDate:"2026-01-01"}
const lon={lonLat:40,lonLon:-74,lonZone:-5,lonDate:"2026-01-01",lonDays:90,origin:"Local",frame:"Date",target:0}
const rim={rimDate:"2025-01-01",rimDays:31,rimLon:0,hemi:"North",rimLevel:-.83,tol:3,way:"West"}

test("Q224 · a western rise and a tangent are different solutions on the same meridian", () => {
  const { rises, grazes } = meridianRises(A, { ...rim, rimDate: "2025-01-27", rimDays: 1 });
  const r = rises[0], g = grazes[0];
  assert.ok(Math.abs(r.lat - 61.95883) < .0001 && Math.abs(r.az - 180.212) < .002);
  assert.ok(r.rate > 0 && g.lat > r.lat);
  function height(p, offset) {
    return horizontal(A, new A.Observer(p.lat, 0, 0), p.ms + offset, "Moon").altitude;
  }
  for (const p of [r, g]) assert.ok(Math.abs(height(p, 0) + .83) < .000001);
  assert.ok(height(r, 10000) > -.83 && height(r, -10000) < -.83);
  assert.ok(height(g, 10000) < -.83 && height(g, -10000) < -.83);
  const south = meridianRises(A, { ...rim, rimDays: 15, hemi: "South", way: "North" });
  assert.ok(south.rises.length && south.rises.every(p => p.lat < 0 && Math.abs(delta(p.az, 0)) < rim.tol));
});

test("Q235 · compare all four events on one local date", () => {
  const events = lunarDays(A, { ...pair, pairDate: "2026-04-17", pairDays: 1 });
  const row = events.matches[0];
  assert.equal(row.day, "2026-04-17");
  assert.equal(localStamp(row.times[0], -5), "2026-04-17 04:59:22");
  assert.ok(row.fraction < .01 && row.times.every((x, i) => !i || x > row.times[i - 1]));
  assert.equal(lunarDays(A, { ...pair, pairLat: 80, pairDate: "2026-06-21", pairDays: 2 }).missing, 2);
});

test("Q227 · totality below, above, and partly above the horizon", () => {
  const [first, second, third] = totality(A, ec);
  assert.equal(first.minutes, 0);
  assert.match(date(second.peak), /^2029-06-26 03:22/);
  assert.ok(second.contacts[2].alt > 0 && second.contacts[1].alt < 0);
  assert.ok(Math.abs(second.total - second.minutes) < .001);
  assert.ok(third.minutes > 0 && third.minutes < third.total);
  const high = totality(A, { ...ec, eclFloor: 12 });
  assert.ok(high[1].minutes > 0 && high[1].minutes < second.minutes);
});

test("Q268/297 · ignore the opposite meridian, include multiple roots and grazing", () => {
  const scan = f => angleEvents(f, 0, 100000, 20000).events;
  assert.equal(scan(t => 179 + t / 40000).length, 0);
  assert.equal(scan(t => (t - 50000) / 10000).length, 1);
  const parabola = t => ((t - 47000) / 10000) ** 2;
  assert.equal(scan(parabola)[0].kind, "Touch");
  assert.deepEqual(scan(t => parabola(t) - .1).map(x => x.kind), ["Decreasing", "Increasing"]);
  assert.equal(scan(t => (t - 100000) / 10000).length, 0);
  const m = lunarMonth(A, month);
  assert.equal(m.geo.length, 1);
  assert.equal(m.local.length, 1);
  assert.match(date(m.local[0].ms), /^2026-01-18 21:27/);
  assert.ok(m.local[0].ms - m.geo[0].ms > 90 * 60000);
});
test("Q297 · alternate origins and ecliptics actually change the event times", () => {
  const events = lunarLongitudes(A, lon);
  assert.equal(events.length, 3);
  assert.ok(events.every(e => Math.abs(delta(e.local, 0)) < .00001));
  assert.deepEqual(events, lunarLongitudes(A, { ...lon, target: 360 }));
  const first = changes => date(lunarLongitudes(A, { ...lon, lonDays: 30, ...changes })[0].ms).slice(11, 16);
  assert.deepEqual([first({}), first({ origin: "Earth" }), first({ frame: "J2000" })],
    ["12:48", "13:25", "13:23"]);
});
