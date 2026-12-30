import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dot, unwrap, times, poles, trail, nutation } from "../web/orientation-model.js";

const get = name => JSON.parse(readFileSync(new URL("../web/data/" + name + ".json", import.meta.url)));
const stars = get("stellar-frames"), data = get("orientation");

test("Orbital and equatorial normals move separately and both are perpendicular to each equinox", () => {
  assert.equal(times(data).length, 801);
  for (const year of times(data)) {
    const { spin, ecliptic, tilt } = poles(data, stars, year);
    assert.ok(Math.abs(dot(stars.rotations[year][0], ecliptic)) < 1e-12);
    assert.ok(Math.abs(dot(stars.rotations[year][0], spin)) < 1e-12);
    assert.ok(tilt > 21 && tilt < 25);
  }
  assert.ok(Math.abs(poles(data, stars, 2000).tilt - 23.43928) < 1e-5);
});

test("Tangent transport and RA unwrap preserve direction across grid changes", () => {
  assert.equal(unwrap(1, 359), 361);
  assert.equal(unwrap(359, 1), -1);
  const input = { star: "Vega", firstEpoch: 1900, lastEpoch: 2100, positionAngle: 45 };
  const series = trail(stars, input);
  assert.equal(series.length, 9);
  assert.ok(Math.abs(series[0].pa - 45.705466) < 1e-5);
  assert.ok(Math.abs(series[8].pa - 44.295645) < 1e-5);
  const other = trail(stars, { ...input, positionAngle: 75 });
  assert.ok(other.every((p, i) => Math.abs(p.pa - series[i].pa - 30) < 1e-10));
  assert.throws(() => trail(stars, { ...input, firstEpoch: 1901 }));
});

test("Nutation residual uses microarcsecond precision and a pole projection", () => {
  const input = { begin: "1990-01-01", end: "2035-12-31", component: "psi" };
  const r = nutation(data, input);
  assert.equal(r.rows.length, 16801);
  assert.equal(r.largest.diff, -2.748);
  assert.equal(r.largest.ms, Date.parse("1990-11-05"));
  assert.ok(Math.abs(r.largestPole.pole - 1.10408) < 0.00001);
  const epsilon = nutation(data, { ...input, component: "epsilon" });
  assert.equal(Math.abs(epsilon.largest.diff), 0.861);
  assert.equal(epsilon.largestPole.pole, r.largestPole.pole);
  assert.throws(() => nutation(data, { ...input, end: "1989-12-31" }));
});
