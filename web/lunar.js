import { showMonths } from "./ancient-month.js";
import { installLunarHistory } from "./lunar-history.js";
import { showPairs } from "./lunation.js";

const get = id => document.getElementById(id);
const year = get("lunar-year");
const play = get("play-lunar");
const saros = get("saros-step");
const eclipseLongitudes = [-104.1, 137.3, 20.9, -93.7];
const jumps = document.querySelectorAll("[data-year]");
const degrees = angle => angle * 180 / Math.PI;
const ink = "#e7edee";
const gold = "#f5cc91";
const blue = "#82aaff";
const teal = "#a1ded7";
let model;
let animation;
let previous;
let position;

function context(id) {
  const canvas = get(id);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 2;
  ctx.font = "16px system-ui";
  ctx.fillStyle = ink;
  return ctx;
}

function circle(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
}

function drawNodes(angle) {
  const ctx = context("nodes");
  const x = 220, y = 140, radius = 94;
  const dx = radius * Math.cos(angle);
  const dy = -radius * Math.sin(angle);
  circle(ctx, x, y, radius);
  ctx.strokeStyle = teal;
  ctx.stroke();
  ctx.fillText("Ecliptic · viewed from the north", 18, 25);
  ctx.beginPath();
  ctx.moveTo(x + dx, y + dy);
  ctx.lineTo(x - dx, y - dy);
  ctx.strokeStyle = "#506476";
  ctx.stroke();
  for (const [px, py, color, size] of [
    [x + dx, y + dy, gold, 8], [x - dx, y - dy, blue, 8], [x, y, ink, 13],
  ]) {
    circle(ctx, px, py, size);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function drawDeclination(t) {
  const ctx = context("declination");
  const x = value => 56 + 403 * value / 18.6;
  const y = value => 227 - 17 * (value - 18);
  for (const value of [18, 23, 29]) {
    ctx.fillText(value + "°", 15, y(value) + 5);
    ctx.beginPath();
    ctx.moveTo(x(0), y(value));
    ctx.lineTo(x(18.6), y(value));
    ctx.strokeStyle = "#506476";
    ctx.stroke();
  }
  ctx.fillText("0", x(0), 258);
  ctx.fillText("9.3", x(9.3) - 12, 258);
  ctx.fillText("18.6 years", x(18.6) - 38, 258);
  ctx.beginPath();
  for (let index = 0; index <= 186; index++) {
    const sample = index / 10;
    ctx.lineTo(x(sample), y(degrees(model.lunar_equatorial_inclination(sample))));
  }
  ctx.strokeStyle = teal;
  ctx.stroke();
  circle(ctx, x(t), y(degrees(model.lunar_equatorial_inclination(t))), 6);
  ctx.fillStyle = gold;
  ctx.fill();
}

function drawApsis(t, node) {
  const ctx = context("lunar-apsis");
  const apsis = model.lunar_apsis(t);
  const x = 220, y = 140;
  const ux = Math.cos(apsis), uy = -Math.sin(apsis);
  const major = 112, eccentricity = 0.32;
  ctx.beginPath();
  ctx.ellipse(x - major * eccentricity * ux, y - major * eccentricity * uy,
    major, major * Math.sqrt(1 - eccentricity ** 2), -apsis, 0, Math.PI * 2);
  ctx.strokeStyle = teal;
  ctx.stroke();
  const dx = 136 * Math.cos(node), dy = -136 * Math.sin(node);
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.strokeStyle = blue;
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, x, y, 9);
  ctx.fill();
  circle(ctx, x + major * (1 - eccentricity) * ux, y + major * (1 - eccentricity) * uy, 6);
  ctx.fillStyle = gold;
  ctx.fill();
}

function drawNutation(t) {
  const ctx = context("nutation");
  const x = year => 56 + 403 * year / 18.6;
  const y = arcseconds => 128 - 5 * arcseconds;
  ctx.fillText("+18″", 8, y(18) + 5);
  ctx.fillText("−18″", 8, y(-18) + 5);
  ctx.fillText("0", x(0), 258);
  ctx.fillText("9.3", x(9.3) - 12, 258);
  ctx.fillText("18.6 years", x(18.6) - 38, 258);
  for (const [term, color] of [[0, gold], [1, blue]]) {
    ctx.beginPath();
    for (let i = 0; i <= 186; i++) {
      const year = i / 10;
      ctx.lineTo(x(year), y(model.nodal_nutation(year, term)));
    }
    ctx.strokeStyle = color;
    ctx.stroke();
    circle(ctx, x(t), y(model.nodal_nutation(t, term)), 5);
    ctx.fillStyle = color;
    ctx.fill();
  }
  get("nutation-values").textContent = `Longitude ${model.nodal_nutation(t, 0).toFixed(1)}″ · Obliquity ${model.nodal_nutation(t, 1).toFixed(1)}″`;
}

function drawSaros() {
  const step = Number(saros.value);
  const ctx = context("saros-longitude");
  const x = longitude => 52 + 656 * (longitude + 180) / 360;
  ctx.beginPath();
  ctx.moveTo(x(-180), 55);
  ctx.lineTo(x(180), 55);
  ctx.strokeStyle = teal;
  ctx.stroke();
  for (const [longitude, label] of [[-180, "180° W"], [0, "0°"], [180, "180° E"]]) {
    ctx.fillText(label, x(longitude) - 22, 92);
  }
  eclipseLongitudes.forEach((longitude, i) => {
    circle(ctx, x(longitude), 55, i === step ? 8 : 4);
    ctx.fillStyle = i === step ? gold : blue;
    ctx.fill();
    ctx.fillText(saros.options[i].text.slice(0, 4), x(longitude) - 18, 32);
  });
  const longitude = eclipseLongitudes[step];
  get("saros-location").textContent = "Longitude at greatest eclipse · " + Math.abs(longitude) + (longitude < 0 ? "° W" : "° E");
  get("saros-offsets").textContent = `After ${step} Saros intervals in the mean-period model: Earth has rotated an extra ${(model.saros_clock_offset(step, 0) * 15 % 360).toFixed(1)}° (modulo 360°). The node and perigee month multiples differ from the phase multiple by ${model.saros_clock_offset(step, 1).toFixed(2)} and ${model.saros_clock_offset(step, 2).toFixed(2)} hours.`;
}

function render() {
  const t = year.valueAsNumber;
  const node = model.lunar_node(t);
  const longitude = (Math.round(degrees(node) * 10) % 3600) / 10;
  const limit = degrees(model.lunar_equatorial_inclination(t));
  get("lunar-time").textContent = t.toFixed(2) + " years";
  get("node-longitude").textContent = "Ascending node · " + longitude.toFixed(1) + "° from the starting direction";
  get("declination-limit").textContent = "Monthly range · " + limit.toFixed(1) + "° south to " + limit.toFixed(1) + "° north";
  drawNodes(node);
  drawDeclination(t);
  drawApsis(t, node);
  drawNutation(t);
}

function pause() {
  cancelAnimationFrame(animation);
  animation = undefined;
  previous = undefined;
  play.textContent = "Play";
}

function tick(now) {
  position += previous === undefined ? 0 : Math.min(now - previous, 100) / 800;
  previous = now;
  year.value = Math.min(18.6, position);
  render();
  if (position >= 18.6) pause();
  else animation = requestAnimationFrame(tick);
}

try {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error("WASM download failed");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  render();
  drawSaros();
  year.disabled = play.disabled = saros.disabled = false;
  saros.addEventListener("change", drawSaros);
  get("lunar-status").textContent = "Drag the slider or play one cycle.";
  year.addEventListener("input", () => { pause(); render(); });
  for (const button of jumps) {
    button.disabled = false;
    button.addEventListener("click", () => {
      pause();
      year.value = button.dataset.year;
      render();
    });
  }
  play.addEventListener("click", () => {
    if (animation !== undefined) { pause(); return; }
    position = year.valueAsNumber >= 18.6 ? 0 : year.valueAsNumber;
    play.textContent = "Pause";
    animation = requestAnimationFrame(tick);
  });
} catch (error) {
  get("lunar-status").textContent = "The Rust model could not load. See the lunar guide for the geometry.";
  console.error(error);
}

try {
  if (!model) throw new Error("No lunar model");
  showMonths(model);
  installLunarHistory(model);
} catch {
  get("month-error").textContent = "The month calculation is unavailable. The guide includes the estimates and equations.";
  get("history-status").textContent = "The lunar model is unavailable. See the guide for the worked examples.";
}

try {
  if (!model) throw new Error("No lunar model");
  showPairs(model);
} catch {
  get("pair-demo").hidden = true;
  get("pair-error").textContent = "The paired model is unavailable. The guide gives the values and assumptions.";
}
