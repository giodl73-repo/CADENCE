import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { sunPath, constellationTracks, record, decode, fromJdn, jdn, reform } from "../web/historical-sky-model.js";

test("All planet visit sequences survive halving the step, including repeat crossings", () => {
  const paths = constellationTracks(A, { start: 2000 });
  assert.deepEqual(paths.map(r => r.names.length), [15, 14, 13, 14, 14, 15, 14, 15]);
  assert.ok(paths[2].names.includes("Ophiuchus"));
  assert.ok(!paths[2].names.includes("Cetus"));
  assert.ok(paths[0].names.includes("Auriga"));
  for (const p of paths) {
    const fine = sunPath(A, p.world, 2000, 16384);
    assert.deepEqual(fine.runs.map(r => r.name), p.runs.map(r => r.name));
    assert.ok(p.runs.every((r, i) => Math.abs(fine.runs[i].ms - r.ms) < 1100 && r.end > r.ms));
    assert.ok(Math.abs(p.days - fine.days) < 2e-5);
    assert.ok(Math.abs(p.points.at(-1).lon - p.points[0].lon) < .0001);
  }
});

test("Julian and Gregorian rules differ at the gap, leap centuries and epoch zero", () => {
  assert.equal(jdn(-4712, 1, 1, "Julian"), 0);
  assert.equal(jdn(2000, 1, 1, "Gregorian"), 2451545);
  assert.equal(jdn(1582, 10, 4, "Reform1582"), 2299160);
  assert.equal(jdn(1582, 10, 15, "Reform1582"), 2299161);
  assert.deepEqual(fromJdn(2299160, "Gregorian"), { year: 1582, month: 10, day: 14 });
  assert.throws(() => jdn(1582, 10, 10, "Reform1582"));
  assert.throws(() => jdn(1700, 2, 29, "Gregorian"));
  assert.equal(jdn(1700, 2, 29, "Julian") + 1, jdn(1700, 3, 1, "Julian"));
  assert.throws(() => jdn(2026, 4, 31, "Julian"));
});

test("Round-trip explicit local minutes across BCE, year zero, leap rules and calendar changes", () => {
  for (const year of [-4712, -44, -1, 0, 1, 45, 99, 100, 1582, 1600, 1700, 2026, 9999]) {
    for (const rule of ["Julian", "Gregorian", "Reform1582"]) {
      for (const zone of [-12, -5, 0, 5.75, 14]) {
        const v = { year, month: 1, day: 1, hour: 0, minute: 1, zone, rule };
        const r = JSON.parse(JSON.stringify(record(v)));
        assert.deepEqual(decode(r), v);
        assert.throws(() => decode({ ...r, julianDate: r.julianDate + 1 }));
        assert.throws(() => decode({ ...r, yearNumbering: "civil" }));
      }
    }
  }
});

test("Same date label across 1582 and 1583 need not mean the same elapsed days", () => {
  const values = { month: 6, day: 16, hour: 19, minute: 30, zone: -5, lat: 4.71, lon: -74.07, elapsed: 365 };
  const [a, b, c, d, e] = reform(A, values);
  assert.equal(b.jd - a.jd, 355);
  assert.equal(c.jd - a.jd, 365);
  assert.equal(e.jd - d.jd, 365);
  assert.equal(c.label.day, 26);
  assert.ok(Math.abs(b.az - a.az - 15.342) < .001);
  assert.ok(Math.abs(c.az - a.az) < .31);
  assert.deepEqual(reform(A, { ...values, elapsed: 355 })[2], b);
  assert.equal(reform(A, { ...values, month: 12 })[1].days, 365);
});
