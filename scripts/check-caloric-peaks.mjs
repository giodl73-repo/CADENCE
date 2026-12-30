// Verify calculated values against the two original Tzedakis et al. CSVs.
// Usage after building: node scripts/check-caloric-peaks.mjs DIR [INSOLN.LA2004.BTL.ASC]
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const [directory, asc] = process.argv.slice(2);
if (!directory) throw Error("Provide the folder containing caloric_peaks.csv and solstice_peaks.csv.");
const { instance: { exports: wasm } } = await WebAssembly.instantiate(
  readFileSync(new URL("../dist/cadence.wasm", import.meta.url)));
const size = asc ? 2601 : 2002;
const rows = asc ? readFileSync(asc, "utf8").trim().split(/\r?\n/, size).map(line =>
  line.trim().replace(/[dD]/g, "E").split(/\s+/).map(Number)) :
  JSON.parse(readFileSync(new URL("../dist/data/climate-records.json", import.meta.url))).la2004;
assert.equal(rows.length, size);
assert.ok(rows.every(([age, e, tilt, p], i) => age === -i && e > 0 && e < .1 && tilt > .3 &&
  tilt < .5 && p >= 0 && p < 2 * Math.PI), "Expected the nominal La2004 past series");

const hashes = {
  caloric: "97d6695d04ab955361960725ef3ff120080b1f963f80816c1133ee56d0fa108f",
  solstice: "51118013b996746ca64377189d53bfe0cacdad07fc2a84ed2bea3a06db16d1f5",
};
function reference(kind) {
  const source = readFileSync(join(directory, kind + "_peaks.csv"));
  assert.equal(createHash("sha256").update(source).digest("hex"), hashes[kind],
    "Use the unmodified CSV from mcrucifix/logistic_insol commit 9a82cb9");
  return source.toString("utf8").trim().split(/\r?\n/).slice(1).map(row => {
    const parts = row.replaceAll('"', "").split(",");
    return { age: Number(parts[1]), value: Number(parts[5]) };
  }).filter(row => row.age < size - 4).reverse();
}

function peaks(values, radius) {
  const positions = [];
  for (let i = radius; i < size - radius; i++) {
    if (values.slice(i - radius, i + radius + 1).every((v, j) => j === radius || v < values[i])) {
      positions.push(i);
    }
  }
  return positions;
}

for (const kind of ["solstice", "caloric"]) {
  const paper = reference(kind);
  const dates = paper.map(row => row.age);
  const estimates = rows.map(([, e, tilt, p]) => kind === "solstice"
    ? wasm.daily_insolation(65 * Math.PI / 180, Math.PI / 2, e, tilt, p) * 1368 / 1361
    : wasm.caloric_table_65(e, tilt, p));
  const modeled = peaks(estimates, 4);
  const error = Math.max(...paper.map(({ age, value }) => Math.abs(value - estimates[age])));
  assert.deepEqual(modeled, dates);
  assert.ok(error < (kind === "solstice" ? 2e-7 : 1e-9));
  console.log(kind, dates.length, "matching peak indices. Maximum absolute difference", error);
  if (kind === "caloric") {
    const continuous = rows.map(([, ...elements]) => wasm.caloric_summer_65(...elements));
    const selected = peaks(continuous, 4);
    const agree = dates.filter(age => selected.includes(age));
    console.log("Continuous half-year", selected.length, "peaks,", agree.length, "same indices.",
      "Counts from 1 through 6 kyr neighborhoods in the table calculation",
      [1, 2, 3, 4, 5, 6].map(radius => peaks(estimates, radius).length));
  }
}
