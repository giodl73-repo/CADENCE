import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { poleAt, thresholdWindows } from "../web/spin-pole-model.js";

const { models } = JSON.parse(readFileSync(new URL("../web/data/spin-poles.json", import.meta.url), "utf8"));

test("planet poles agree with the J2000 pole vectors from NAIF SPICE", () => {
  // Third row of SPICE pxform('J2000', 'IAU_<PLANET>', t), at 1950 and 2050 TDB model years.
  const references = [
    [1950, "Mercury", [0.091505061635, -0.469584319888, 0.878132900084]],
    [1950, "Venus", [0.018690814169, -0.387708808362, 0.921592390043]],
    [1950, "Earth", [-0.004860646779, -0.000027189674, 0.999988186617]],
    [1950, "Mars", [0.446224461662, -0.405528865383, 0.797765673087]],
    [1950, "Jupiter", [-0.014577756308, -0.430350623449, 0.902544087521]],
    [1950, "Saturn", [0.085429487525, 0.073240033030, 0.993648680482]],
    [1950, "Uranus", [-0.211999581538, -0.941559157290, -0.261768085817]],
    [1950, "Neptune", [0.354816960834, -0.639368288792, 0.682138633704]],
    [2050, "Mars", [0.446087726877, -0.406953755702, 0.797116290543]],
    [2050, "Jupiter", [-0.014593992824, -0.430308773327, 0.902563778894]],
    [2050, "Neptune", [0.361777990496, -0.635686466301, 0.681923311051]],
  ];
  for (const [year, planet, expected] of references) {
    const { ra, dec } = poleAt(models[planet], year);
    const a = ra * Math.PI / 180;
    const d = dec * Math.PI / 180;
    const vector = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
    assert.ok(vector.every((value, index) => Math.abs(value - expected[index]) < 1e-11), planet + " " + year);
  }
});

test("the sampled joint cutoff refines both edges and handles clipped windows", () => {
  const measure = time => Math.max(Math.abs(time - 1.5), Math.abs(time - 2.5));
  const samples = [0, 1, 2, 3, 4].map(time => [time, measure(time)]);
  const [[from, to]] = thresholdWindows(samples, 0.75, measure);
  assert.ok(Math.abs(from - 1.75) < 1e-6 && Math.abs(to - 2.25) < 1e-6);
  assert.deepEqual(thresholdWindows(samples, 0.4, measure), []);
  assert.deepEqual(thresholdWindows(samples, 3, measure), [[0, 4]]);
});
