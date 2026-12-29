import { terminations } from "./termination-ages.js";

const get = id => document.getElementById(id);
const radians = degrees => degrees * Math.PI / 180;
const file = get("orbit-file");
const latitude = get("latitude");
const season = get("season");
const status = get("orbital-status");
const alignmentAge = get("alignment-age");
const alignmentTolerance = get("alignment-tolerance");
const alignmentMarkers = get("alignment-markers");
const markerNames = ["March equinox", "June solstice", "September equinox", "December solstice"];
const includePartial = get("include-partial");
const beatsMode = get("beats-mode");
let deepSeries;

let orbitalRows = [];
let seaLevelPoints = [];
const model = fetch("cadence.wasm")
  .then(response => {
    if (!response.ok) throw new Error("Rust model unavailable.");
    return response.arrayBuffer();
  })
  .then(bytes => WebAssembly.instantiate(bytes))
  .then(({ instance }) => instance.exports)
  .catch(() => null);

function parseOrbit(text) {
  const rows = text.trim().split(/\r?\n/, 8001).map(line =>
    line.trim().replace(/[dD]/g, "E").split(/\s+/).map(Number));
  const complete = rows.length >= 800 && rows.every(([time, e, tilt, perihelion], index) =>
    time === -index && e > 0 && e < 0.1 && tilt > 0.3 && tilt < 0.5 &&
    Number.isFinite(perihelion));
  if (!complete) throw new Error("Expected the nominal La2004 past file with 1 kyr samples from J2000.");
  // J2000 is 50 years later than the climate timeline's 1950 epoch.
  return rows.map(([time, ...elements]) => [-time - 0.05, ...elements]);
}

function draw(canvas, points, band = false, limit = 800, precision = 0) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  if (!points.length) return;
  const values = points.flatMap(point => point.slice(1));
  const minimum = Math.min(...values), maximum = Math.max(...values);
  const x = age => 62 + (width - 92) * age / limit;
  const y = value => height - 42 - (height - 66) * (value - minimum) / (maximum - minimum || 1);
  ctx.font = "15px system-ui";
  ctx.fillStyle = "#e7edee";
  ctx.strokeStyle = "#506476";
  for (const age of [0, limit / 4, limit / 2, limit * 3 / 4, limit]) {
    ctx.beginPath();
    ctx.moveTo(x(age), 17);
    ctx.lineTo(x(age), height - 39);
    ctx.stroke();
    ctx.fillText(String(age), x(age) - 10, height - 14);
  }
  ctx.fillText(maximum.toFixed(precision), 5, 26);
  ctx.fillText(minimum.toFixed(precision), 5, height - 39);
  if (band) {
    ctx.fillStyle = "#82aaff44";
    ctx.beginPath();
    points.forEach(([age, , lower]) => ctx.lineTo(x(age), y(lower)));
    [...points].reverse().forEach(([age, , , upper]) => ctx.lineTo(x(age), y(upper)));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "#a1ded7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach(([age, value]) => ctx.lineTo(x(age), y(value)));
  ctx.stroke();
}

async function drawInsolation() {
  if (!orbitalRows.length) return;
  const wasm = await model;
  if (!wasm) {
    status.textContent = "Rust model unavailable. Reload to retry.";
    return;
  }
  if (!latitude.value || !latitude.validity.valid) {
    status.textContent = "Enter a latitude from −90° to 90°.";
    draw(get("solar-plot"), []);
    return;
  }
  const lat = radians(latitude.valueAsNumber);
  const longitude = radians(Number(season.value));
  const points = orbitalRows.slice(1, 800).map(([age, ...elements]) =>
    [age, wasm.daily_insolation(lat, longitude, ...elements)]);
  draw(get("solar-plot"), points);
  const values = points.map(([, value]) => value);
  status.textContent = `La2004 loaded · ${values.length} samples · ${Math.min(...values).toFixed(1)}–${Math.max(...values).toFixed(1)} W/m².`;
}

function alignmentWindows(wasm, quarter, tolerance, cutoff) {
  const windows = [];
  for (let index = 1; index < orbitalRows.length; index++) {
    const [start, , , first] = orbitalRows[index - 1];
    const [end, , , second] = orbitalRows[index];
    if (start > cutoff) break;
    const from = Math.max(0, start + (end - start) *
      wasm.la2004_alignment_fraction(first, second, quarter, tolerance, 0));
    const to = Math.min(cutoff, start + (end - start) *
      wasm.la2004_alignment_fraction(first, second, quarter, tolerance, 1));
    if (!(from <= to)) continue;
    const previous = windows.at(-1);
    if (previous && from - previous.to < 1e-8) previous.to = to;
    else windows.push({ from, to, quarter });
  }
  return windows;
}

async function drawAlignments() {
  const table = get("historical-alignments");
  const message = get("alignment-status");
  table.hidden = true;
  if (!orbitalRows.length) {
    message.textContent = "Open a valid La2004 file above to calculate alignments.";
    return;
  }
  const wasm = await model;
  if (!wasm) {
    message.textContent = "Rust model unavailable. Reload to retry.";
    return;
  }
  const maxAge = alignmentAge.valueAsNumber;
  const tolerance = alignmentTolerance.valueAsNumber;
  if (!Number.isFinite(maxAge) || !Number.isFinite(tolerance) ||
      !alignmentAge.validity.valid || !alignmentTolerance.validity.valid) {
    message.textContent = "Enter a start age from 0.1 to 130 ka BP and a tolerance from 0° to 15°.";
    return;
  }
  const quarters = { all: [0, 1, 2, 3], equinoxes: [0, 2], solstices: [1, 3] }[alignmentMarkers.value];
  const exact = quarters.flatMap(quarter => alignmentWindows(wasm, quarter, 0, maxAge));
  const windows = (tolerance === 0 ? [...exact] :
    quarters.flatMap(quarter => alignmentWindows(wasm, quarter, tolerance, maxAge)))
    .sort((a, b) => b.from - a.from);
  const rows = windows.map(({ from, to, quarter }) => {
    const crossing = exact.find(crossing => crossing.quarter === quarter &&
      crossing.from >= from - 1e-8 && crossing.to <= to + 1e-8);
    const interval = tolerance === 0 ? from.toFixed(2) : from.toFixed(2) + " to " + to.toFixed(2);
    const row = document.createElement("tr");
    for (const value of [markerNames[quarter], crossing ? crossing.from.toFixed(2) : "Outside interval", interval]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  get("historical-rows").replaceChildren(...rows);
  table.hidden = !rows.length;
  message.textContent = `${exact.length} exact crossings and ${rows.length} alignment intervals from ${maxAge} ka BP to 1950.`;
}

function angularDifference(first, second) {
  return Math.atan2(Math.sin(second - first), Math.cos(second - first));
}

function orbitAt(age) {
  const index = Math.floor(age + 0.05);
  const [start, eccentricity, tilt, phase] = orbitalRows[index];
  const [, nextEccentricity, nextTilt, nextPhase] = orbitalRows[index + 1];
  const fraction = age - start;
  return [tilt + fraction * (nextTilt - tilt), phase + fraction * angularDifference(phase, nextPhase),
    eccentricity + fraction * (nextEccentricity - eccentricity)];
}

async function drawTerminations() {
  const body = get("termination-rows");
  const message = get("termination-status");
  if (!orbitalRows.length) {
    body.replaceChildren();
    get("phase-comparison").textContent = "";
    message.textContent = "Open the La2004 file above to calculate orbital conditions.";
    return;
  }
  const wasm = await model;
  if (!orbitalRows.length) return;
  const degrees = angle => angle * 180 / Math.PI;
  const events = terminations.filter(([name]) => includePartial.checked || !name.endsWith("*"));
  const rows = events.map(([name, onset, lower, upper]) => {
    // Including every sample inside the interval preserves extrema of the
    // piecewise-linear tilt and unwrapped phase.
    const ages = [lower];
    for (let i = Math.ceil(lower + 0.05); i - 0.05 < upper; i++) ages.push(i - 0.05);
    ages.push(upper);
    const samples = ages.map(orbitAt);
    const tilts = samples.map(([tilt]) => degrees(tilt));
    const unwrapped = [0];
    for (let i = 1; i < samples.length; i++) {
      unwrapped.push(unwrapped.at(-1) + angularDifference(samples[i - 1][1], samples[i][1]));
    }
    const phaseSpan = degrees(Math.max(...unwrapped) - Math.min(...unwrapped));
    const [, perihelion] = orbitAt(onset);
    const delta = degrees(angularDifference(Math.PI / 2, perihelion + Math.PI));
    const flux = wasm ? samples.map(([tilt, phase, eccentricity]) =>
      wasm.daily_insolation(radians(65), Math.PI / 2, eccentricity, tilt, phase)) : [];
    const row = document.createElement("tr");
    for (const value of [
      name, `${onset.toFixed(1)} [${lower.toFixed(1)}–${upper.toFixed(1)}]`,
      Math.abs(delta).toFixed(1) + "° " + (delta < 0 ? "before" : "after"),
      phaseSpan.toFixed(1) + "°",
      Math.min(...tilts).toFixed(2) + "°–" + Math.max(...tilts).toFixed(2) + "°",
      flux.length ? Math.min(...flux).toFixed(1) + "–" + Math.max(...flux).toFixed(1) : "WASM unavailable",
    ]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  body.replaceChildren(...rows);
  message.textContent = events.length + " onsets compared. “Before” and “after” describe angular position along the seasonal orbit.";
  const concentration = phases => Math.hypot(
    phases.reduce((sum, angle) => sum + Math.cos(angle), 0),
    phases.reduce((sum, angle) => sum + Math.sin(angle), 0),
  ) / phases.length;
  function extremaPhase(value) {
    const series = orbitalRows.slice(0, 800).map(value);
    const extrema = [];
    for (let i = 1; i < series.length - 1; i++) {
      const left = series[i - 1], center = series[i], right = series[i + 1];
      if (!((center > left && center > right) || (center < left && center < right))) continue;
      const offset = 0.5 * (left - right) / (left - 2 * center + right);
      extrema.push([orbitalRows[i][0] + offset, center > left ? 0 : Math.PI]);
    }
    return age => {
      const next = extrema.findIndex(([time]) => time >= age);
      if (next < 1) return NaN;
      const [first, phase] = extrema[next - 1];
      const [last] = extrema[next];
      return phase + Math.PI * (age - first) / (last - first);
    };
  }
  const scores = [
    ["Climatic precession phase", extremaPhase(([, eccentricity, , perihelion]) => eccentricity * Math.sin(perihelion))],
    ["Obliquity phase", extremaPhase(([, , tilt]) => tilt)],
    ["Perihelion longitude", age => orbitAt(age)[1]],
  ]
    .map(([label, phase]) => {
      const central = concentration(events.map(([, onset]) => phase(onset)));
      const scenarios = Array.from({ length: 101 }, (_, i) =>
        concentration(events.map(([, , low, high]) => phase(low + (high - low) * i / 100))));
      if (!Number.isFinite(central) || scenarios.some(score => !Number.isFinite(score))) {
        return `${label} requires extrema bracketing the event age windows.`;
      }
      return `${label} R = ${central.toFixed(3)} at the central ages (${Math.min(...scenarios).toFixed(2)}–${Math.max(...scenarios).toFixed(2)} across 101 age-window scenarios).`;
    });
  get("phase-comparison").textContent = scores.join(" ");
}

function spearman(first, second) {
  const ranks = values => values.map(value => values.reduce((sum, other) =>
    sum + (other < value ? 1 : other === value ? 0.5 : 0), 0) - values.length / 2);
  const a = ranks(first), b = ranks(second);
  return a.reduce((sum, value, i) => sum + value * b[i], 0) /
    (Math.hypot(...a) * Math.hypot(...b));
}

async function drawSeverity() {
  const scores = get("severity-scores"), lows = get("severity-lows");
  const message = get("severity-status");
  const wasm = await model;
  scores.hidden = true;
  lows.hidden = !seaLevelPoints.length;
  if (!seaLevelPoints.length) {
    message.textContent = "The sea-level reconstruction is required for this comparison.";
    return;
  }
  const events = terminations.filter(([name]) => !name.endsWith("*")).map(([name, onset]) => {
    const candidates = seaLevelPoints.filter(([age]) => age >= onset && age <= onset + 30);
    const low = candidates.reduce((best, point) => point[1] < best[1] ? point : best);
    return [name, ...low];
  });

  const window = Number(get("severity-window").value);
  const canScore = orbitalRows.length && wasm;
  const metric = get("severity-metric").value;
  const solstice = metric === "solstice";
  const threshold = metric === "excess" ? 275 : 0;
  const sunlight = (e, tilt, perihelion) => solstice
    ? wasm.daily_insolation(radians(65), Math.PI / 2, e, tilt, perihelion)
    : wasm.northern_summer_energy(radians(65), e, tilt, perihelion, threshold);
  get("severity-units").textContent = solstice ? "Combined sunlight (W/m²)" : "Combined energy (MJ/m²)";
  const measures = [
    ["Combined sunlight", ([tilt, perihelion, e]) => sunlight(e, tilt, perihelion)],
    ["Tilt only", ([tilt]) => sunlight(0, tilt, 0)],
    ["Orbital distance only", ([, perihelion, e]) => sunlight(e, radians(23.44), perihelion)],
  ];
  const means = canScore ? measures.map(([, calculate]) => events.map(([, age]) => {
    let total = 0;
    for (let i = 0; i <= window; i++) {
      total += calculate(orbitAt(age + i)) * (i === 0 || i === window ? 0.5 : 1);
    }
    return total / window;
  })) : [];
  const renderRows = (table, rows) => table.tBodies[0].replaceChildren(...rows.map(values => {
    const row = document.createElement("tr");
    for (const value of values) row.insertCell().textContent = value;
    return row;
  }));
  renderRows(lows, events.map(([name, age, level, low, high], i) =>
    [name, age, level.toFixed(1), `${low.toFixed(1)} to ${high.toFixed(1)}`,
      canScore ? means[0][i].toFixed(1) : "Load La2004"]));
  if (!canScore) {
    message.textContent = orbitalRows.length ? "The Rust insolation model is unavailable." :
      "Sea-level lows are shown below. Load La2004 to compare their preceding sunlight.";
    return;
  }
  const depth = events.map(([, , level]) => -level);
  const score = number => Number.isFinite(number) ? number.toFixed(2) : "Undefined";
  renderRows(scores, measures.map(([name], i) => {
    const dimness = means[i].map(value => -value);
    const omissions = depth.map((_, omitted) => spearman(depth.filter((_, j) => j !== omitted),
      dimness.filter((_, j) => j !== omitted))).filter(Number.isFinite);
    return [name, score(spearman(depth, dimness)),
      `${score(Math.min(...omissions))} to ${score(Math.max(...omissions))}`];
  }));
  scores.hidden = false;
  const label = { solstice: "June-solstice daily flux", summer: "total summer energy",
    excess: "summer energy above 275 W/m²" }[metric];
  message.textContent = `Compared six lows using ${label} averaged over the ${window},000 years ending at each low.`;
}

function drawBeats() {
  if (!deepSeries && orbitalRows.length === 8001) {
    const sample = (column, factor, radius) => {
      const raw = orbitalRows.map(row => row[column] * factor);
      const ranges = [];
      for (let i = radius; i < raw.length - radius; i += 5) {
        const window = raw.slice(i - radius, i + radius + 1);
        ranges.push([i, (Math.max(...window) - Math.min(...window)) / 2]);
      }
      return { raw: raw.map((value, age) => [age, value]), range: ranges };
    };
    deepSeries = [sample(2, 180 / Math.PI, 50), sample(1, 1, 202)];
  }
  const mode = beatsMode.value;
  draw(get("deep-tilt"), deepSeries?.[0][mode] ?? [], false, 8000, 2);
  draw(get("deep-eccentricity"), deepSeries?.[1][mode] ?? [], false, 8000, 3);
  get("beats-status").textContent = deepSeries
    ? "Age axis in kyr before J2000. Rolling windows use complete samples only."
    : "Open the full La2004 file above to explore 8 million years.";
}

file.addEventListener("change", async () => {
  if (!file.files.length) return;
  deepSeries = undefined;
  try {
    orbitalRows = parseOrbit(await file.files[0].text());
    await drawInsolation();
  } catch (error) {
    orbitalRows = [];
    draw(get("solar-plot"), []);
    status.textContent = error.message;
  }
  await drawTerminations();
  await drawSeverity();
  drawBeats();
  await drawAlignments();
});
latitude.addEventListener("input", drawInsolation);
season.addEventListener("change", drawInsolation);
alignmentAge.addEventListener("input", drawAlignments);
alignmentTolerance.addEventListener("input", drawAlignments);
alignmentMarkers.addEventListener("change", drawAlignments);
includePartial.addEventListener("change", drawTerminations);
beatsMode.addEventListener("change", drawBeats);
get("severity-window").addEventListener("change", drawSeverity);
get("severity-metric").addEventListener("change", drawSeverity);

try {
  const response = await fetch("data/spratt-lisiecki-v2.tsv");
  if (!response.ok) throw new Error("Sea-level data unavailable.");
  const text = await response.text();
  const rows = text.split("*/")[1].trim().split(/\r?\n/).slice(1);
  const points = rows.map(row => row.split("\t")).filter(columns => Number(columns[0]) >= 5)
    .map(columns => [0, 5, 7, 8].map(index => Number(columns[index])));
  if (points.length !== 794 || points.some(point => !point.every(Number.isFinite))) {
    throw new Error("Sea-level data could not be read.");
  }
  draw(get("sea-plot"), points, true);
  seaLevelPoints = points;
  get("sea-status").textContent = "Long stack, 5–798 ka BP. Shading shows the published 95% interval.";
} catch (error) {
  get("sea-status").textContent = error.message;
}
await drawSeverity();
