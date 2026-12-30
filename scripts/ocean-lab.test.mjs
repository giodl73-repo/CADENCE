import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { currentSpectrum, spectralBand } from "../web/current-spectrum.js";
import { monthAt, persistence, pressureFit, pressureSeries, seasonAt } from "../web/enso-model.js";
import { moonPassages, quantiles, tideTurns } from "../web/harbor-tides-model.js";

const require = createRequire(import.meta.url);
const data = require("../web/data/enso-seasons.json");
const m6 = require("../web/data/m6-velocity.json");
const gauges = require("../web/data/harbor-tides-2025.json");
const a = require("../web/vendor/astronomy-engine-2.1.19.js");
const near = (x, y, eps = 1e-10) => assert.ok(Math.abs(x - y) < eps, x + " vs " + y);

test("published CPC flags follow continuous threshold runs across years", () => {
  for (const key of ["ONI", "RONI"]) {
    const { values, phases } = data[key];
    assert.equal(values.length, 912);
    const signs = values.map(v => v >= .5 ? 1 : v <= -.5 ? -1 : 0);
    for (let i = 0; i < values.length; i++) {
      let lo = i, hi = i;
      while (signs[lo - 1] === signs[i]) lo--;
      while (signs[hi + 1] === signs[i]) hi++;
      assert.equal(phases[i], hi - lo >= 4 ? signs[i] : 0);
    }
  }
  assert.equal(seasonAt(data, "ONI", 1950, "DJF").start, "1949-12");
  assert.equal(seasonAt(data, "RONI", 2025, "NDJ").end, "2026-01");
  assert.equal(seasonAt(data, "ONI", 1998, "DJF").phase, 1);
  assert.equal(seasonAt(data, "ONI", 1998, "JJA").phase, -1);
  assert.equal(seasonAt(data, "RONI", 1998, "AMJ").phase, 0);
});

test("carry-forward baseline never reuses months of the target season", () => {
  const p = persistence(data, "ONI", "DJF", 0);
  assert.equal(p.source, "SON");
  assert.equal(p.count, 45);
  near(p.r, .9566, .0001);
  const q = persistence(data, "ONI", "DJF", 6);
  assert.equal(q.source, "MAM");
  assert.ok(q.error > q.zero && q.r > 0);
});

test("pressure regression recovers an injected lag and accepts negative station slopes", () => {
  const result = pressureFit(data, "", "ONI", 3);
  near(result.coefficient, 1.5, .001);
  assert.ok(result.error < pressureFit(data, "", "ONI", 0).error);
  const custom = Array.from({ length: 96 }, (_, i) => {
    const j = i + 600;
    return monthAt(data, j) + "," + (100 + .1 * i - 3 * data.RONI.values[j - 2]);
  });
  const fit = pressureFit(data, custom.join("\n"), "RONI", 2);
  near(fit.coefficient, -3);
  near(fit.rows.at(-1).adjusted, 109.5);
  near(fit.error, 0);
  custom.splice(5, 1);
  assert.throws(() => pressureSeries(data, custom.join("\n")));
  assert.throws(() => pressureSeries(data, "2002-01,4"));
  assert.throws(() => pressureFit(data, "", "RONI", 14));
});

test("M6 matches scipy.signal.welch periodic Hann and two-hour samples", () => {
  assert.equal(m6.values.length, 10068);
  const spectrum = currentSpectrum(m6, 1024);
  const band = spectralBand(spectrum, 1.8, 2.1);
  assert.equal(spectrum.count, 18);
  assert.equal(spectrum.nyquist, 6);
  near(band.peak.f, 1.93359375);
  near(band.peak.ke, 0.022697698994436015);
  near(band.energy, 0.001151676648793888);
  near(band.total, 0.010060621099743533);
  assert.throws(() => spectralBand(spectrum, 2.1, 2.101));
  assert.throws(() => spectralBand(spectrum, 0, 7));
});

test("a circular 1 m/s current retains half a joule per kilogram", () => {
  const values = Array.from({ length: 256 }, (_, i) =>
    [100 * Math.sin(i * Math.PI / 4), 100 * Math.cos(i * Math.PI / 4)]);
  const spectrum = currentSpectrum({ hours: 1, values }, 128);
  const band = spectralBand(spectrum, 0, 12);
  near(band.total, .5);
  near(band.peak.f, 3);
});

test("hourly high waters handle the meridian wrap, low-water inequality and missing values", () => {
  const start = Date.parse(gauges.startUtc);
  const p = moonPassages(a, "8443970", start, Date.UTC(2026, 0));
  const heights = gauges.stations["8443970"].observed.heightsMm;
  const highs = tideTurns(heights, start, p, 1);
  const lows = tideTurns(heights, start, p, -1);
  assert.equal(highs.length, 705);
  near(quantiles(highs.map(r => r.lag))[1], 11.2, .01);
  near(quantiles(highs.map(r => r.offset))[1], -1.2, .01);
  assert.equal(lows[1].change, -.506);
  const missing = heights.slice();
  missing[4] = null;
  assert.equal(tideTurns(missing, start, p, 1).length, 704);
});
