import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { axisError, basis, galacticMotion, observerShift, separation } from "../web/star-lab-model.js";
import { outsideSun, sinusoidAmplitude, solarReflex } from "../web/solar-reflex.js";
const require = createRequire(import.meta.url);
const a = require("../web/vendor/astronomy-engine-2.1.19.js");
const stars = require("../web/data/stellar-frames.json");
const counts = require("../web/data/solar-counts.json");
const archive = require("../web/data/solar-barycenter.json");
const close = (x, y, eps = 1e-8) => assert.ok(Math.abs(x - y) < eps, x + " vs " + y);
const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);

test("the ERFA precessing grid preserves pair angles and XHIP has complete rows", () => {
  const matrices = Object.values(stars.rotations);
  assert.equal(matrices.length, 801);
  assert.equal(Object.keys(stars.stars).length, 12);
  assert.ok(Object.values(stars.stars).every(r => r.length === 11 && r.every(Number.isFinite)));
  const p = basis(83, -.3).n, q = basis(85, -2).n;
  for (const r of matrices) {
    for (let i = 0; i < 3; i++) {
      close(dot(r[i], r[i]), 1);
      close(dot(r[i], r[(i + 1) % 3]), 0);
    }
    close(separation(r.map(row => dot(row, p)), r.map(row => dot(row, q))), separation(p, q));
  }
});

test("ICRS motion rotates to Galactic including both tangent bases", () => {
  const [, ra, dec, , pmra, pmdec] = stars.stars.Sirius;
  const g = galacticMotion({ ra, dec, pmra, pmdec });
  // Independent Astropy SkyCoord(...,frame="icrs").galactic, small frame-bias tolerance.
  close(g.l, 227.22816604, 1e-5);
  close(g.b, -8.88779320, 1e-5);
  close(g.pml, 863.85791745, .0001);
  close(g.pmb, -1023.60961477, .0001);
  close(Math.hypot(g.pml, g.pmb), Math.hypot(pmra, pmdec));
  const fields = { position: .1, motion: .05, correlation: -.5, elapsed: 10 };
  close(axisError(fields), Math.sqrt(.21));
  close(axisError({ ...fields, elapsed: -10 }), Math.sqrt(.31));
});

test("observer change depends on projected baseline and preserves a zero baseline", () => {
  const fixed = { stellar_direction: (ra, dec, px, x, y, rv, t, i) => basis(ra, dec).n[i] };
  const values = { body: "Earth", year: 2026, month: 1, star: "Sirius" };
  const same = observerShift(fixed, a, stars, values);
  assert.ok(same.rows.every(r => r.mas === 0));
  const far = observerShift(fixed, a, stars, { ...values, body: "Neptune" });
  close(far.baseline, 30.05845, .0001);
  assert.ok(far.chosen.mas > 11000 && far.chosen.mas < 11500);
  assert.ok(Math.abs(far.change) < 7);
});

test("three-axis solar distances, daily counts, and sensitivity checks", () => {
  assert.equal(archive.rows.filter(row => Math.hypot(...row.slice(2, 5)) > 695700).length, 2061);
  const all = outsideSun(counts, -10000, 2100);
  assert.equal(all.days, 4419800);
  assert.equal(all.counts[1], 2855404);
  assert.ok(counts.years.every(([d, l, n, h, t]) => d >= l && l >= n && n >= h && h >= 0 && t <= d));
  assert.equal(outsideSun(counts, 1750, 2029).counts[1], 62750);
  assert.ok(Math.abs(all.percent[1] - all.percent[3]) < .001);
  assert.throws(() => outsideSun(counts, 2000, 1900));
});

test("the same solar velocity has distinct sidereal and synodic projections", () => {
  const pure = Array.from({ length: 99 }, (_, i) => ({
    time: i * 86400000, v: 7 + 3 * Math.cos(i / 15 * 2 * Math.PI) + 4 * Math.sin(i / 15 * 2 * Math.PI),
  }));
  close(sinusoidAmplitude(pure, 15, "v"), 5);
  const { fits } = solarReflex(a, 1980, 40);
  close(fits[0].fixed, 12.42133, .0001);
  close(fits[1].moving, 12.47461, .0001);
  assert.ok(fits[1].fixed < 1 && fits[0].moving < 1);
  assert.throws(() => solarReflex(a, 2081, 80));
});
