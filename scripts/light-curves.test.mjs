import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { phase, binary, fold, twice, aliasStudy, blockDelays, transitStudy } from "../web/light-curves-model.js";

import { findMinima, predictedExtrema, pulsar, arrival, transitChance } from "../web/variable-observing.js";
const load = file => JSON.parse(readFileSync(new URL("../web/data/" + file + ".json", import.meta.url)));
const { binary: eb, planet: host } = load("photometry");
const catalog = load("binary-minima");
const near = (a, b, error = 1e-6) => assert.ok(Math.abs(a - b) < error, a + " ≠ " + b);
const observation = {date: "2026-12-29", zone: -8, latitude: 34, longitude: -116, hour: 18, duration: 12,
  nights: 7, minPeriod: 0, maxPeriod: 5, minDepth: 1, altitude: 20, darkness: -12};

test("Binary minima cross midnight, convert HJD and use independent sky, period and range cuts", () => {
  assert.equal(catalog.stars.length, 20);
  const rows = findMinima(A, catalog, observation);
  assert.equal(rows.length, 9);
  assert.equal(rows[0].star, "RT Per");
  const correction = (rows[0].hjd - 2440587.5) * 86400 - rows[0].ms / 1000;
  near(correction, 348.162036, 0.03); // ERFA epv00 Earth heliocentric projection
  assert.ok(rows.every(r => r.height >= 20 && r.sun <= -12 && r.period <= 5 && r.depth >= 1));
  assert.equal(findMinima(A, catalog, { ...observation, minDepth: 2 }).length, 3);
  assert.equal(findMinima(A, catalog, { ...observation, minDepth: 5 }).length, 0);
  assert.throws(() => findMinima(A, catalog, { ...observation, maxPeriod: 3, minPeriod: 4 }));
});

test("Mira minimum uses the decline fraction and entered maxima replace the epoch only", () => {
  const input = { variable: "W And", margin: 14, drift: 7 };
  const a = predictedExtrema(input), b = predictedExtrema({ ...input, recent: "2026-12-21" });
  assert.equal(a.rows[1].ms, Date.parse("2027-06-28"));
  assert.equal(b.rows[0].source, "Entered");
  assert.equal(b.rows[1].ms, Date.parse("2027-08-08"));
  assert.equal((b.rows[4].late - b.rows[4].ms) / 86400000, 28);
  assert.throws(() => predictedExtrema({ ...input, recent: "2026-02-30" }));
});

test("Folding handles negative turns and missing phase bins", () => {
  assert.equal(phase(-0.25, 0, 1), .75);
  assert.equal(phase(-1, 0, 1), 0);
  const series = fold([[0, 3], [0.25, 5]], 0, 1, 4);
  assert.deepEqual(series.map(r => r[1]), [3, 5, null, null]);
  assert.deepEqual(twice(series).map(r => r[0]), [0.125, .375, .625, .875, 1.125, 1.375, 1.625, 1.875]);
  assert.equal(eb.samples.length, 12785);
  assert.equal(host.samples.length, 11396);
  near(phase(eb.samples[0][0], binary.epoch, binary.period), 0.06104, .00001);
});

test("KIC 9832227 yields a half-period sine fit and stronger full-period shape", () => {
  const result = mask => aliasStudy(eb.samples, { trial: binary.period, mask });
  const { scores, window } = result("all");
  near(scores[0].sinusoid, .91156, .00001);
  assert.ok(scores[0].sinusoid > scores[1].sinusoid);
  assert.ok(scores[1].shape > scores[0].shape && scores[1].shape > scores[2].shape);
  assert.ok(window[0][1] < .00001);
  near(result("night").window[0][1], .810074, .000001);
});

test("Template timing recovers added clock errors and rejects shifts outside the search range", () => {
  const run = (offset, change) => blockDelays(eb.samples, { offset, change });
  const r = run(0, 0);
  assert.equal(r.rows[0].seconds, 0);
  assert.equal(r.rows.length, 11);
  near(run(1, 0).correction - r.correction, -1, .02);
  near(run(0, 3).apparentChange - r.apparentChange, 3, .04);
  assert.throws(() => run(-4, 6), /search limit/);
});

test("Alternating Kepler-18 events distinguish half-period from published periods", () => {
  const run = (planet, factor, maskOthers = "hide") => transitStudy(host.samples, { planet, factor, maskOthers });
  assert.deepEqual(run("c", "1").depth, [2056, 2039]);
  assert.deepEqual(run("c", ".5").depth, [2048, 27.5]);
  assert.deepEqual(run("d", 1).depth, [2953.5, 3059]);
  assert.deepEqual(run("b", 1).depth, [209.5, 213]);
  assert.equal(run("c", 1, "keep").rows.length, host.samples.length);
  assert.ok(run("d", 1).rows.length < host.samples.length);
});

test("Pulsar geometric correction agrees with independent ERFA barycentric projection and its derivative", () => {
  const [first, ...rest] = pulsar(A, { year: 2025, siteLat: 34, siteLon: -116, ra: 0, dec: 0, milliseconds: 1000 });
  assert.equal(rest.length, 365);
  near(first.orbit, -92.030014, 0.02);
  const site = new A.Observer(34, -116, 0);
  const value = h => arrival(A, first.t + h * 1000, site, [1, 0, 0], 1000).offset;
  near(first.apparent, 1000 * (1 - (value(60) - value(-60)) / 120), .00001);
});

test("Transit probabilities are conditional on omega and exclude collisions", () => {
  const v = { rStar: 2.05, rPlanet: 1.51, axis: .038, eccentricity: .2, omega: 90, inclination: 80.8 };
  const t = transitChance(v);
  near(t.probability / t.circular, 1.25);
  near(transitChance({ ...v, omega: -90 }).probability / t.circular, 1 / 1.2);
  assert.ok(t.transit);
  assert.ok(!transitChance({ ...v, inclination: 20 }).transit);
  assert.throws(() => transitChance({ ...v, axis: .001 }));
});
