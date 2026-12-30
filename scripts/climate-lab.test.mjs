import { test } from "node:test";
import assert from "node:assert/strict";
import { compareAges, seasonalFlux } from "../web/climate-lab-model.js";

test("chronology offset, error envelopes and direction of ages are explicit", () => {
  const age = { younger: 11653, older: 11653, errors: "counting" };
  const [la, pat, nz, user] = compareAges(age);
  assert.equal(la.onset, "Overlaps boundary");
  assert.equal(pat.end, "418–836 yr before");
  assert.equal(pat.crossing, "Entirely inside");
  assert.equal(nz.crossing, "Entirely inside");
  assert.equal(user.end, "Overlaps boundary");
  assert.equal(compareAges({ ...age, errors: "nominal" })[0].onset, "44–224 yr before");
  assert.equal(compareAges({ ...age, younger: 9000, older: 9500 })[3].crossing, "Outside");
  assert.throws(() => compareAges({ ...age, older: 10000 }));
});

test("solar perihelion rotates into the heliocentric convention used by Rust", () => {
  const model = {
    daily_insolation: (lat, l, e, tilt, peri) => (1 - e * Math.cos(l - peri)) ** 2,
    northern_summer_energy: (lat, e, tilt, peri, threshold) => threshold,
  };
  const [sun, opposite, circular] = seasonalFlux(model,
    { latitude: 65, tilt: 23.44, perihelion: 90, eccentricity: .04 });
  assert.equal(sun.flux[90], 1.04 ** 2);
  assert.equal(sun.flux[90], opposite.flux[270]);
  assert.ok(circular.flux.every(f => f === 1));
  assert.equal(sun.summer, 0);
});
