import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { yearCounts, count, rank, eclipseCalendar, iCalendar } from "../web/eclipse-records-model.js";

const read = file => readFileSync(new URL("../web/data/" + file, import.meta.url), "utf8");
const data = JSON.parse(read("eclipse-records.json"));
const years = yearCounts(read("eclipses-five-millennia.tsv"));

test("Global counts from both date archives agree, including year zero and interval boundaries", () => {
  const total = count(years, -1999, 3000);
  assert.equal(total.solar, 11898);
  assert.equal(total.lunar, 12064);
  assert.equal(count(years, 0, 0).rows.length, 1);
  for (const key of ["solar", "lunar"]) assert.equal(count(years, 2001, 2100)[key], data[key].length);
  assert.throws(() => count(years, 2000, 1999));
});

test("Contact intervals have different populations and absent phases are not zero-length eclipses", () => {
  for (const [interval, n, duration] of [["penumbra", 228, 373.8], ["umbra", 142, 234.5], ["total", 85, 103]]) {
    const r = rank(data, interval, "2018-07-27");
    assert.equal(r.records.length, n);
    assert.equal(r.chosen.rank, 1);
    assert.equal(r.chosen.duration, duration);
  }
  assert.equal(rank(data, "total", "2023-10-28").chosen, undefined);
  const r = rank(data, "total", "2018-07-27");
  assert.equal(r.median, 71.7);
  assert.equal(r.records[1].duration, 101.9);
});

test("Different event labels survive calendar export, folds and a site change", () => {
  const opts = { first: 2024, last: 2024, latitude: 32.78, longitude: -96.8, mode: "Site" };
  const { rows } = eclipseCalendar(A, data, opts);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, "Total");
  assert.equal(rows[0].saros, 139);
  const text = iCalendar(rows, opts, Date.UTC(2026, 0, 1));
  assert.ok(text.endsWith("END:VCALENDAR\r\n") && text.split("\r\n").every(line => line.length <= 75));
  assert.match(text, /DTSTART:20240408T184300Z/);
  assert.match(text, /SUMMARY:Site/);
  assert.doesNotMatch(text, /VALARM/);
  const global = { ...opts, mode: "World" };
  const worldwide = eclipseCalendar(A, data, global).rows;
  assert.equal(worldwide.length, 2);
  assert.match(iCalendar(worldwide, global, 0), /SUMMARY:Global/);
  const none = eclipseCalendar(A, data, { ...opts, latitude: -33.86, longitude: 151.21 });
  assert.ok(none.rows.every(e => e.altitude > 0));
  assert.equal(eclipseCalendar(A, data, { ...global, first: 2013, last: 2013 }).rows[1].kind, "Hybrid");
});

test("Subtracting catalog delta T leaves seconds of disagreement for October 2023", () => {
  const nasa = data.lunar.find(e => e.td.startsWith("2023-10-28"));
  const peak = A.SearchLunarEclipse(new Date("2023-10-01T00:00Z")).peak.date;
  assert.equal(nasa.deltaT, 74);
  assert.equal(Math.round((Date.parse(nasa.ut + "Z") - peak) / 1000), 7);
  const full = A.SearchMoonPhase(180, new Date("2023-10-20T00:00Z"), 20).date;
  assert.ok(full - peak > 600000);
});
