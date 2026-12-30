import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { lineup, pleiades, retrograde, contacts } from "../web/planet-groups-model.js";

test("Lineups use the observer and one run for overlapping samples, including a failed cutoff", () => {
  const input = { from: 2040, years: 1, observer: "Earth", span: 25, step: 6 };
  const { closest, runs, curve } = lineup(A, input);
  assert.deepEqual(closest.members, ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]);
  assert.equal(closest.ms, Date.UTC(2040, 8, 8));
  assert.ok(Math.abs(closest.diameter - 9.284) < 0.001);
  assert.equal(curve.length, 12);
  assert.equal(runs.length, 1);
  assert.ok(runs[0].first < closest.ms && closest.ms < runs[0].last);
  const other = lineup(A, { ...input, span: 1, observer: "Mercury", step: "24" });
  assert.equal(other.runs.length, 0);
  assert.ok(!other.closest.members.includes("Mercury"));
  assert.throws(() => lineup(A, { ...input, years: 90 }));
});

test("Ancient November report fails both calendars. The century yields three sub-degree approaches", () => {
  const data = JSON.parse(readFileSync(new URL("../web/data/pleiades.json", import.meta.url)));
  const input = { first: 701, last: 800, limit: 1, calendar: "Julian", hour: 12 };
  let result = pleiades(data, input);
  assert.equal(result.rows.length, 3);
  assert.equal(result.best[1], "0797-03-18");
  assert.equal(result.day[2], "0756-11-26");
  assert.ok(Math.abs(result.separation - 127.593) < 0.001);
  result = pleiades(data, { ...input, first: 756, last: 756, calendar: "Gregorian", limit: 5 });
  assert.equal(result.rows.length, 0);
  assert.equal(result.best[1], "0756-05-26");
  assert.ok(Math.abs(result.separation - 132.545) < 0.001);
  assert.throws(() => pleiades(data, { ...input, first: 802 }));
});

test("Mars relative to Pollux has two reversals and three distinct longitude crossings", () => {
  const { zeros, turns } = retrograde(A);
  assert.equal(turns.length, 2);
  assert.deepEqual(zeros.map(x => new Date(x.time).toISOString().slice(0, 10)), ["2024-10-18", "2025-01-22", "2025-03-31"]);
  assert.deepEqual(zeros.map(x => x.angle.toFixed(1)), ["5.7", "2.4", "4.0"]);
});

test("Io contacts against January 2025 almanac, with independent grid and date boundary", () => {
  const input = { moon: "Io", date: "2025-01-26", days: 1 };
  const events = contacts(A, input);
  assert.deepEqual(events.map(e => e.type), ["Transit", "Shadow", "Occultation", "Eclipse"]);
  assert.ok(events[0].enter < Date.parse(input.date));
  for (const [i, hour, min] of [[0, 0, 5], [1, 1, 10], [3, 22, 27]]) {
    assert.ok(Math.abs(events[i].exit - Date.UTC(2025, 0, 26, hour, min)) < 2 * 60000);
  }
  const other = contacts(A, input, 2);
  assert.equal(events.length, other.length);
  for (const [i, e] of events.entries()) {
    for (const key of ["enter", "exit"]) assert.ok(Math.abs(other[i][key] - e[key]) < 1500);
  }
  assert.throws(() => contacts(A, { ...input, date: "2025-02-30" }));
});
