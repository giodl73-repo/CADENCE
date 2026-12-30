import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { calendarMonths, parentNodes, reversalHistory, sunspotIntervals } from "../web/history-model.js";

test("complete gaps exclude the present interval and the truncation boundary", () => {
  const h = reversalHistory(10000);
  assert.equal(h.ages.length, 46);
  assert.equal(h.gaps.length, 45);
  assert.deepEqual([h.smallest, h.median, h.largest], [10, 153, 700]);
  assert.equal(h.bands[0].older, 780);
  assert.equal(h.bands.at(-1).older, 10000);
  assert.ok(h.bands.every(b => b.older > b.younger));
  assert.equal(reversalHistory(3000).median, 190);
  assert.throws(() => reversalHistory(0));
});

test("both nodes use the same argument of perihelion with opposite true anomalies", () => {
  const mock = {
    stream_node_radius: (a, e, w, i) => a * (1 - e * e) / (1 + e * Math.cos(i * Math.PI - w)),
  };
  const nodes = parentNodes(mock, "phaethon", 0);
  assert.deepEqual(nodes.map(n => n.radius.toFixed(4)), ["0.1556", "0.8953"]);
  assert.ok(Math.abs(parentNodes(mock, "phaethon", 180)[0].radius - nodes[1].radius) < 1e-12);
  assert.equal(parentNodes(mock, "swift", 0)[1].radius.toFixed(4), "1.0138");
  assert.equal(parentNodes(mock, "halley", 0)[0].radius.toFixed(4), "1.7854");
});

test("the 400-year mean is a property of the civil rule", () => {
  assert.equal(calendarMonths(2000).lengths[1], 29);
  assert.equal(calendarMonths(2100).lengths[1], 28);
  const years = Array.from({ length: 400 }, (_, i) => calendarMonths(i + 1600));
  assert.equal(years.reduce((sum, y) => sum + y.days, 0), 146097);
  assert.equal(years.filter(r => r.leap).length, 97);
  assert.ok(years.every(y => y.differences.filter(n => n > 0).length === 11));
});

test("SILSO extrema provide complete minimum-to-minimum intervals", () => {
  const text = readFileSync(new URL("../web/data/cadence-history.tsv", import.meta.url), "utf8");
  const { count, low, high, mean } = sunspotIntervals(text.split(/\r?\n/).map(line => line.split("\t")));
  assert.equal(count, 24);
  assert.equal(low, 9);
  assert.equal(high.toFixed(2), "13.58");
  assert.equal(mean.toFixed(2), "11.03");
});
