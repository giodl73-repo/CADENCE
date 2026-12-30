// Supply the original file from astrogeo.eu after building the site.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { historyFields, readHistory } from "../web/lunar-history-model.js";

if (!process.argv[2]) throw Error("Pass the path to AstroGeo22.txt.");
const { instance: { exports: wasm } } = await WebAssembly.instantiate(
  readFileSync(new URL("../dist/cadence.wasm", import.meta.url)));
const source = readFileSync(process.argv[2], "utf8");
const rows = await readHistory(source, wasm);
assert.deepEqual(await readHistory(source.replace(/\r?\n/g, "\r\n"), wasm), rows);
await assert.rejects(readHistory(source.slice(0, -5), wasm), /differs/);
for (const [i, sample] of rows.entries()) {
  assert.equal(sample.ma, i);
  for (const key of Object.keys(historyFields)) {
    const [v, low, high] = sample[key];
    assert.ok(Number.isFinite(v) && low > 0 && low <= v && v <= high, key + " at " + i);
  }
  const p = 27.32166 * Math.pow(sample.axis[0] / 384400, 1.5);
  assert.ok(Math.abs(p * 365.25 / (365.25 - p) - sample.phase[0]) < 1e-10);
  assert.ok(Math.abs(sample.period[0] * sample.rate[0] - 1296000) < 1e-8);
  assert.ok(Math.abs(sample.localPhase * sample.spin[0] - sample.phase[0] * 24) < 1e-8);
}
for (const i of [0, 635, 640, 2460, 4000, 4429]) {
  const r = rows[i];
  console.log(i, "Ma", r.spin[0].toFixed(2), "h, synodic", r.phase.map(x => x.toFixed(2)).join("/"),
    "modern days,", r.localPhase.toFixed(2), "local days, precession", r.period[0].toFixed(1), "yr");
}
console.log("Verified", rows.length, "samples in both line endings.");
