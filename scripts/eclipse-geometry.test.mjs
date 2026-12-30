import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { eclipseGeometry, eclipseSeasonEvents, geometryNames, geometryRange, geometryRecords, latestEclipseSeasonMatch } from "../web/eclipse-geometry-model.js";

const model = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
const geometry = eclipseGeometry(model, 2026, 1);
const utc = time => new Date(time).toISOString().slice(0, 10);

test("the geometry archive includes ordinary syzygies and the four 2026 eclipses", () => {
  assert.equal(geometry.rows.length, 25);
  assert.equal(geometry.groups.length, 2);
  assert.deepEqual(geometry.rows.filter(row => row.eclipse).map(row => [utc(row.eclipse.time), row.eclipse.kind]), [
    ["2026-02-17", "annular"], ["2026-03-03", "total"], ["2026-08-12", "total"], ["2026-08-28", "partial"],
  ]);
  assert.equal(geometry.rows[0].eclipse, null);
  assert.ok(geometry.rows[0].latitude > 4);
});

test("node and perigee filters change phase selections without changing eclipse peaks", () => {
  const limited = geometryRecords(geometry.rows, 0, 0);
  const broad = geometryRecords(geometry.rows, 36, 36);
  assert.equal(limited.length, 4);
  assert.ok(broad.some(record => record.event === geometryNames.newMoon && utc(record.time) === "2026-08-12"));
  assert.ok(!broad.some(record => record.event === geometryNames.perigee && utc(record.time) === "2026-08-12"));
  assert.ok(broad.some(record => record.event === geometryNames.perigee));
  assert.deepEqual(broad.filter(record => limited.some(eclipse => eclipse.event === record.event)), limited);
});

test("geometry windows reject invalid or out-of-range years", () => {
  assert.throws(() => geometryRange(1899, 3));
  assert.throws(() => geometryRange(2100, 3));
  assert.throws(() => geometryRange(2026, 2));
});

test("the three-event search uses an hour window and keeps each timestamp inside its year range", () => {
  const events = eclipseSeasonEvents(model, 2010, 2026);
  assert.ok(events.every(item => item.time >= Date.UTC(2010, 0, 1) && item.time < Date.UTC(2027, 0, 1)));
  assert.deepEqual(latestEclipseSeasonMatch(events, 72).map(item => [item.label, utc(item.time)]), [
    ["Lunar perigee", "2015-03-19"], ["total solar eclipse", "2015-03-20"], ["March equinox", "2015-03-20"],
  ]);
  assert.deepEqual(latestEclipseSeasonMatch(events, 27), []);
  assert.equal(latestEclipseSeasonMatch(events, 28).length, 3);
  assert.throws(() => eclipseSeasonEvents(model, 2026, 2010));
  assert.throws(() => latestEclipseSeasonMatch(events, NaN));
});
