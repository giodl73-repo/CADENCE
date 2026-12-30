import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  numericTable, lightCurve, nistPhase, allan, simulatedPulse, readPulse, pulseSearch, timingBand,
} from "../web/signal-lab-model.js";

const settings = { baseline: 1, gap: .1, threshold: .08, repeats: 3 };
const grid = { dmLow: 0, dmStep: 1, periodLow: 480, periodStep: 1 };

test("TESS Sector 51 retains its large gap and the chosen single qualifying run", () => {
  const file = JSON.parse(readFileSync(new URL("../web/data/tcrb.json", import.meta.url)));
  assert.equal(file.input, 17707);
  const records = numericTable("btjd\trelative_mag\n" + file.samples.map(r => r.join("\t")).join("\n"), 2);
  assert.deepEqual(records, file.samples);
  assert.equal(records.length, 7644);
  const r = lightCurve(records, settings);
  assert.equal(r.gaps.length, 1);
  assert.ok(Math.abs(r.gaps[0].days - 8.1194516) < 1e-8);
  assert.equal(r.reference, 720);
  assert.equal(r.median, .009166);
  assert.equal(r.events.length, 1);
  assert.equal(r.events[0].n, 3);
  assert.equal(r.events[0].peak, 2717.2131206);
  assert.equal(lightCurve(records, { ...settings, repeats: 4 }).events.length, 0);
});

test("brightenings do not join across missing data or the baseline", () => {
  const s = [[0, 2], [.05, 2], [1, 1], [1.05, 1], [2, 1]];
  const r = lightCurve(s, settings);
  assert.equal(r.events.length, 0);
  assert.equal(r.curve.filter(x => x[1] == null).length, 2);
  assert.equal(lightCurve(s, { ...settings, gap: 1 }).events[0].start, 1);
  assert.throws(() => lightCurve(s, { ...settings, baseline: 3 }), /reference/);
  assert.throws(() => numericTable("0,1\n1,\n2,3", 2), /line 2/);
  assert.throws(() => numericTable("0,1\n0,2\n2,3", 2), /increase/);
  assert.throws(() => numericTable("0,1\n1,<12\n2,3", 2), /line 2/);
});

test("overlapping Allan deviations match NIST table 30 and reject gaps", () => {
  const v = { step: 1, factor: 8 }, data = nistPhase();
  const d = allan(data, v);
  assert.deepEqual(d.results.map(r => r.n), [8, 6, 4, 2]);
  assert.ok(Math.abs(d.results[0].deviation * 1e12 - 91.22945) < 1e-5);
  assert.ok(Math.abs(d.results[1].deviation * 1e12 - 85.95287) < 1e-5);
  const split = allan(data.filter(([t]) => t !== 4), v);
  assert.equal(split.breaks, 1);
  assert.equal(split.results[0].n, 5);
  assert.equal(split.results[1].n, 1);
  assert.equal(allan([[0, 4], [1, 6], [2, 8]], v).results[0].deviation, 0);
  assert.throws(() => allan(data, { ...v, step: 2 }), /consecutive/);
});

test("real channelized voltage simulation recovers both injected parameters after TSV export", () => {
  const { rows, freqs } = simulatedPulse();
  const raw = [["seconds", ...freqs], ...rows].map(r => r.join("\t")).join("\n");
  const r = pulseSearch(null, { ...grid, raw });
  assert.equal(r.best.period, 500);
  assert.equal(r.best.dm, 24);
  assert.ok(Math.abs(r.delay - 466.7409) < 1e-7);
  assert.equal(r.kept, 7803);
  assert.equal(r.grid.length, 41 ** 2);
  assert.ok(r.best.score > .6 && r.slices[0].scores[r.best.j] < .1);
  assert.equal(r.slices[r.best.k].profile.length, 32);
  assert.deepEqual(r.best, pulseSearch(null, grid).best);
});

test("incomplete metadata, gaps, undersampling and flat channels fail visibly", () => {
  assert.throws(() => readPulse("0 0 1\n.1 2 3\n.2 1 2"), /centers/);
  assert.throws(() => readPulse("seconds 600 600\n0 1 2"), /distinct/);
  assert.throws(() => readPulse("seconds 600 700\n0 1 2\n.1 3 4\n.3 1 2"), /uniformly/);
  assert.throws(() => pulseSearch(null, { ...grid, dmStep: 1000 }), /four/);
  const raw = "seconds 600 700\n" + Array.from({ length: 4000 }, (_, i) => i / 1000 + " 1 1").join("\n");
  assert.throws(() => pulseSearch(null, { ...grid, raw }), /No valid folds/);
  assert.throws(() => pulseSearch(null, { ...grid, raw, periodLow: 20 }), /32 samples/);
});

test("a longer span extends the low-frequency end independently of spacing", () => {
  const a = timingBand({ years: 15, spacing: 14 });
  const b = timingBand({ years: 30, spacing: 14 });
  assert.equal(a[0], 2 * b[0]);
  assert.equal(a[1], b[1]);
  assert.throws(() => timingBand({ years: 1, spacing: 200 }), /span/);
});
