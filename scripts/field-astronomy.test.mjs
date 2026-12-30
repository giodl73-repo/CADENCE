import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { nearAphelia, solarYear, winterDays } from "../web/solar-time-model.js";
import { fullMoonRises, observingWindows, skyDay, verticalGap } from "../web/night-sky-model.js";
import { jdDate, marsEncounter, mercuryIntervals, regulusWindows, venusLoop } from "../web/planet-returns-model.js";

const astronomy = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
const data = name => JSON.parse(readFileSync(new URL("../web/data/" + name, import.meta.url)));
const stamp = time => new Date(time).toISOString().slice(0, 10);

test("DE441 preserves the two centers, their clock and the cutoff-sensitive ancient result", () => {
  const { annual, near } = data("earth-apsides.json");
  assert.equal(annual.length, 201);
  const row = annual.find(item => item.year === 2022);
  assert.equal(row.embPerihelion, "2022-01-03 20:16");
  assert.equal(row.earthPerihelion, "2022-01-04 06:55");
  assert.deepEqual([23, 24, 25].map(hours => nearAphelia(near, hours)[0].year), [-9417, -9414, -9406]);
  assert.equal(nearAphelia(near, 24).length, 115);
  for (const match of near) {
    assert.ok(Math.abs((match.aphelionJD - match.solsticeJD) * 24 - match.offsetHours) < 0.0001);
  }
});

test("solar clock stays near the full ephemeris, wraps and supports leap years", async () => {
  const bytes = readFileSync(new URL("../dist/cadence.wasm", import.meta.url));
  const { instance } = await WebAssembly.instantiate(bytes);
  const y = solarYear(astronomy, instance.exports.solar_clock, 2022);
  assert.equal(y.min.date, "2022-02-11");
  assert.equal(y.max.date, "2022-11-03");
  assert.ok(y.rms < 1 && y.maxError < 2);
  assert.equal(solarYear(astronomy, instance.exports.solar_clock, 2024).points.length, 366);
  const days = winterDays(astronomy, new astronomy.Observer(43.36, -8.41, 0),
    astronomy.Seasons(2014).dec_solstice.date.getTime(), 1);
  assert.equal(days[3].date, "2014-12-22");
  assert.ok(days[2].seconds < days[3].seconds);
  const polar = winterDays(astronomy, new astronomy.Observer(82, 0, 0), Date.UTC(2024, 11, 21), 0);
  assert.ok(polar.every(row => row.seconds === undefined));
});

test("Prague twilight, lunar rise pairing and the 49° observer use local geometry", () => {
  const site = new astronomy.Observer(50.08, 14.42, 0);
  const start = Date.parse("2024-06-02T22:00Z");
  const samples = skyDay(astronomy, site, start);
  assert.equal(samples.length, 288);
  assert.deepEqual(observingWindows(samples, 2, 5, -6), [
    { start: Date.parse("2024-06-03T01:40Z"), end: Date.parse("2024-06-03T02:10Z") },
  ]);
  assert.equal(observingWindows(samples, 3, 5, -6).length, 0);
  const rises = fullMoonRises(astronomy, site, 2024, 2);
  assert.equal(rises.length, 12);
  assert.equal(rises[10].lag.toFixed(1), "-39.4");
  assert.equal(rises[6].lag.toFixed(1), "42.0");
  const gap = verticalGap(skyDay(astronomy, new astronomy.Observer(49, 0, 0), Date.UTC(2019, 0, 20))[62]);
  assert.ok(gap.above && Math.abs(gap.azimuth) < 0.01 && gap.altitude > 3.2);
});

test("Regulus search distinguishes runs, elongation and astronomical year numbering", () => {
  const catalog = data("regulus-windows.json");
  assert.equal(regulusWindows(catalog, 10, 16, 2015, 0).length, 144);
  assert.equal(regulusWindows(catalog, 10, -1, 2015, 15).length, 105);
  assert.equal(regulusWindows(catalog, 1, 16, 2015, 0).length, 7);
  assert.equal(jdDate(catalog[10][0][2]).getUTCFullYear(), -1);
  assert.throws(() => regulusWindows(catalog, 10, 2020, 1999, 0));
  for (const [limit, rows] of Object.entries(catalog)) {
    for (const [start, end, best, jr, vr, vj] of rows) {
      assert.ok(start <= best && best <= end && Math.max(jr, vr, vj) <= Number(limit));
    }
  }
});

test("planet dates depend on the observable and signed rates wrap at 0°", () => {
  const mars = marsEncounter(astronomy, new Date("2018-01-01"));
  assert.deepEqual([mars.aligned, mars.brightest, mars.closest, mars.perihelion].map(p => stamp(p.time)),
    ["2018-07-27", "2018-07-28", "2018-07-31", "2018-09-16"]);
  const mercury = mercuryIntervals(astronomy, new Date("2020-01-01"));
  assert.ok(mercury[0].days > 126 && mercury[2].days < 106);
  const venus = venusLoop(astronomy, new Date("2025-01-01"));
  assert.ok(venus[0].speed > 0 && venus[60].speed < 0 && venus.at(-1).speed > 0);
  assert.ok(venus.every(item => Math.abs(item.speed) < 2));
});
