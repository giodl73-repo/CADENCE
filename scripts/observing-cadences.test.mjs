import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { localSolarEclipses, nominalMeteorPeak, showerConditions, solarLongitudeJ2000 } from "../web/observing-cadences-model.js";

const astronomy = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");

test("the same global eclipse is partial in Madrid and total in Bilbao", () => {
  const params = { year: 2026, span: 25 };
  const madrid = localSolarEclipses(astronomy, { ...params, latitude: 40.4168, longitude: -3.7038 }).events;
  const bilbao = localSolarEclipses(astronomy, { ...params, latitude: 43.263, longitude: -2.935 }).events;
  assert.match(new Date(madrid[0].time).toISOString(), /^2026-08-12T/);
  assert.match(new Date(bilbao[0].time).toISOString(), /^2026-08-12T/);
  assert.equal(madrid[0].kind, "partial");
  assert.equal(bilbao[0].kind, "total");
  assert.ok(bilbao[1].gapDays > 354 && bilbao[1].gapDays < 355);
});

test("the nominal Perseid crossing uses the fixed J2000 solar longitude", () => {
  const peak = nominalMeteorPeak(astronomy, 2026, "perseids");
  assert.match(new Date(peak).toISOString(), /^2026-08-13T02:/);
  assert.ok(Math.abs(solarLongitudeJ2000(astronomy, new Date(peak)) - 140) < 0.00001);
  const report = showerConditions(astronomy, peak, "perseids", 40.4168, -3.7038, 15);
  assert.ok(report.atPeak.qualifies && report.illumination < 0.01);
  assert.ok(report.windows.some(window => window.start < peak && window.end > peak));
  assert.ok(!showerConditions(astronomy, peak, "perseids", 40.4168, -3.7038, 90).windows.length);
});
