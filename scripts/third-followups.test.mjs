import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { galwayAudit } from "../web/tidal-motion-model.js";
import { globeState } from "../web/disk-events-model.js";

const source = name => JSON.parse(readFileSync(new URL("../web/data/" + name + ".json", import.meta.url)));

test("the century scan includes two distinct globe intersections, partial then total", () => {
  const data = source("giant-disks");
  assert.equal(data.minima.length, 10);
  assert.equal(data.tracks.length, 2);
  assert.equal(data.minima.filter(([, d, sum]) => d < sum).length, 2);
  const [feb, jun] = data.tracks;
  assert.ok(feb.tt.startsWith("7541-02-17") && jun.tt.startsWith("7541-06-18"));
  assert.match(globeState(feb, 0).label, /partially/);
  assert.match(globeState(jun, 0).label, /hidden/);
  for (const t of data.tracks) {
    assert.equal(t.offsets.length, 145);
    assert.ok(Math.abs(globeState(t, 0).separation - t.minimum) < 1e-6);
    for (const edge of [-360, 360]) assert.match(globeState(t, edge).label, /separate/);
    assert.ok(t.minimum + t.parallax < t.jupiter[0] + t.saturn[0]);
  }
  assert.ok(jun.minimum + jun.parallax < jun.jupiter[0] - jun.saturn[1]);
});

test("Galway timestamps reproduce three independent peak-window calculations", () => {
  const data = source("galway-highs");
  for (const [window, count, hit, median] of [["Three", 9770, 1103, 56.9], ["Short", 9783, 1104, 56.82],
    ["Long", 9735, 1101, 56.88]]) {
    const a = galwayAudit(data, { anchor: 1, window, tolerance: 15, holdout: "Next" });
    assert.equal(a.count, count);
    assert.equal(a.hit, hit);
    assert.ok(Math.abs(a.typical - median) < .005);
    assert.ok(Math.abs(a.worst.error - 210.53) < .005);
    assert.equal(a.years.length, 15);
    assert.equal(a.sweep.length, 56);
  }
});

test("each starting tide is scored on the same February holdout", () => {
  const data = source("galway-highs");
  const v = { anchor: 17, window: "Three", tolerance: 15, holdout: "February" };
  const a = galwayAudit(data, v);
  assert.equal(a.hit, a.sweep[v.anchor - 1].hit);
  assert.equal(a.count, a.sweep[v.anchor - 1].count);
  assert.equal(new Set(a.sweep.map(s => s.count)).size, 1);
  assert.ok(a.rows[0].measured * 60000 >= Date.UTC(2009, 1, 1));
  assert.ok(Math.abs(Math.max(...a.sweep.map(s => s.percent)) - 31.67267) < .00001);
  assert.ok(galwayAudit(data, { ...v, tolerance: 5 }).hit < a.hit);
});
