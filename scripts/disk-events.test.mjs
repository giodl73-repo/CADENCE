import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const A = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
import { globalTotal, transitOverlap, behindSun, redStar, comet, centralTransit,
  clearance, chord, blocked, intersection, aldebaran } from "../web/disk-events-model.js";
import { readFileSync } from "node:fs";
const data = JSON.parse(readFileSync(new URL("../web/data/halley-passes.json", import.meta.url)));

test("Q242 · total, annular and hybrid geometries and paired spans", () => {
  const t = Date.parse("2024-04-08T18:17Z");
  const [first, last] = globalTotal(A, t);
  assert.ok(Math.abs(first - Date.parse("2024-04-08T16:38Z")) < 120000);
  assert.ok(Math.abs(last - Date.parse("2024-04-08T19:55Z")) < 120000);
  assert.equal(globalTotal(A, Date.parse("2023-10-14T18:00Z")), null);
  assert.ok(globalTotal(A, Date.parse("2023-04-20T04:17Z")));
  assert.deepEqual(intersection([1, 10], [7, 12]), [7, 10]);
  assert.equal(intersection([1, 10], [10, 12]), null);
  const { pairs, shared } = transitOverlap(A, { crossFrom: 1753, crossTo: 1753, crossLat: 0, crossLon: 0 });
  assert.equal(shared, 0);
  assert.equal(pairs.length, 1);
  const p = pairs[0];
  assert.ok(Math.abs(p.gap / 86400000 - 2.719) < .001);
  assert.ok(p.span[0] < p.geocenter[0] && p.span[1] > p.geocenter[1]);
  assert.ok(Math.abs(p.geocenter[0] - Date.parse("1753-05-06T02:16Z")) < 120000);
});

test("Q290 · disk containment and partial overlap match independent Horizons examples", () => {
  for (const [body, year, kind, separation] of [["Mercury", 2026, "Full", .1480], ["Jupiter", 1985, "Partial only", .2726]]) {
    const r = behindSun(A, { hideFrom: year, hideTo: year, hidePlanet: body });
    const match = r.events.find(e => e.kind === kind);
    assert.ok(match && Math.abs(match.separation - separation) < .001);
    assert.ok(match.behind && match.outer < 0);
    assert.equal(!!match.innerWindow, kind === "Full");
    for (const t of match.outerWindow) assert.ok(Math.abs(clearance(A, body, t).outer) < .00001);
  }
  assert.equal(clearance(A, "Mercury", Date.parse("2019-11-11T15:20Z")).behind, false);
});

test("Q248 · catalog epoch and Greenwich closest limb test", () => {
  const p = aldebaran(1991.25);
  assert.ok(Math.abs(p.ra * 15 - 68.98000195) < 1e-7);
  assert.ok(Math.abs(p.dec - 16.50976164) < 1e-7);
  assert.ok(aldebaran(2026).dec < p.dec);
  const r = redStar(A, { starFrom: 2012, starTo: 2012, starPlanet: "Venus", starLat: 51.48, starLon: 0 });
  assert.equal(r.events.length, 0);
  assert.equal(new Date(r.results[0].peak).toISOString().slice(0, 10), "2012-07-09");
  assert.ok(Math.abs(r.results[0].margin - 3260.83) < .1);
  assert.notEqual(r.results[0].geocentric, r.results[0].margin);
});

test("Q228 · track count, sky, duration and nucleus versus coma", () => {
  const v = { nucleus: 6, coma: 60000, mag: 10, cometAlt: 10, sunBelow: 12, seconds: 0 };
  assert.deepEqual([data.samples, data.stars, data.rows.length], [2881, 1756, 47]);
  assert.equal(new Set(data.rows.map(r => r[0])).size, data.rows.length);
  assert.equal(chord(5, 3, 2), 4);
  assert.equal(chord(5, 5, 2), 0);
  const x = comet(data, v);
  assert.deepEqual(x.groups.map(g => g.coma), [1, 1, 6]);
  assert.equal(x.solid, 0);
  assert.equal(x.rows.length, 20);
  assert.equal(comet(data, { ...v, seconds: 2000 }).coma, 2);
  assert.equal(comet(data, { ...v, sunBelow: -90, cometAlt: -90 }).rows[0].hip, 81711);
  assert.equal(comet(data, { ...v, mag: 6 }).coma, 1);
  assert.throws(() => comet(data, { ...v, coma: 150001 }));
});

test("Q231/258 · numerical disk integral converges and scales with baseline and area", () => {
  assert.equal(blocked(0, .5), .25);
  assert.equal(blocked(1.5, .5), 0);
  const a = centralTransit(A, "Venus", 1, 10000), b = centralTransit(A, "Venus", 2, 5000, 8192);
  assert.ok(Math.abs(a.lost - 26.447) < .001 && Math.abs(a.lost - b.lost) < .0001);
  assert.ok(Math.abs(a.joules * 2 - b.joules) < .5);
  assert.equal(a.timeShift, 2 * b.timeShift);
  assert.ok(centralTransit(A, "Mercury", 1, 10000).arcsec < a.arcsec);
});
