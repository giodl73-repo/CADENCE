import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { dayMs, longitudeChange, selectComparison, siteCircumstances } from "../web/saros-map-model.js";

const astronomy = createRequire(import.meta.url)("../web/vendor/astronomy-engine-2.1.19.js");
const { families, paths } = JSON.parse(readFileSync(new URL("../web/data/saros-map.json", import.meta.url), "utf8"));

test("Saros comparisons preserve member numbers even across a missing row", () => {
  const rows = [{ id: "a", member: -1 }, { id: "b", member: 0 }, { id: "d", member: 2 }];
  assert.deepEqual(selectComparison(rows, "a", 1).map(row => row.id), ["a", "b"]);
  assert.deepEqual(selectComparison(rows, "a", 3).map(row => row.id), ["a", "d"]);
  assert.deepEqual(selectComparison(rows, "b", 1).map(row => row.id), ["b"]);
});

test("the 2024 Saros example shifts west after one return and back after three", () => {
  const rows = families[139].rows;
  const [initial, next] = selectComparison(rows, "09561", 1);
  const [, third] = selectComparison(rows, "09561", 3);
  assert.equal(next.tdDate, "2042-04-20");
  assert.equal(third.tdDate, "2078-05-11");
  assert.ok(Math.abs(longitudeChange(initial.lon, next.lon) + 118.6) < 1e-9);
  assert.ok(Math.abs(longitudeChange(initial.lon, third.lon) - 10.4) < 1e-9);
  assert.ok(Math.abs((Date.parse(next.utc) - Date.parse(initial.utc)) / dayMs - 6585.33) < 0.01);
  assert.ok(paths[initial.tdDate].line.length > 90);
});

test("the same Dallas site receives totality, then no eclipse, then a partial eclipse", () => {
  const rows = families[139].rows;
  const [initial, next] = selectComparison(rows, "09561", 1);
  const [, third] = selectComparison(rows, "09561", 3);
  assert.equal(siteCircumstances(astronomy, initial, 32.7767, -96.797).kind, "total");
  assert.equal(siteCircumstances(astronomy, next, 32.7767, -96.797), null);
  assert.equal(siteCircumstances(astronomy, third, 32.7767, -96.797).kind, "partial");
});
