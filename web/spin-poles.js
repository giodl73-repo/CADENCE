import { poleAt, thresholdWindows } from "./spin-pole-model.js";

const get = id => document.getElementById(id);
const fields = ["first", "second", "third", "mode", "limit", "year"];
const planetsFields = fields.slice(0, 3);
const year = get("spin-year");
const latest = get("spin-latest");
const summary = get("spin-summary");
const dial = get("spin-dial").getContext("2d");
const chart = get("spin-history").getContext("2d");
const colors = ["#9be0d6", "#a6bfff", "#edbdf2"];
const gold = "#f5cc91";
const ink = "#e7edee";
const grid = "#506476";
const start = 1950;
const end = 2050;
const x = time => 58 + (time - start) * 555 / (end - start);
const query = new URLSearchParams(location.search);
const sampleCount = Math.ceil((end - start) * 365.25);
let models;
let separation;
let current;

function line(context, points, color, width = 1) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  for (const [px, py] of points) context.lineTo(px, py);
  context.stroke();
}

function measure(planets, pairs, time, axes) {
  const poles = planets.map(planet => poleAt(models[planet], time));
  const gaps = pairs.map(([i, j]) => {
    const a = poles[i];
    const b = poles[j];
    const degrees = separation(a.ra / 15, a.dec, b.ra / 15, b.dec);
    return axes ? Math.min(degrees, 180 - degrees) : degrees;
  });
  return { poles, gaps, widest: Math.max(...gaps) };
}

function render() {
  const planets = planetsFields.map(id => get("spin-" + id).value).filter(Boolean);
  const limitControl = get("spin-limit");
  const limit = limitControl.valueAsNumber;
  current = undefined;
  latest.disabled = true;
  get("spin-windows").textContent = "";
  get("spin-readout").textContent = "";
  for (const context of [chart, dial]) context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  if (planets.length < 2 || new Set(planets).size !== planets.length) {
    summary.textContent = "Choose two or three distinct planets.";
    return;
  }
  if (!limitControl.checkValidity() || !Number.isFinite(limit)) {
    summary.textContent = "Enter a cutoff between 0° and 90°.";
    return;
  }
  const axes = get("spin-mode").value === "axis";
  const pairs = planets.flatMap((_, i) => planets.slice(i + 1).map((_, offset) => [i, i + offset + 1]));
  const at = time => measure(planets, pairs, time, axes);
  const sampled = Array.from({ length: sampleCount + 1 }, (_, index) => {
    const time = start + index * (end - start) / sampleCount;
    const { gaps, widest } = at(time);
    return { time, gaps, widest };
  });
  const windows = thresholdWindows(sampled.map(sample => [sample.time, sample.widest]), limit, time => at(time).widest);
  const closest = sampled.reduce((best, sample) => sample.widest < best.widest ? sample : best);
  const minimum = sampled.reduce((bound, sample) => Math.min(bound, ...sample.gaps), limit);
  const maximum = sampled.reduce((bound, sample) => Math.max(bound, sample.widest), limit);
  const margin = Math.max(0.01, (maximum - minimum) * 0.12);
  const floor = Math.max(0, minimum - margin);
  const ceiling = maximum + margin;
  const trace = sampled.filter((_, index) => index % 32 === 0 || index === sampled.length - 1);
  current = { planets, pairs, limit, trace, windows, at, floor, ceiling };
  latest.disabled = !windows.length;
  summary.textContent = windows.length ? windows.length + (windows.length === 1 ? " matching window" : " matching windows") +
    " in the 1950–2050 scan." : "No alignment detected at this cutoff in the 1950–2050 scan.";
  const intervals = windows.slice().reverse().slice(0, 8).map(([from, to]) => from.toFixed(3) + " to " + to.toFixed(3));
  get("spin-windows").textContent = (intervals.length ? "Latest windows · " + intervals.join(" · ") + ". " : "") +
    "Smallest sampled widest gap " + closest.widest.toFixed(3) + "° at " + closest.time.toFixed(3) + ".";
  draw(year.valueAsNumber);
}

function draw(time) {
  if (!current) return;
  const { planets, pairs, limit, trace, windows, at, floor, ceiling } = current;
  const { poles, gaps, widest } = at(time);
  const params = new URLSearchParams(fields.map(field => [field, get("spin-" + field).value]));
  params.set("year", String(time));
  get("spin-share").href = "spin-poles.html?" + params;
  const y = value => 324 - (value - floor) / (ceiling - floor) * 279;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  chart.font = "15px system-ui";
  chart.fillStyle = "#f5cc9133";
  for (const [from, to] of windows) chart.fillRect(x(from), 45, Math.max(1, x(to) - x(from)), 279);
  chart.fillStyle = ink;
  chart.fillText("Pole separation (°)", 58, 27);
  for (let index = 0; index <= 4; index++) {
    const value = floor + (ceiling - floor) * index / 4;
    line(chart, [[58, y(value)], [613, y(value)]], grid);
    chart.fillText(value.toFixed(ceiling - floor < 1 ? 3 : 1), 5, y(value) + 5);
    const tick = start + index * 25;
    chart.textAlign = index === 0 ? "left" : index === 4 ? "right" : "center";
    chart.fillText(String(tick), x(tick), 349);
    chart.textAlign = "left";
  }
  for (const [index, [a, b]] of pairs.entries()) {
    line(chart, trace.map(sample => [x(sample.time), y(sample.gaps[index])]), colors[index], 2);
    chart.fillStyle = colors[index];
    chart.fillText(planets[a] + "–" + planets[b], 55 + index * 175, 374);
  }
  line(chart, [[58, y(limit)], [613, y(limit)]], gold, 1.5);
  line(chart, [[x(time), 45], [x(time), 324]], ink);
  chart.fillStyle = ink;
  dial.clearRect(0, 0, dial.canvas.width, dial.canvas.height);
  dial.font = "15px system-ui";
  dial.fillStyle = ink;
  const extent = Math.max(30, Math.ceil(Math.max(...poles.map(pole => 90 - pole.dec)) / 30) * 30);
  for (let ring = 1; ring <= 3; ring++) {
    dial.strokeStyle = grid;
    dial.beginPath();
    dial.arc(245, 189, ring * 44, 0, 2 * Math.PI);
    dial.stroke();
    dial.fillText((extent * ring / 3).toFixed(0) + "°", 251, 189 + ring * 44);
  }
  dial.fillText("RA 0h", 225, 38);
  dial.fillText("RA 6h", 386, 195);
  dial.fillText("RA 12h", 211, 348);
  dial.fillText("RA 18h", 52, 195);
  const coordinates = poles.map(({ ra, dec }, index) => {
    const radius = (90 - dec) / extent * 132;
    const angle = ra * Math.PI / 180;
    const px = 245 + radius * Math.sin(angle);
    const py = 189 - radius * Math.cos(angle);
    dial.fillStyle = colors[index];
    dial.beginPath();
    dial.arc(px, py, 5, 0, 2 * Math.PI);
    dial.fill();
    dial.fillText(planets[index], 40 + index * 145, 378);
    return planets[index] + " RA " + ra.toFixed(3) + "°, declination " + dec.toFixed(3) + "°";
  });
  const pairText = pairs.map(([a, b], index) => planets[a] + "–" + planets[b] + " " + gaps[index].toFixed(3) + "°");
  get("spin-readout").textContent = time.toFixed(3) + " · " + coordinates.join(" · ") + " | " + pairText.join(" · ") +
    (widest <= limit + 1e-10 ? " · all pairs within cutoff." : " · widest gap exceeds cutoff.");
}

try {
  const [dataResponse, wasmResponse] = await Promise.all([fetch("data/spin-poles.json"), fetch("cadence.wasm")]);
  if (!dataResponse.ok || !wasmResponse.ok) throw new Error("The orientation data or angular calculator could not load.");
  ({ models } = await dataResponse.json());
  const { instance } = await WebAssembly.instantiate(await wasmResponse.arrayBuffer());
  separation = instance.exports.sky_separation;
  for (const [index, id] of planetsFields.entries()) {
    const select = get("spin-" + id);
    select.replaceChildren(...(index === 2 ? [new Option("None", "")] : []), ...Object.keys(models).map(name => new Option(name, name)));
    select.value = ["Earth", "Saturn", ""][index];
  }
  for (const field of fields) {
    const control = get("spin-" + field);
    if (query.has(field)) control.value = query.get(field);
    control.addEventListener("input", field === "year" ? () => draw(year.valueAsNumber) : render);
  }
  latest.addEventListener("click", () => {
    const time = current.windows.at(-1)[1];
    year.value = String(time);
    draw(time);
  });
  chart.canvas.addEventListener("click", event => {
    const rect = chart.canvas.getBoundingClientRect();
    const clicked = (event.clientX - rect.left) / rect.width * chart.canvas.width;
    year.value = String(start + (clicked - 58) / 555 * (end - start));
    draw(year.valueAsNumber);
  });
  render();
  const requested = query.has("year") ? Number(query.get("year")) : NaN;
  if (requested >= start && requested <= end) draw(requested);
} catch (error) {
  summary.textContent = error.message;
}
