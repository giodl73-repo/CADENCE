import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { dayView, sunMatches, moonTable, skyYear, extrema, shortestShadow, sidereal } from "../web/sky-calendar-model.js";

import { midnight, localStamp, delta, dayMs } from "../web/site-time.js";
const tromso = { latitude: 69.65, longitude: 18.96, zone: 2, date: "2025-06-21", lock: "Clock", minute: 0 };

test("Midnight Sun makes a complete turn and a polar sunset lock can fail", () => {
  const { track, sky, events } = dayView(A, tromso);
  assert.equal(events.length, 0);
  assert.ok(track.every(p => p.altitude > 0));
  const turn = track.slice(1).reduce((sum, p, i) => sum + delta(p.azimuth, track[i].azimuth), 0);
  assert.ok(Math.abs(turn - 360) < 1);
  assert.ok(sky.find(p => p.name === "Vega"));
  assert.equal(dayView(A, { ...tromso, lock: "Sunset" }).instant, undefined);
  const b = dayView(A, { ...tromso, date: "2025-09-21", lock: "Sunset" });
  assert.equal(b.instant, b.events.find(e => e.direction === -1).ms);
  assert.ok(Math.abs(b.sky[0].altitude + 0.833) < 0.01);
  assert.throws(() => midnight("2025-02-29", 0));
});

test("Sun matching tests both coordinates and can return an empty result", () => {
  const query = { lat: 51.5074, lon: -0.1278, offset: 0, targetDate: "2025-09-22", clock: "09:00", tolerance: 0.25, back: 190 };
  const { rows } = sunMatches(A, query);
  assert.deepEqual(rows.map(e => localStamp(e.ms, 0).slice(0, 16)), ["2025-03-21 09:14", "2025-03-20 09:14"]);
  assert.ok(rows.every(e => Math.max(Math.abs(e.azGap), Math.abs(e.altGap)) <= query.tolerance));
  assert.equal(sunMatches(A, { ...query, back: 2, tolerance: 0.01 }).rows.length, 0);
  assert.equal(delta(359.5, 0), -0.5);
});

test("Moon calendar keeps local dates without a rise and resolves a four-day shift", () => {
  const rows = moonTable(A, { moonLat: 51.5074, moonLon: -0.1278, moonZone: 0, first: "2025-01-01", days: 31 });
  assert.equal(rows[19].rise.length, 0);
  assert.ok(Math.abs(rows[0].rise[0].azimuth - rows[4].rise[0].azimuth - 38.275) < 0.01);
  for (const r of rows) for (const e of [...r.rise, ...r.set]) assert.ok(e.ms >= r.start && e.ms < r.start + dayMs);
});

test("Solar year retains equal minute extremes and accounts for missing darkness", () => {
  const { rows, rise } = skyYear(A, { north: 34.05, east: -118.25, year: 2025, utc: -8, darkness: -18, minimum: 10 });
  assert.equal(rows.length, 365);
  assert.equal(rows.filter(r => r.visible).length, 267);
  assert.equal(rise.first.length, 17);
  assert.equal(rise.first[0].minute, 281);
  assert.deepEqual(extrema([{ start: 0, set: [] }], "set"), { first: [], last: [], missing: 1 });
  const polar = skyYear(A, { north: 69.65, east: 18.96, year: 2024, utc: 1, darkness: -18, minimum: 1 });
  assert.equal(polar.rows.length, 366);
  assert.ok(polar.rows.some(row => row.max === null));
  assert.equal(polar.rows.filter(r => r.visible).length, 0);
});

test("Greenwich sidereal wrap, Delhi solstice shadow and Aberdeen night", () => {
  const first = Date.UTC(2025, 0, 1);
  const times = sidereal(A, first, 6.75);
  assert.deepEqual(times.map(t => localStamp(t, 0).slice(11)), ["00:01:23", "23:57:27"]);
  assert.equal(sidereal(A, first, 15).length, 1);
  const [solstice, transit, best] = shortestShadow(A, new A.Observer(28.61, 77.21, 0), Date.UTC(2025, 5, 21));
  assert.ok(solstice.shadow > 1.47 && best.shadow < 0.091);
  assert.equal(transit.time, best.time);
  const at = date => dayView(A, { ...tromso, latitude: 57.15, longitude: -2.1, zone: 0, date }).events;
  const winter = at("2025-12-21");
  const night = at("2025-06-22")[0].ms - at("2025-06-21")[1].ms;
  assert.ok(Math.abs((winter[1].ms - winter[0].ms - night) / 60000 - 36.1) < 0.1);
});
