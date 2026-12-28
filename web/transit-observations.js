import { midpointMatches, observedResiduals, systems } from "./exoplanet-transits-model.js";

const get = id => document.getElementById(id);
const chart = get("ttv-chart").getContext("2d");
const planet = get("ttv-planet");
const epoch = get("ttv-epoch");
const observedMatch = get("ttv-match");
const cutoff = get("ttv-hours");
const cyan = "#a1ded7";
const blue = "#adc4ff";
const gold = "#f5cc91";
const ink = "#e7edee";
const grid = "#506476";
const date = time => time.toFixed(5);
let records = [];
let points = [];
let byCycle = new Map();
let matches = [];
let comparison;

export function observationsBetween(id, from, to) {
  return records.filter(record => record.planet === id && record.time >= from && record.time < to);
}

export async function initializeObservations(searchFullSpan, refresh) {
  try {
    const response = await fetch("data/trappist-timings.json");
    if (!response.ok) throw new Error("The Spitzer timing archive could not load.");
    const { rows } = await response.json();
    records = observedResiduals(rows);
    byCycle = new Map(records.map(record => [record.planet + ":" + record.cycle, record]));
    get("ttv-load").textContent = records.length + " observed midpoints from Spitzer · 2016–2019 · reported 1σ timing errors.";
    planet.replaceChildren(...systems.trappist.planets.map(([id]) => new Option("Planet " + id, id)));
    planet.value = "f";
    planet.addEventListener("change", selectPlanet);
    epoch.addEventListener("change", draw);
    const archive = get("ttv-use-archive");
    archive.disabled = false;
    archive.addEventListener("click", () => searchFullSpan(Math.floor(records[0].time)));
    cutoff.addEventListener("input", refresh);
    observedMatch.addEventListener("change", describeObservedMatch);
    chart.canvas.addEventListener("click", event => {
      const rect = chart.canvas.getBoundingClientRect();
      const fraction = ((event.clientX - rect.left) / rect.width * chart.canvas.width - 80) / 875;
      const target = records[0].time + fraction * (records.at(-1).time - records[0].time);
      epoch.value = String(points.reduce((best, point, index) =>
        Math.abs(point.time - target) < Math.abs(points[best].time - target) ? index : best, 0));
      draw();
    });
    selectPlanet();
    refresh();
  } catch (error) {
    get("ttv-load").textContent = error.message;
  }
}

function selectPlanet() {
  points = records.filter(record => record.planet === planet.value);
  epoch.replaceChildren(...points.map((point, index) => new Option("Epoch " + point.cycle + " · " + date(point.time), index)));
  const largest = points.reduce((best, point, index) => Math.abs(point.minutes) > Math.abs(points[best].minutes) ? index : best, 0);
  epoch.value = String(largest);
  draw();
}

function draw() {
  const from = records[0].time;
  const to = records.at(-1).time;
  const selected = points[Number(epoch.value)];
  const bound = Math.max(5, Math.ceil(Math.max(...points.map(point => Math.abs(point.minutes) + point.sigma * 1440)) / 5) * 5);
  const x = time => 80 + (time - from) / (to - from) * 875;
  const y = minutes => 154 - minutes / bound * 106;
  const line = (x1, y1, x2, y2, color) => {
    chart.strokeStyle = color;
    chart.beginPath();
    chart.moveTo(x1, y1);
    chart.lineTo(x2, y2);
    chart.stroke();
  };
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  chart.font = "15px system-ui";
  chart.fillStyle = ink;
  chart.fillText("Observed minus predicted (minutes)", 80, 28);
  for (let i = -2; i <= 2; i++) {
    const value = i * bound / 2;
    line(80, y(value), 955, y(value), i === 0 ? ink : grid);
    chart.fillText(String(value), 25, y(value) + 5);
    const time = from + (i + 2) / 4 * (to - from);
    chart.textAlign = i === -2 ? "left" : i === 2 ? "right" : "center";
    chart.fillText(time.toFixed(0), x(time), 287);
    chart.textAlign = "left";
  }
  chart.fillText("BJD_TDB", 485, 308);
  for (const point of points) {
    const px = x(point.time);
    const sigma = point.sigma * 1440;
    const color = point === selected ? gold : point.channel === 3.6 ? cyan : blue;
    line(px, y(point.minutes - sigma), px, y(point.minutes + sigma), color);
    line(px - 3, y(point.minutes - sigma), px + 3, y(point.minutes - sigma), color);
    line(px - 3, y(point.minutes + sigma), px + 3, y(point.minutes + sigma), color);
    chart.fillStyle = color;
    chart.beginPath();
    chart.arc(px, y(point.minutes), point === selected ? 5 : 3, 0, 2 * Math.PI);
    chart.fill();
  }
  const offset = (selected.minutes >= 0 ? "+" : "") + selected.minutes.toFixed(2);
  get("ttv-point").textContent = "Planet " + selected.planet + " · epoch " + selected.cycle + " · observed " + date(selected.time) +
    " BJD_TDB · predicted " + date(selected.predicted) + " · residual " + offset + " ± " +
    (selected.sigma * 1440).toFixed(2) + " min · Spitzer " + selected.channel + " μm.";
}

function describeObservedMatch() {
  const match = matches[Number(observedMatch.value)];
  get("ttv-evidence").textContent = match ? ((match.end - match.start) * 1440).toFixed(2) + " minutes between reported midpoints · " +
    match.members.map(record => record.planet + " " + date(record.time) + " ± " + (record.sigma * 1440).toFixed(2) + " min").join(" · ") : "";
}

export function renderObservedSearch(settings) {
  comparison = settings;
  observedMatch.replaceChildren();
  observedMatch.disabled = true;
  get("ttv-evidence").textContent = "";
  if (!records.length || !settings) {
    get("ttv-search").textContent = records.length ? "Select two or more TRAPPIST-1 planets in the main search." : "";
    return;
  }
  const limit = cutoff.valueAsNumber;
  if (!cutoff.checkValidity() || !Number.isFinite(limit)) {
    get("ttv-search").textContent = "Enter an observed midpoint tolerance from 0 to 24 hours.";
    return;
  }
  const { ids, from, to } = settings;
  const series = ids.map(id => observationsBetween(id, from, to));
  matches = midpointMatches(series, from, to, limit / 24).reverse();
  get("ttv-search").textContent = matches.length + " recorded midpoint " + (matches.length === 1 ? "match" : "matches") +
    " within " + limit + " hours. Recorded midpoints in span · " +
    ids.map((id, i) => id + " " + series[i].length).join(" · ") + ". The archive samples selected observations.";
  observedMatch.replaceChildren(...matches.map((match, index) => new Option(date(match.end) + " · " +
    ((match.end - match.start) * 1440).toFixed(1) + " min", index)));
  observedMatch.disabled = !matches.length;
  describeObservedMatch();
}

export function checkObservedEpochs(modelMatch) {
  const output = get("transit-observation-check");
  output.hidden = !records.length || !comparison || !modelMatch;
  if (output.hidden) return;
  const observed = modelMatch.members.map(member => byCycle.get(member.planet + ":" + member.cycle)).filter(Boolean);
  const count = modelMatch.members.length;
  const parts = observed.map(record => record.planet + " epoch " + record.cycle);
  const missing = modelMatch.members.filter(member => !byCycle.has(member.planet + ":" + member.cycle))
    .map(member => member.planet + " epoch " + member.cycle);
  let text = "Spitzer archive coverage for this modeled match · " + observed.length + " of " + count + " epochs recorded.";
  if (parts.length) text += " Recorded " + parts.join(", ") + ".";
  if (missing.length) text += " Missing " + missing.join(", ") + ".";
  if (observed.length === count) {
    const times = observed.map(record => record.time);
    const span = Math.max(...times) - Math.min(...times);
    text += " Reported midpoints span " + (span * 1440).toFixed(2) + " minutes.";
  }
  output.textContent = text;
}
