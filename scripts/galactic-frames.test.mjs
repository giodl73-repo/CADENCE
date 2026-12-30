import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inclinations, angularMomentum, rotationPeriods, translate, camera, distance } from "../web/galactic-frames-model.js";

const [orientation, stars, tracks, reference] = ["orientation", "stellar-frames", "neighborhood", "galactic-potentials"]
  .map(f => JSON.parse(readFileSync(new URL("../web/data/" + f + ".json", import.meta.url))));
const near = (n, expected, tol = 1e-6) => assert.ok(Math.abs(n - expected) < tol, n + " ≠ " + expected);

test("Conventional Galactic coordinate plane differs from the fitted Galactocentric orientation", () => {
  const rows = inclinations(orientation, stars, tracks);
  assert.equal(rows.length, 801);
  const now = rows.find(r => r.epoch === 2000);
  near(now.plane, 60.188556);
  near(now.north, 42.715339);
  near(now.projection, 180.789563);
  assert.ok(rows.every(r => Math.abs(r.north + r.south - 180) < 1e-10 && r.projection > 0));
  near(Math.max(...rows.map(r => r.plane)), 60.872063);
});

test("Sun-relative positions recover the XHIP distances in both series", () => {
  for (const track of [tracks.near, tracks.disk]) {
    const positions = translate(track, "sun");
    const middle = (positions.length - 1) / 2;
    assert.ok(positions.every(frame => frame[0].every(v => v === 0)));
    for (const [i, name] of tracks.names.entries()) {
      if (i) near(Math.hypot(...positions[middle][i]), 1000 / stars.stars[name][3], .000015);
    }
    for (const i of [0, middle, positions.length - 1]) {
      const p = translate(track, "galaxy")[i];
      near(distance(p[1], p[4]), distance(positions[i][1], positions[i][4]));
    }
  }
  assert.deepEqual(tracks.disk.positions.slice(549, 552), [0, 500, 1000].map(i => tracks.near.positions[i]));
});

test("The Sun follows the existing MWPotential2014 orbit in the adopted right-handed frame", () => {
  for (const [age, radius, z, turns] of reference.MWPotential2014.samples.slice(0, 276)) {
    const [x, y, h] = tracks.disk.positions[550 - 2 * age][0];
    near(Math.hypot(x, y), 1000 * radius, 0.01);
    near(h, z, 0.01);
    near(Math.sin(turns * Math.PI * 2), -y / Math.hypot(x, y), 0.000005);
  }
  near(angularMomentum(tracks), -1994.75666, 0.0001);
});

test("Camera rotation preserves length and differential disk rotation depends on radius", () => {
  const view = camera(-36, 59);
  near(Math.hypot(...view([3, 4, 12])), 13);
  const rows = rotationPeriods(230, 1);
  near(rows[1].period, 216.950970);
  near(rows[0].turns / rows[4].turns, 5);
  assert.throws(() => rotationPeriods(0, 5));
});
