import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lunarDisk, months, monthSettings } from "../web/ancient-month-model.js";
import { historyRow, readHistory } from "../web/lunar-history-model.js";

const { instance: { exports: wasm } } = await WebAssembly.instantiate(
  readFileSync(new URL("../dist/cadence.wasm", import.meta.url)));
const original = monthSettings(new URLSearchParams());
const close = (x, y, tolerance = 1e-8) => assert.ok(Math.abs(x - y) <= tolerance, x + " differs from " + y);

test("million-year sample conversion orders inverse and reversed bounds and rejects an unknown file", async () => {
  const sample = historyRow([1.234, 50, 52, 48, 17, 16, 18, 20, 21, 19, 100, 80, 120], wasm);
  assert.equal(sample.ma, 1234);
  assert.deepEqual(sample.period, [12960, 10800, 16200]);
  assert.deepEqual(sample.tilt, [20, 19, 21]);
  assert.ok(sample.phase[1] < sample.phase[0] && sample.phase[0] < sample.phase[2]);
  close(sample.localOrbit * 17, sample.sidereal[0] * 24);
  await assert.rejects(readHistory("not a model table", wasm), /differs/);
});

test("tidal counts, ancient day length and present months use explicit units", () => {
  const [j, e, modern] = months(wasm, original);
  assert.deepEqual(original, { lunations: 13.1, localDays: 30.5, axis: 321800, hours: 16.9 });
  close(e.local * 13.1, 399.55);
  close(e.phase * 13.1, 365.25);
  close(e.hours, 21.9, .05);
  close(e.stars * 14.1, 365.25);
  close((e.stars / modern.stars) ** (2 / 3), .965, .0005);
  close(j.phase, 22.2, .05);
  close(j.local, 31.5, .05);
  close(j.stars, 20.93, .005);
  for (const c of [j, e, modern]) {
    close(c.local * c.hours, c.phase * 24);
    close(365.25 / c.stars - 365.25 / c.phase, 1, .00002);
  }
});

test("slider limits, separate inputs and safe defaults for invalid shared settings", () => {
  assert.deepEqual(monthSettings(new URLSearchParams("lunations=13.105&axis=NaN&localDays=29&hours=17.11")), original);
  const ends = monthSettings(new URLSearchParams("axis=315300&hours=16.7&localDays=30&lunations=13.2"));
  const [lowJ, lowE] = months(wasm, ends);
  const [highJ, highE] = months(wasm, { axis: 328300, hours: 17.1, localDays: 31, lunations: 13 });
  assert.deepEqual([lowJ, highJ, lowE, highE].map(row => row.phase.toFixed(1)), ["21.5", "22.9", "27.7", "28.1"]);
  const [j, e] = months(wasm, original);
  const [changedJ, changedE] = months(wasm, { ...original, hours: 17.1, localDays: 30 });
  assert.equal(j.phase, changedJ.phase);
  assert.equal(e.phase, changedE.phase);
  assert.notEqual(e.hours, changedE.hours);
  assert.notEqual(j.local, changedJ.local);
});

test("orthographic Moon has the expected illumination and orientation at each quarter", () => {
  for (const { phase } of months(wasm, original)) {
    const [zero, first, full, last, next] = [0, .25, .5, .75, 1].map(t => lunarDisk(t * phase, phase));
    assert.equal(zero.d, "");
    close(first.lit, .5);
    close(full.lit, 1);
    close(last.lit, .5);
    assert.match(first.d, /A42 42 0 0 1 /);
    assert.match(last.d, /A42 42 0 0 0 /);
    assert.equal(next.d, zero.d);
    assert.equal(next.turns, 1);
    const waxing = lunarDisk(5, phase), waning = lunarDisk(phase - 5, phase);
    close(waxing.lit, waning.lit);
    assert.notEqual(waxing.d, waning.d);
  }
});
