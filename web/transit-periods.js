import { observedResiduals, systems } from "./exoplanet-transits-model.js";
import { beatPeriod, prepareTimings, scanPeriods, strongestShared } from "./transit-period-model.js";
import { chronologicalCheck } from "./transit-period-validation.js";

const get = id => document.getElementById(id);
const first = get("ttvp-first");
const second = get("ttvp-second");
const shortest = get("ttvp-short");
const longest = get("ttvp-long");
const weighting = get("ttvp-weight");
const sampling = get("ttvp-window");
const cursor = get("ttvp-inspect");
const button = get("ttvp-peak");
const chart = get("ttvp-chart").getContext("2d");
const split = get("ttvp-split");
const shuffle = get("ttvp-shuffle");
const distribution = get("ttvp-distribution");
const query = new URLSearchParams(location.search);
const colors = ["#9be0d6", "#a6bfff"];
const gold = "#f5cc91";
const pale = "#e7edee";
const grid = "#506476";
const planets = systems.trappist.planets;
let records;
let fitPower;
let current;
let worker;

for (const [index, select] of [first, second].entries()) {
  select.replaceChildren(...planets.map(([id]) => new Option("Planet " + id, id)));
  select.value = ["e", "f"][index];
}
for (const [name, control] of Object.entries({ first, second, short: shortest, long: longest })) {
  if (query.has(name)) control.value = query.get(name);
}
if (query.get("weight") === "0") weighting.checked = false;
if (query.get("window") === "0") sampling.checked = false;
if (query.has("split")) split.value = query.get("split");

function updateLink() {
  const params = new URLSearchParams({
    first: first.value, second: second.value, short: shortest.value, long: longest.value,
    weight: weighting.checked ? "1" : "0", window: sampling.checked ? "1" : "0", split: split.value,
  });
  get("ttvp-share").href = "transit-periods.html?" + params;
}

function line(points, color, width = 1, dashed = false) {
  chart.setLineDash(dashed ? [5, 4] : []);
  chart.strokeStyle = color;
  chart.lineWidth = width;
  chart.beginPath();
  let connected = false;
  for (const [x, y] of points) {
    if (!Number.isFinite(y)) {
      connected = false;
      continue;
    }
    if (connected) chart.lineTo(x, y);
    else chart.moveTo(x, y);
    connected = true;
  }
  chart.stroke();
  chart.setLineDash([]);
}

function run() {
  const short = shortest.valueAsNumber;
  const long = longest.valueAsNumber;
  const ids = [first.value, second.value];
  current = undefined;
  worker?.terminate();
  worker = undefined;
  shuffle.disabled = true;
  distribution.hidden = true;
  get("ttvp-shuffle-result").textContent = "";
  get("ttvp-holdout").textContent = "";
  get("ttvp-predictions").replaceChildren();
  cursor.disabled = button.disabled = true;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  get("ttvp-readout").textContent = "";
  get("ttvp-key").replaceChildren();
  updateLink();
  const status = get("ttvp-status");
  if (!ids.every(id => planets.some(planet => planet[0] === id)) || ids[0] === ids[1]) {
    status.textContent = "Choose two distinct planets.";
    return;
  }
  if (!shortest.checkValidity() || !longest.checkValidity() || !(short < long)) {
    status.textContent = "Choose increasing period bounds between 5 and 1,500 days.";
    return;
  }
  const observations = ids.map(id => records.filter(record => record.planet === id));
  const series = observations.map(rows => prepareTimings(rows, weighting.checked));
  const results = scanPeriods(series, short, long, fitPower);
  const peak = strongestShared(results);
  if (peak < 0) {
    status.textContent = "No trial period produced a solvable fit for both planets.";
    return;
  }
  const [inner, outer] = ids.map(id => planets.findIndex(planet => planet[0] === id)).sort((a, b) => a - b);
  const ratio = outer === inner + 1 ? systems.trappist.ratios[inner] : null;
  const beat = ratio ? beatPeriod(planets[inner][1], planets[outer][1], ratio) : null;
  current = { short, long, results, ids, peak, beat, observations, weighted: weighting.checked };
  status.textContent = ids.map((id, index) => {
    const rows = observations[index];
    return "Planet " + id + " · " + rows.length + " timings across " + Math.round(rows.at(-1).time - rows[0].time) + " days";
  }).join(" | ") + (beat ? " · " + ratio.join(":") + " period-ratio beat " + beat.toFixed(1) +
    " days" + (beat < short || beat > long ? " (outside the scan)." : ".") : ".");
  const keys = [[pale, "Shared fit"], ...ids.map((id, index) => [colors[index], "Planet " + id + " fit"])];
  if (beat >= short && beat <= long) keys.push([gold, "Period-ratio beat"]);
  get("ttvp-key").replaceChildren(...keys.map(([color, label]) => {
    const item = document.createElement("span");
    item.style.color = color;
    item.textContent = "━ " + label;
    return item;
  }));
  cursor.max = String(results.length - 1);
  cursor.value = String(peak);
  cursor.disabled = button.disabled = false;
  shuffle.disabled = false;
  draw();
  validateSplit();
}

function validateSplit() {
  updateLink();
  if (!current) return;
  const status = get("ttvp-holdout");
  const table = get("ttvp-predictions");
  table.replaceChildren();
  if (!Number.isFinite(split.valueAsNumber)) {
    status.textContent = "Enter a finite split date in BJD_TDB.";
    return;
  }
  try {
    const check = chronologicalCheck(current.observations, split.valueAsNumber, current, fitPower);
    status.textContent = check.period.toFixed(2) + " days was the strongest shared fit using the earlier measurements. " +
      "The table gives root-mean-square error on the later measurements.";
    for (const [index, planet] of check.residuals.entries()) {
      const row = table.insertRow();
      for (const value of ["Planet " + current.ids[index], planet.earlier + " / " + planet.later,
        planet.sinusoid.toFixed(2) + " min", planet.flat.toFixed(2) + " min"]) row.insertCell().textContent = value;
    }
  } catch (error) {
    status.textContent = error.message;
  }
}

function histogram({ measured, peaks }) {
  distribution.hidden = false;
  const ctx = distribution.getContext("2d");
  const bins = Array(16).fill(0);
  for (const peak of peaks) bins[Math.min(bins.length - 1, Math.floor(peak * bins.length))]++;
  const top = Math.max(...bins, 1);
  const x = power => 72 + power * 900;
  const y = count => 194 - count * 150 / top;
  ctx.clearRect(0, 0, distribution.width, distribution.height);
  ctx.font = "15px system-ui";
  ctx.fillStyle = pale;
  ctx.fillText("Shuffled trials", 72, 25);
  ctx.fillText(String(top), 32, 49);
  ctx.fillText("0", 42, 199);
  ctx.fillStyle = colors[0];
  for (const [index, count] of bins.entries()) {
    const left = x(index / bins.length);
    ctx.fillRect(left + 1, y(count), 900 / bins.length - 2, 194 - y(count));
  }
  ctx.fillStyle = grid;
  ctx.fillRect(72, 194, 900, 1);
  ctx.fillStyle = gold;
  ctx.fillRect(x(measured), 40, 2, 155);
  ctx.fillStyle = pale;
  for (let index = 0; index <= 4; index++) ctx.fillText((index / 4).toFixed(2), x(index / 4) - 14, 217);
  ctx.fillText("Strongest shared power in each trial · gold line marks the observed result", 234, 241);
}

shuffle.addEventListener("click", () => {
  if (!current) return;
  const status = get("ttvp-shuffle-result");
  const { observations, short, long, weighted } = current;
  shuffle.disabled = true;
  status.textContent = "Rescanning the 99 shuffled timing series…";
  const running = new Worker(new URL("transit-period-worker.js", import.meta.url), { type: "module" });
  worker = running;
  const finish = error => {
    running.terminate();
    worker = undefined;
    shuffle.disabled = false;
    if (error) status.textContent = error;
  };
  running.onmessage = ({ data }) => {
    if (worker !== running) return;
    finish(data.error);
    if (data.error) return;
    status.textContent = data.atLeast + " of " + data.peaks.length + " shuffled peaks matched or exceeded the observed shared power of " +
      data.measured.toFixed(3) + " under this shuffle model.";
    histogram(data);
  };
  running.onerror = () => {
    if (worker === running) finish("The shuffled comparison could not run.");
  };
  running.postMessage({ observations, settings: { short, long, weighted } });
});

function draw() {
  if (!current) return;
  const { short, long, results, ids, peak, beat } = current;
  const selected = results[cursor.valueAsNumber];
  const x = period => 85 + 925 * Math.log(period / short) / Math.log(long / short);
  const y = power => 325 - 284 * power;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  chart.font = "16px system-ui";
  chart.fillStyle = pale;
  chart.fillText("Fit power / sampling-window strength", 85, 26);
  for (let index = 0; index <= 4; index++) {
    const power = index / 4;
    line([[85, y(power)], [1010, y(power)]], grid);
    chart.fillText(power.toFixed(2), 20, y(power) + 5);
    const period = short * (long / short) ** (index / 4);
    chart.textAlign = index === 0 ? "left" : index === 4 ? "right" : "center";
    chart.fillText(period.toFixed(period < 25 ? 1 : 0), x(period), 350);
    chart.textAlign = "left";
  }
  chart.fillText("Trial period (days, logarithmic scale)", 415, 377);
  for (const [index, color] of colors.entries()) {
    line(results.map(candidate => [x(candidate.period), y(candidate.powers[index].power)]), color, 2);
    if (sampling.checked) {
      line(results.map(candidate => [x(candidate.period), y(candidate.powers[index].window)]), color, 1, true);
    }
  }
  line(results.map(candidate => [x(candidate.period), y(candidate.shared)]), pale, 1.8);
  if (beat >= short && beat <= long) line([[x(beat), 41], [x(beat), 325]], gold, 1.7);
  line([[x(selected.period), 41], [x(selected.period), 325]], pale, 1);
  const formatPower = value => Number.isFinite(value) ? value.toFixed(3) : "undefined";
  get("ttvp-readout").textContent = selected.period.toFixed(2) + " days · shared " + formatPower(selected.shared) +
    " · " + ids.map((id, i) => id + " fit " + formatPower(selected.powers[i].power) +
      (sampling.checked ? ", window " + formatPower(selected.powers[i].window) : "")).join(" · ") +
    " | Strongest shared fit " + results[peak].period.toFixed(2) + " days in this scan.";
  updateLink();
}

try {
  const [data, wasm] = await Promise.all([fetch("data/trappist-timings.json"), fetch("cadence.wasm")]);
  if (!data.ok || !wasm.ok) throw new Error("The timing archive or period calculator could not load.");
  records = observedResiduals((await data.json()).rows);
  const { instance } = await WebAssembly.instantiate(await wasm.arrayBuffer());
  fitPower = instance.exports.timing_period_power;
  for (const control of [first, second, shortest, longest, weighting]) control.addEventListener("change", run);
  split.addEventListener("change", validateSplit);
  sampling.addEventListener("change", draw);
  cursor.addEventListener("input", draw);
  button.addEventListener("click", () => {
    cursor.value = String(current.peak);
    draw();
  });
  chart.canvas.addEventListener("click", event => {
    if (!current) return;
    const rect = chart.canvas.getBoundingClientRect();
    const fraction = ((event.clientX - rect.left) * chart.canvas.width / rect.width - 85) / 925;
    const period = current.short * (current.long / current.short) ** fraction;
    const index = current.results.reduce((best, candidate, i) => Math.abs(candidate.period - period) <
      Math.abs(current.results[best].period - period) ? i : best, 0);
    cursor.value = String(index);
    draw();
  });
  run();
} catch (error) {
  get("ttvp-status").textContent = error.message;
}
