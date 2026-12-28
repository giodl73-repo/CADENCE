import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { observedResiduals, systems } from "../web/exoplanet-transits-model.js";
import { beatPeriod, periodPower, prepareTimings, scanPeriods } from "../web/transit-period-model.js";
import { chronologicalCheck, shuffleBaseline } from "../web/transit-period-validation.js";

const wasm = readFileSync(new URL("../dist/cadence.wasm", import.meta.url));
const { instance } = await WebAssembly.instantiate(wasm);
const fit = instance.exports.timing_period_power;
const rows = observedResiduals(JSON.parse(readFileSync(new URL("../web/data/trappist-timings.json", import.meta.url), "utf8")).rows);

test("an irregularly sampled sinusoid recovers its injected period with a floating mean", () => {
  const period = 47;
  const times = [0, 2, 8, 9, 25, 49, 87, 91, 130, 153, 189, 220, 291, 310, 385, 399];
  const series = prepareTimings(times.map((time, index) => ({
    time: 2457000 + time, minutes: 12 + 7 * Math.cos(2 * Math.PI * time / period + 1.4), sigma: 1 + index % 3,
  })), true);
  assert.ok(Math.abs(periodPower(series, period, fit).power - 1) < 1e-12);
  const scan = scanPeriods([series], 20, 90, fit);
  const best = scan.reduce((peak, value) => value.shared > peak.shared ? value : peak);
  assert.ok(Math.abs(best.period - period) < 0.04);
});

test("weighted fit power agrees with independent Astropy Lomb–Scargle calculations", () => {
  // Astropy's chi2 method, fit_mean=True, standard normalization, errors in minutes.
  for (const [id, expected] of [["e", [0.9101270645514631, 0.24013196441416018]],
    ["f", [0.6303097881398532, 0.4936818858490864]]]) {
    const series = prepareTimings(rows.filter(record => record.planet === id), true);
    for (const [index, period] of [480, 120].entries()) {
      assert.ok(Math.abs(periodPower(series, period, fit).power - expected[index]) < 1e-10, id + " " + period);
    }
  }
});

test("a shared fit is bounded by the weaker planet and the e–f beat is source-derived", () => {
  const series = ["e", "f"].map(id => prepareTimings(rows.filter(record => record.planet === id), true));
  const [sample] = scanPeriods(series, 480, 500, fit, 2);
  assert.equal(sample.shared, Math.min(...sample.powers.map(entry => entry.power)));
  for (const entry of sample.powers) assert.ok(entry.window >= 0 && entry.window <= 1);
  const [e, f] = systems.trappist.planets.slice(3, 5);
  assert.ok(Math.abs(beatPeriod(e[1], f[1], [3, 2]) - 490.4746783) < 1e-7);
});

test("the chronological check forecasts later timings from the earlier fit", () => {
  const makeSeries = phase => Array.from({ length: 24 }, (_, index) => {
    const time = index * 4 + index % 3;
    return { time, minutes: 2 + 3 * Math.cos(2 * Math.PI * time / 17 + phase), sigma: 1 / 1440 };
  });
  const observations = [makeSeries(0.1), makeSeries(1.5)];
  const { period, residuals } = chronologicalCheck(observations, 55, { short: 12, long: 24, weighted: true }, fit);
  assert.ok(Math.abs(period - 17) < 0.02);
  assert.ok(residuals.every(result => result.sinusoid < 0.05 && result.flat > 1));
  assert.throws(() => chronologicalCheck(observations, 5, { short: 12, long: 24, weighted: true }, fit));
});

test("the fixed-seed shuffle preserves real-data score and repeats its null distribution", () => {
  const observations = ["e", "f"].map(id => rows.filter(record => record.planet === id));
  const settings = { short: 20, long: 900, weighted: true };
  const results = shuffleBaseline(observations, settings, fit, 8);
  assert.equal(results.peaks.length, 8);
  assert.ok(Math.abs(results.measured - 0.8030737489822355) < 1e-10);
  assert.ok(results.peaks.every(value => value >= 0 && value <= 1));
  assert.deepEqual(shuffleBaseline(observations, settings, fit, 8), results);
});
