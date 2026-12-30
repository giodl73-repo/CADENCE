import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ageWarnings, presetSelection } from "../web/deep-time-data.js";
import { sunlight, allSunlight, onsetLink, interpolateOrbit } from "../web/sunlight.js";
import { seaLows, severityStudy, severityCsv, spearman } from "../web/glacial-severity.js";

const file = name => readFileSync(new URL("../dist/" + name, import.meta.url));
const { instance: { exports: wasm } } = await WebAssembly.instantiate(file("cadence.wasm"));
const orbit = JSON.parse(file("data/climate-records.json")).la2004;
const archived = JSON.parse(file("data/orbital-ages.json"));
const { PI, sin, cos, asin, atan2, sqrt } = Math;

// Use elapsed time (mean anomaly) rather than the Rust longitude steps.
// Convert equinoxes to times, solve Kepler's equation independently, find
// each threshold crossing and take equal time steps between boundaries.
function elapsedTime(e, tilt, p, brightest = false) {
  const lat = 65 * PI / 180;
  const year = 365.2422, tau = 2 * PI, factor = sqrt(1 - e * e);
  function meanAnomaly(solar) {
    const v = solar + PI - p;
    const E = atan2(factor * sin(v), e + cos(v));
    return E - e * sin(E);
  }
  function flux(M) {
    let E = M;
    for (let i = 0; i < 6; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E));
    const solar = atan2(factor * sin(E), cos(E) - e) + p + PI;
    const dec = asin(sin(solar) * sin(tilt));
    const angle = Math.acos(-Math.tan(lat) * Math.tan(dec));
    return 1361 / ((1 - e * cos(E)) ** 2 * PI) *
      (sin(lat) * sin(dec) * angle + cos(lat) * cos(dec) * sin(angle));
  }
  // Independent of the equal-endpoint solve and longitude quadrature.
  // Sort evenly spaced time samples, then keep exactly half the year.
  if (brightest) {
    const n = 32768;
    const curve = Float64Array.from({ length: n }, (_, i) => flux(tau * (i + .5) / n));
    return curve.sort().subarray(n / 2).reduce((a, b) => a + b, 0) / n * year * 86400 / 1e9;
  }
  function crossing(a, b) {
    const bright = flux(a) > 275;
    assert.notEqual(flux(b) > 275, bright);
    for (let j = 0; j < 50; j++) {
      const middle = (a + b) / 2;
      if ((flux(middle) > 275) === bright) a = middle;
      else b = middle;
    }
    return (a + b) / 2;
  }
  function energy(a, b) {
    const n = 4096;
    let total = 0;
    for (let i = 0; i < n; i++) total += flux(a + (i + .5) * (b - a) / n);
    return total / n * (b - a) / tau * year * .0864;
  }
  const normalized = (x, ref) => x < ref ? x + tau : x;
  const spring = meanAnomaly(0);
  const june = normalized(meanAnomaly(PI / 2), spring);
  const autumn = normalized(meanAnomaly(PI), spring);
  const begin = crossing(spring, june), end = crossing(june, autumn);
  const days = year * (end - begin) / tau;
  const full = energy(begin, end);
  return [flux(june), energy(spring, autumn), full - days * 275 * .0864, full, days];
}

test("solar flux, three energy definitions and duration agree with a mean-anomaly integration", () => {
  const tolerances = [1e-8, .015, .015, .0001, 1e-7];
  for (const index of [0, 1, 11, 18, 22, 133, 247, 337, 430, 629, 775, 1126, 1681, 1911, 2001]) {
    const elements = orbit[index].slice(1);
    const independent = elapsedTime(...elements);
    for (const [i, { id, read }] of Object.values(sunlight).entries()) {
      const diff = Math.abs(read(wasm, ...elements) - independent[i]);
      assert.ok(diff < tolerances[i], id + " at index " + index + ", difference " + diff);
    }
  }
});

test("energy in the brightest half-year agrees with the top half of equal-time samples", () => {
  for (const index of [0, 10, 11, 51, 52, 128, 411, 909, 1126, 1452, 1681, 1984]) {
    const args = orbit[index].slice(1);
    assert.ok(Math.abs(wasm.caloric_summer_65(...args) - elapsedTime(...args, true)) < 1e-8);
  }
});

test("the WASM model recovers all 986 native Rust sunlight brackets and rounded labels", () => {
  let total = 0;
  for (const { id, read } of Object.values(allSunlight)) {
    const values = orbit.map(([, ...elements]) => read(wasm, ...elements));
    for (const [direction, sign] of [["High", 1], ["Low", -1]]) {
      const rows = archived[id + direction].entries;
      const expected = [];
      for (let i = 2; i < 2000; i++) {
        if (sign * values[i] > sign * values[i - 1] && sign * values[i] > sign * values[i + 1]) {
          expected.push(i);
        }
      }
      assert.ok(rows.length > 0);
      total += rows.length;
      assert.deepEqual(rows.map(([, a, b]) => [a, b]), expected.map(i =>
        [(i * 1000 - 1050) / 1e6, (i * 1000 + 950) / 1e6]));
      rows.forEach(([name], j) => {
        const i = expected[j];
        assert.ok(name.includes(" " + Number(values[i].toPrecision(6)) + " "), name);
      });
    }
  }
  assert.equal(total, 986);
});

test("sunlight links preserve the chosen quantity and warn about common inputs", () => {
  for (const { id } of Object.values(allSunlight)) {
    const { searchParams: params } = new URL(onsetLink(id), "https://example.test/CADENCE/");
    assert.deepEqual(presetSelection(params.get("example"), params).ids, [id + "High", "terminationFull"]);
    params.set("onsets", "all");
    assert.deepEqual(presetSelection("sunlight", params).ids, [id + "High", "terminationAll"]);
    assert.match(ageWarnings([id + "Low", "tiltHigh"]).join(" "), /same La2004/);
  }
  assert.deepEqual(presetSelection("sunlight", new URLSearchParams("metric=unrecognized")).ids,
    ["juneFluxHigh", "terminationFull"]);
});

function severity() {
  const rows = orbit.map(([t, ...elements]) => [-t - .05, ...elements]);
  const points = file("data/spratt-lisiecki-v2.tsv").toString().split("*/")[1].trim().split(/\r?\n/).slice(1)
    .map(row => row.split("\t")).filter(row => Number(row[0]) >= 5)
    .map(row => [0, 5, 7, 8].map(index => Number(row[index])));
  return severityStudy(seaLows(points), wasm, age => interpolateOrbit(rows, age));
}

test("sea-level severity keeps distinct sunlight definitions and omits one event at a time", () => {
  const study = severity();
  assert.deepEqual(study.events.map(row => row[1]), [24, 138, 270, 342, 433, 636]);
  assert.equal(study.trials().total, 720);
  const scores = study.trials().rows.map(row => Number(row.rho.toFixed(2)));
  assert.deepEqual(scores, [.37, -.54, -.54, .26, .26, .26, .49, -.43, -.43, .20, .26, .09, -.20, .31, .77]);
  const [best] = study.scores("duration", 20);
  assert.equal(best.low.toFixed(2), "0.60");
  assert.equal(best.high.toFixed(2), "0.90");
  const lines = severityCsv(study, "packaged").trim().split("\r\n");
  assert.equal(lines.length, 91);
  assert.ok(lines.every(line => line.split(",").length === 16));
  assert.ok(lines.at(-1).endsWith(",74,438,720"));
  assert.ok(Number.isNaN(spearman([1, 1, 1], [2, 3, 4])));
  assert.ok(Math.abs(spearman([1, 2, 2], [3, 1, 1]) + 1) < 1e-12);
});

test("rank-distance formula and factoradic enumeration recover all 15 assignment frequencies", () => {
  const study = severity();
  const { rows } = study.trials();
  const ranks = values => {
    assert.equal(new Set(values).size, 6);
    const sorted = [...values].sort((a, b) => a - b);
    return values.map(x => sorted.indexOf(x));
  };
  const measurements = ranks(study.events.map(row => row[2]));
  const fields = rows.map(row => ranks(row.means));
  // With n=6 and no ties, rho = 1 - sum(d²)/35. Compare the integer
  // numerator so equality near a tail boundary needs no epsilon.
  const score = (a, b) => Math.abs(35 - a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0));
  const targets = fields.map(field => score(measurements, field));
  const observed = Array(15).fill(0), any = Array(15).fill(0);
  const permutations = new Set();
  for (let n = 0; n < 720; n++) {
    let code = n;
    const remaining = [...measurements], order = [];
    for (let i = 6; i > 0; i--) {
      order.push(remaining.splice(code % i, 1)[0]);
      code = Math.floor(code / i);
    }
    permutations.add(order.join(""));
    const values = fields.map(field => score(order, field));
    const best = Math.max(...values);
    for (const [i, target] of targets.entries()) {
      if (values[i] >= target) observed[i]++;
      if (best >= target) any[i]++;
    }
  }
  assert.equal(permutations.size, 720);
  assert.deepEqual(rows.map(row => row.fixed), observed);
  assert.deepEqual(rows.map(row => row.any), any);
});
