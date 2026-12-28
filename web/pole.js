import { terminations } from "./termination-ages.js";

const get = id => document.getElementById(id);
const source = get("orbit-source");
const load = get("load-orbit");
const file = get("orbit-data");
const status = get("pole-status");
const span = get("orbit-span");
const age = get("orbit-age");
const play = get("play-pole");
const glacialWindows = get("glacial-windows");
const comparableWindows = get("comparable-windows");
const fullTerminations = terminations.filter(([name]) => !name.endsWith("*"));
const benchmarks = [
  { target: "tahiti-range", younger: 14.31, older: 14.65 },
  { target: "termination-range", younger: 138.5, older: 143.5 },
];
const j2000Offset = 0.05;
const teal = "#a1ded7", gold = "#f5cc91", ink = "#e7edee", grid = "#506476";
const radiansToDegrees = angle => angle * 180 / Math.PI;
let samples = [];
let animation, startTime, startAge;

async function readModel() {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error("The Rust model could not load.");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  return instance.exports;
}

function decode(text, wasm) {
  const lines = text.trimStart().split(/\r?\n/, 3001);
  if (lines.length !== 3001) throw new Error("Use the La2010 1 kyr orbital-element file through at least 3,000 kyr.");
  return lines.map((line, index) => {
    const columns = line.trim().split(/\s+/).map(Number);
    const [time, , , , , q, p] = columns;
    if (columns.length !== 7 || time !== -index || !columns.every(Number.isFinite) || Math.hypot(q, p) >= 1) {
      throw new Error("Expected seven La2010 columns and consecutive 1 kyr samples starting at J2000.");
    }
    return {
      inclination: radiansToDegrees(wasm.orbital_inclination(q, p)),
      node: radiansToDegrees(wasm.ascending_node(q, p)),
      x: wasm.orbital_pole_component(q, p, 0),
      y: wasm.orbital_pole_component(q, p, 1),
    };
  });
}

function canvas(id) {
  const element = get(id);
  const ctx = element.getContext("2d");
  ctx.clearRect(0, 0, element.width, element.height);
  ctx.font = "15px system-ui";
  ctx.lineWidth = 1;
  ctx.fillStyle = ink;
  return ctx;
}

function path(ctx, points, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}

function dot(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();
}

function updateBenchmarkRanges() {
  function interpolate(age) {
    const start = Math.floor(age);
    const first = samples[start].inclination;
    return first + (age - start) * (samples[start + 1].inclination - first);
  }
  function range(younger, older) {
    const start = younger + j2000Offset;
    const end = older + j2000Offset;
    const values = [interpolate(start), interpolate(end)];
    for (let i = Math.ceil(start); i <= Math.floor(end); i++) values.push(samples[i].inclination);
    return Math.min(...values).toFixed(3) + "°–" + Math.max(...values).toFixed(3) + "°";
  }
  for (const { target, younger, older } of benchmarks) get(target).textContent = range(younger, older);
  const rows = fullTerminations.map(([name, onset, younger, older]) => {
    const row = document.createElement("tr");
    for (const value of [name, `${onset.toFixed(1)} [${younger.toFixed(1)}–${older.toFixed(1)}]`, range(younger, older)]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  get("comparable-rows").replaceChildren(...rows);
}

function render() {
  const index = age.valueAsNumber;
  const limit = Number(span.value);
  const series = samples.slice(0, limit + 1);
  const selected = samples[index];
  get("orbit-date").textContent = index + " kyr";
  const node = Number.isFinite(selected.node) ? selected.node.toFixed(2) + "°" : "undefined at zero inclination";
  get("pole-values").textContent = "Inclination " + selected.inclination.toFixed(3) + "° · Ascending node " + node;

  const pole = canvas("pole-path");
  const extent = Math.max(0.01, ...series.map(point => Math.hypot(point.x, point.y)));
  const px = value => 210 + 110 * value / extent;
  const py = value => 150 - 110 * value / extent;
  path(pole, [[82, 150], [338, 150]], grid);
  path(pole, [[210, 24], [210, 276]], grid);
  pole.fillText("+X", 344, 155);
  pole.fillText("+Y", 220, 28);
  path(pole, series.map(point => [px(point.x), py(point.y)]), teal);
  dot(pole, px(selected.x), py(selected.y));

  const trace = canvas("pole-trace");
  const maximum = Math.max(1, Math.ceil(Math.max(...series.map(point => point.inclination))));
  const tx = value => 50 + 467 * value / limit;
  const ty = value => 246 - 213 * value / maximum;
  function drawWindows(windows, color) {
    trace.fillStyle = color;
    for (const { younger, older } of windows) {
      const from = younger + j2000Offset;
      const to = Math.min(limit, older + j2000Offset);
      if (from <= to) trace.fillRect(tx(from), 29, Math.max(1, tx(to) - tx(from)), 219);
    }
  }
  if (glacialWindows.checked) drawWindows(benchmarks, "#f5cc9144");
  if (comparableWindows.checked) {
    drawWindows(fullTerminations.map(([, , younger, older]) => ({ younger, older })), "#82aaff66");
  }
  trace.fillStyle = ink;
  for (let value = 0; value <= maximum; value++) {
    path(trace, [[tx(0), ty(value)], [tx(limit), ty(value)]], grid);
    trace.fillText(value + "°", 16, ty(value) + 5);
  }
  trace.fillText("0", tx(0), 274);
  trace.fillText(limit + " kyr", tx(limit) - 34, 274);
  path(trace, series.map((point, i) => [tx(i), ty(point.inclination)]), teal);
  path(trace, [[tx(index), 29], [tx(index), 248]], gold);
  dot(trace, tx(index), ty(selected.inclination));
}

function stop() {
  cancelAnimationFrame(animation);
  animation = undefined;
  startTime = undefined;
  play.textContent = "Play backward";
}

function tick(now) {
  startTime ??= now;
  const limit = Number(span.value);
  const index = Math.min(limit, Math.round(startAge + (now - startTime) * limit / 18000));
  age.value = index;
  render();
  if (index === limit) stop();
  else animation = requestAnimationFrame(tick);
}

async function openData(read, label) {
  stop();
  load.disabled = file.disabled = true;
  status.textContent = "Loading orbital elements…";
  try {
    const [text, wasm] = await Promise.all([read(), readModel()]);
    samples = decode(text, wasm);
    age.value = 0;
    for (const control of [span, age, play]) control.disabled = false;
    get("pole-plots").hidden = false;
    render();
    updateBenchmarkRanges();
    status.textContent = label + " · 3,001 samples at 1 kyr spacing.";
  } catch (error) {
    status.textContent = error.message;
    if (samples.length) status.textContent += " The previous data remain displayed.";
  } finally {
    load.disabled = file.disabled = false;
  }
}

load.addEventListener("click", () => openData(async () => {
  try {
    const response = await fetch(source.href, { headers: { Range: "bytes=0-300000" } });
    if (!response.ok) throw new Error();
    return await response.text();
  } catch {
    throw new Error("Could not load from IMCCE. Download the original file and open it directly.");
  }
}, "La2010a from IMCCE"));
file.addEventListener("change", () => {
  const selected = file.files[0];
  if (selected) return openData(() => selected.text(), selected.name);
});
span.addEventListener("change", () => {
  stop();
  age.max = span.value;
  render();
});
age.addEventListener("input", () => { stop(); render(); });
glacialWindows.addEventListener("change", () => { if (samples.length) render(); });
comparableWindows.addEventListener("change", () => { if (samples.length) render(); });
play.addEventListener("click", () => {
  if (animation !== undefined) { stop(); return; }
  startAge = age.valueAsNumber >= Number(span.value) ? 0 : age.valueAsNumber;
  play.textContent = "Pause";
  animation = requestAnimationFrame(tick);
});
