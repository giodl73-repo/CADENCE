import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { poleVectors, torque, seasons, perihelionTerms } from "../web/spin-lab-model.js";

test("the cartographic and spin pole differ only for the two retrograde planets", () => {
  const v = { poleDay: "2000-01-01", utHour: 12 };
  const north = poleVectors(A, { ...v, poleSign: "North" });
  const spin = poleVectors(A, { ...v, poleSign: "Spin" });
  assert.equal(north.length, 8);
  assert.deepEqual(north.filter(r => r.retrograde).map(r => r.body), ["Venus", "Uranus"]);
  for (const [i, p] of north.entries()) {
    assert.ok(Math.abs(Math.hypot(p.x, p.y, p.z) - 1) < 1e-12);
    for (const k of ["x", "y", "z"]) assert.equal(spin[i][k], p.retrograde ? -p[k] : p[k]);
  }
  assert.ok(Math.abs(north[3].ra - 317.680854) < .000001);
  assert.ok(Math.abs(north[3].dec - 52.88644) < .000001);
  assert.throws(() => poleVectors(A, { ...v, poleDay: "1800-01-01" }), /1900/);
});

test("synchronism changes both the spin period and the assumed figure", () => {
  const v = { au: .1, stellar: 1, rotation: "Locked", elliptic: .003273795, tilt: 23.44, e: 0 };
  const model = { spin_precession: () => 1 };
  const r = torque(model, v), fixed = torque(model, { ...v, shape: "Fixed" });
  assert.equal(r.hours, r.days * 24);
  assert.ok(Math.abs(r.h - 2.440517e-5) < 1e-10);
  assert.ok(r.warnings[0].includes("synchronous"));
  assert.equal(fixed.h, v.elliptic);
  assert.equal(torque(model, { ...v, tilt: 0 }).years, null);
  assert.throws(() => torque(model, { ...v, rotation: "Free", spin: 2, elliptic: .05 }), /exceeds/);
});

test("season labels include the supplied start and signed solar-day conversions", () => {
  const w = { season_days: period => period / 4 };
  const v = { world: "Custom", equinox: "2026-03-20", period: 225, ecc: 0, peri: 0, sidereal: -5832 };
  const r = seasons(w, v);
  assert.equal(r.quarters[0].at, Date.UTC(2026, 2, 20));
  assert.ok(Math.abs(r.solarDay - 116.826923) < .000001);
  assert.equal(r.quarters[3].finish - r.quarters[0].at, v.period * 86400000);
  assert.equal(seasons(w, { ...v, sidereal: 225 * 24 }).solarDay, null);
  assert.throws(() => seasons(w, { ...v, sidereal: 0 }), /undefined/);
});

test("Mercury ring sum preserves the unit conversion and the series remainder", () => {
  for (const [terms, expected] of [[1, 3.91419], [3, 5.33132], [24, 5.53822]]) {
    const sum = perihelionTerms(terms).reduce((a, p) => a + p.arcsec, 0);
    assert.ok(Math.abs(sum - expected) < .000005);
  }
});
