import { terminations } from "./termination-ages.js";
import { sunlight, allSunlight, onsetLink, angularDifference, interpolateOrbit } from "./sunlight.js";
import { seaLows, severityStudy, severityCsv, windows } from "./glacial-severity.js";
import { installPeakStudy } from "./peak-view.js";

const get = id => document.getElementById(id);
const radians = degrees => degrees * Math.PI / 180;
const file = get("orbit-file");
const latitude = get("latitude");
const season = get("season");
const climateAge = get("climate-age");
const status = get("orbital-status");
const alignmentAge = get("alignment-age");
const alignmentTolerance = get("alignment-tolerance");
const alignmentMarkers = get("alignment-markers");
const markerNames = ["March equinox", "June solstice", "September equinox", "December solstice"];
const includePartial = get("include-partial");
const updatePeaks = installPeakStudy();
const beatsMode = get("beats-mode");
let deepSeries;

let orbitalRows = [];
let seaLevelPoints = [];
let solarPoints = [];
let fluxAt;
let summerModel;
const model = fetch("cadence.wasm")
  .then(response => {
    if (!response.ok) throw new Error("Rust model unavailable.");
    return response.arrayBuffer();
  })
  .then(bytes => WebAssembly.instantiate(bytes))
  .then(({ instance }) => instance.exports)
  .catch(() => null);

function parseOrbit(rows) {
  const complete = Array.isArray(rows) && rows.length >= 800 && rows.every((row, index) => {
    if (!Array.isArray(row) || row.length !== 4 || !row.every(Number.isFinite)) return false;
    const [time, e, tilt, phase] = row;
    return time === -index && e > 0 && e < 0.1 && tilt > 0.3 && tilt < 0.5 &&
      phase >= 0 && phase < 2 * Math.PI;
  });
  if (!complete) throw new Error("Expected the nominal La2004 past file with 1 kyr samples from J2000.");
  // J2000 is 50 years later than the climate timeline's 1950 epoch.
  return rows.map(([time, ...elements]) => [-time - 0.05, ...elements]);
}

const leftMargin = 56, rightMargin = 26;
function draw(canvas, points, band = false, limit = 800, precision = 0, cursor) {
  const { clientWidth: width, clientHeight: height } = canvas;
  if (width <= leftMargin + rightMargin || height < 70) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  if (!points.length) return;
  const values = points.flatMap(point => point.slice(1));
  const minimum = Math.min(...values), maximum = Math.max(...values);
  const x = age => leftMargin + (width - leftMargin - rightMargin) * age / limit;
  const y = value => height - 42 - (height - 66) * (value - minimum) / (maximum - minimum || 1);
  ctx.font = "13px system-ui";
  ctx.fillStyle = "#e7edee";
  ctx.strokeStyle = "#506476";
  ctx.textAlign = "center";
  const divisions = width < 330 ? 2 : 4;
  for (let i = 0; i <= divisions; i++) {
    const age = Math.round(limit * i / divisions);
    ctx.beginPath();
    ctx.moveTo(x(age), 17);
    ctx.lineTo(x(age), height - 39);
    ctx.stroke();
    ctx.fillText(String(age), x(age), height - 14);
  }
  ctx.textAlign = "left";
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
  if (cursor) {
    const [age, value] = cursor;
    ctx.strokeStyle = ctx.fillStyle = "#f5cc91";
    ctx.beginPath();
    ctx.moveTo(x(age), 17);
    ctx.lineTo(x(age), height - 39);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x(age), y(value), 4, 0, 2 * Math.PI);
    ctx.fill();
  }
}

const summerValues = Object.values(allSunlight).map(measure => {
  const row = document.createElement("div");
  const name = document.createElement("dt");
  name.textContent = measure.label;
  const amount = document.createElement("dd");
  amount.className = "amount";
  const action = document.createElement("dd");
  const link = document.createElement("a");
  link.href = onsetLink(measure.id);
  link.textContent = "Test peaks against onsets";
  link.setAttribute("aria-label", link.textContent + " · " + measure.label);
  action.append(link);
  row.append(name, amount, action);
  get("summer-values").append(row);
  return { measure, amount };
});

function drawSummer(age) {
  get("summer-values").hidden = !orbitalRows.length || !summerModel;
  if (get("summer-values").hidden) {
    get("summer-status").textContent = "Summer measures need the orbital solution and the Rust model.";
    return;
  }
  get("summer-status").textContent = "65° N · " + age + " ka BP";
  const [tilt, p, e] = orbitAt(age);
  for (const { measure, amount } of summerValues) {
    const decimals = measure.units === "GJ/m²" ? 3 : 1;
    amount.textContent = measure.read(summerModel, e, tilt, p).toFixed(decimals) + " " + measure.units;
  }
}

function drawClimate() {
  const age = climateAge.valueAsNumber;
  const low = seaLevelPoints.find(row => row[0] === age);
  const flux = fluxAt?.(age);
  climateAge.disabled = !low && !fluxAt;
  get("climate-year").textContent = age;
  drawSummer(age);
  const lat = latitude.valueAsNumber;
  const sunlight = fluxAt ? season.selectedOptions[0].text + " at " + Math.abs(lat) +
    "°" + (lat > 0 ? " N" : lat < 0 ? " S" : "") + " · " + flux.toFixed(1) + " W/m²" : "Sunlight unavailable";
  const level = low ? "Sea level " + low[1].toFixed(1) + " m (95% interval " +
    low[2].toFixed(1) + " to " + low[3].toFixed(1) + " m)" : "Sea level unavailable";
  get("climate-reading").textContent = age + " ka BP · " + sunlight + " · " + level + ".";
  draw(get("solar-plot"), solarPoints, false, 800, 0, fluxAt && [age, flux]);
  draw(get("sea-plot"), seaLevelPoints, true, 800, 0, low);
}

async function drawInsolation() {
  solarPoints = [];
  fluxAt = undefined;
  if (!orbitalRows.length) return drawClimate();
  const wasm = await model;
  summerModel = wasm;
  if (!wasm) {
    status.textContent = "Rust model unavailable. Reload to retry.";
    return drawClimate();
  }
  if (!latitude.value || !latitude.validity.valid) {
    status.textContent = "Enter a latitude from −90° to 90°.";
    return drawClimate();
  }
  const lat = radians(latitude.valueAsNumber);
  const longitude = radians(Number(season.value));
  solarPoints = orbitalRows.slice(1, 800).map(([age, ...elements]) =>
    [age, wasm.daily_insolation(lat, longitude, ...elements)]);
  fluxAt = age => {
    const [tilt, phase, e] = orbitAt(age);
    return wasm.daily_insolation(lat, longitude, e, tilt, phase);
  };
  drawClimate();
  const values = solarPoints.map(([, value]) => value);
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

const orbitAt = age => interpolateOrbit(orbitalRows, age);

async function drawTerminations() {
  get("onset-histories").href = "deep-time.html?example=terminations" +
    (includePartial.checked ? "&onsets=all" : "") + "#deep-onsets";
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

let severity;
let orbitType = "packaged";
const trialPanel = get("severity-trials");
const scoreText = value => Number.isFinite(value) ? value.toFixed(2) : "Undefined";

function drawTrials(metric, span) {
  if (!severity || !trialPanel.open) return;
  const { total, rows } = severity.trials();
  const body = get("severity-grid").tBodies[0];
  if (!body.rows.length) {
    for (const [key, { label }] of Object.entries(sunlight)) {
      const tr = body.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = label;
      tr.append(heading);
      for (const n of windows) {
        const item = rows.find(r => r.metric === key && r.span === n);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = scoreText(item.rho);
        button.dataset.choice = key + n;
        button.setAttribute("aria-label", label + ", " + n + " kyr, " + button.textContent);
        button.onclick = () => {
          get("severity-metric").value = key;
          get("severity-window").value = n;
          drawSeverity();
        };
        tr.insertCell().append(button);
      }
    }
  }
  for (const button of body.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.choice === metric + span);
  }

  const maximum = Math.max(...rows.map(row => Math.abs(row.rho)).filter(Number.isFinite));
  const strongest = rows.filter(row => Math.abs(row.rho) === maximum);
  const describe = item => sunlight[item.metric].label + ", " + item.span + " kyr";
  get("severity-best").textContent = !strongest.length ? "All measures have tied ranks." :
    "Largest absolute correlation · " + scoreText(maximum) + " (" +
    (strongest.length > 1 ? strongest.length + " choices" : describe(strongest[0])) + ").";
  const item = rows.find(r => r.metric === metric && r.span === span);
  get("severity-reference").textContent = describe(item) + " · " + (Number.isFinite(item.rho) ?
    "With this choice fixed, " + item.fixed + " of " + total +
    " assignments reach |ρ| ≥ " + scoreText(Math.abs(item.rho)) + ". Allowing all 15 choices, " +
    item.any + " of " + total + " do." : "The ranks cannot distinguish the six lows.");
}

async function drawSeverity() {
  const scores = get("severity-scores"), lows = get("severity-lows");
  const message = get("severity-status");
  const wasm = await model;
  updatePeaks(wasm, orbitalRows, seaLevelPoints, orbitType);
  const metric = get("severity-metric").value;
  const measure = sunlight[metric];
  const span = Number(get("severity-window").value);
  get("severity-onsets").href = onsetLink(measure.id);
  scores.hidden = trialPanel.hidden = !seaLevelPoints.length || !orbitalRows.length || !wasm;
  lows.hidden = !seaLevelPoints.length;
  if (!seaLevelPoints.length) {
    message.textContent = "The sea-level reconstruction is required for this comparison.";
    return;
  }
  const events = severity?.events ?? seaLows(seaLevelPoints);
  if (orbitalRows.length && wasm && !severity) severity = severityStudy(events, wasm, orbitAt);
  const values = severity?.scores(metric, span);
  get("severity-units").textContent = "Combined (" + measure.units + ")";
  const renderRows = (table, rows) => table.tBodies[0].replaceChildren(...rows.map(values => {
    const row = document.createElement("tr");
    for (const value of values) row.insertCell().textContent = value;
    return row;
  }));
  renderRows(lows, events.map(([name, age, level, low, high], i) =>
    [name, age, level.toFixed(1), low.toFixed(1) + " to " + high.toFixed(1),
      values ? values[0].means[i].toFixed(1) : "Unavailable"]));
  if (!values) {
    message.textContent = orbitalRows.length ? "The Rust insolation model is unavailable." :
      "Sea-level lows are shown below. Load La2004 to compare their preceding sunlight.";
    return;
  }
  renderRows(scores, values.map(({ label, rho, low, high }) =>
    [label, scoreText(rho), scoreText(low) + " to " + scoreText(high)]));
  scores.hidden = trialPanel.hidden = false;
  message.textContent = measure.label + " averaged over the " + span + ",000 years ending at each of six lows.";
  drawTrials(metric, span);
}

trialPanel.addEventListener("toggle", () => {
  if (trialPanel.open) drawTrials(get("severity-metric").value, Number(get("severity-window").value));
});
get("severity-csv").addEventListener("click", () => {
  if (!severity) return;
  const url = URL.createObjectURL(new Blob([severityCsv(severity, orbitType)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "cadence-severity.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function drawBeats() {
  // Leave the extra one-kyr interpolation row beyond the packaged 2 Ma out.
  const limit = orbitalRows.length === 2002 ? 2000 : orbitalRows.length - 1;
  if (!deepSeries && orbitalRows.length) {
    const sample = (column, factor, radius) => {
      const raw = orbitalRows.slice(0, limit + 1).map(row => row[column] * factor);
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
  draw(get("deep-tilt"), deepSeries?.[0][mode] ?? [], false, limit, 2);
  draw(get("deep-eccentricity"), deepSeries?.[1][mode] ?? [], false, limit, 3);
  get("beats-status").textContent = deepSeries
    ? "Age axis covers 0–" + limit.toLocaleString("en-US") + " kyr before J2000. Rolling windows use complete samples only."
    : "Load a La2004 orbit to explore the long cycles.";
}

async function packagedRows() {
  const response = await fetch("data/climate-records.json");
  if (!response.ok) throw new Error("The packaged orbit is unavailable.");
  const { la2004 } = await response.json();
  if (la2004?.length !== 2002) throw new Error("The packaged orbit is incomplete.");
  return parseOrbit(la2004);
}

let sourceRequest = 0;
async function loadOrbit(local) {
  // A slow default fetch must not overwrite a file chosen in the meantime.
  const request = ++sourceRequest;
  const source = get("orbit-source");
  const note = get("orbit-import-status");
  note.textContent = "Reading the orbital solution…";
  try {
    const rows = local ? parseOrbit((await local.text()).trim().split(/\r?\n/, 8001).map(line =>
      line.trim().replace(/[dD]/g, "E").split(/\s+/).map(Number))) : await packagedRows();
    if (request !== sourceRequest) return;
    orbitalRows = rows;
    orbitType = local ? "local" : "packaged";
    severity = undefined;
    get("severity-grid").tBodies[0].replaceChildren();
    deepSeries = undefined;
    source.textContent = local ? "Using local file " + local.name + " · " + rows.length.toLocaleString("en-US") +
      " La2004 rows. The file stays on this device." :
      "Using the packaged La2004 orbit. The long-cycle graphs cover 2 million years.";
    note.textContent = "";
  } catch (error) {
    if (request !== sourceRequest) return;
    get("extended-orbit").open = true;
    note.textContent = error.message + (orbitalRows.length ? " The previous orbit is still in use." : "");
    if (orbitalRows.length) return;
    source.textContent = "No orbit loaded. Retry below or open the nominal La2004 ASC file.";
    status.textContent = "Insolation requires an orbital solution.";
  }
  drawBeats();
  await Promise.all([drawInsolation(), drawTerminations(), drawSeverity(), drawAlignments()]);
}

file.addEventListener("change", () => {
  if (file.files.length) loadOrbit(file.files[0]);
});
get("packaged-orbit").addEventListener("click", () => {
  file.value = "";
  loadOrbit();
});
latitude.addEventListener("input", drawInsolation);
season.addEventListener("change", drawInsolation);
climateAge.addEventListener("input", drawClimate);
for (const canvas of [get("solar-plot"), get("sea-plot")]) {
  canvas.addEventListener("click", event => {
    if (climateAge.disabled) return;
    const fraction = (event.offsetX - leftMargin) / (canvas.clientWidth - leftMargin - rightMargin);
    climateAge.value = Math.round(800 * fraction);
    drawClimate();
  });
}
window.addEventListener("resize", () => {
  drawClimate();
  drawBeats();
});
alignmentAge.addEventListener("input", drawAlignments);
alignmentTolerance.addEventListener("input", drawAlignments);
alignmentMarkers.addEventListener("change", drawAlignments);
includePartial.addEventListener("change", drawTerminations);
beatsMode.addEventListener("change", drawBeats);
get("severity-window").addEventListener("change", drawSeverity);
get("severity-metric").addEventListener("change", drawSeverity);

const initialOrbit = loadOrbit();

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
  seaLevelPoints = points;
  get("sea-status").textContent = "Long stack, 5–798 ka BP. Shading shows the published 95% interval.";
} catch (error) {
  get("sea-status").textContent = error.message;
}
drawClimate();
await Promise.all([initialOrbit, drawSeverity()]);
if (location.hash === "#skipped-peaks") get("skipped-peaks").scrollIntoView();

function revealTrialPanel() {
  if (location.hash !== "#severity-trials" || trialPanel.hidden) return;
  trialPanel.open = true;
  trialPanel.scrollIntoView({ block: "start" });
}
window.addEventListener("hashchange", revealTrialPanel);
revealTrialPanel();
