import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contactMatches, midpointMatches, observedResiduals, systems, transitSeries } from "../web/exoplanet-transits-model.js";

test("a TRAPPIST-1 three-planet midpoint match can have no contact overlap", () => {
  const system = systems.trappist;
  const end = system.start + 180;
  const series = [0, 1, 5].map(index => transitSeries(system.planets[index], system.start, end));
  const matches = midpointMatches(series, system.start, end, 3 / 24);
  assert.equal(matches.length, 1);
  const [{ start, end: last }] = matches;
  assert.ok((last - start) * 1440 > 175 && (last - start) * 1440 < 176);
  assert.deepEqual(contactMatches(series, system.start, end), []);
});

test("HD 110067 b and d have positive modeled overlaps in the example span", () => {
  const system = systems.hd;
  const end = system.start + 730;
  const series = [0, 2].map(index => transitSeries(system.planets[index], system.start, end));
  const matches = contactMatches(series, system.start, end);
  assert.equal(matches.length, 5);
  for (const { start, end, members } of matches) {
    assert.ok(end > start && members.every(event => event.start <= start && event.end >= end));
  }
});

test("matches at the same instant are unique and contacts that only touch do not overlap", () => {
  const series = [[{ planet: "b", time: 5, start: 4, end: 5 }], [{ planet: "c", time: 5, start: 5, end: 6 }]];
  assert.equal(midpointMatches(series, 0, 10, 0).length, 1);
  assert.equal(contactMatches(series, 0, 10).length, 0);
});

test("Spitzer transit epochs reproduce the timing residuals on the mean ephemeris", () => {
  const { rows } = JSON.parse(readFileSync(new URL("../web/data/trappist-timings.json", import.meta.url), "utf8"));
  const observations = observedResiduals(rows);
  assert.equal(observations.length, 159);
  const planetF = observations.find(event => event.planet === "f" && event.cycle === 0);
  assert.equal(planetF.predicted, 2457671.3737299);
  assert.ok(Math.abs(planetF.minutes - 27.273744) < 0.00001);
  assert.ok(observations.every(event => Math.abs(event.minutes) < 45 && event.sigma > 0));
  const from = 2457440;
  const to = from + 1500;
  const series = ["b", "c", "g"].map(planet => observations.filter(event => event.planet === planet));
  assert.equal(midpointMatches(series.slice(0, 2), from, to, 3 / 24).length, 5);
  assert.equal(midpointMatches(series, from, to, 3 / 24).length, 0);
});
