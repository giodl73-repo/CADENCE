import { alignmentWindows, direction, elements, gap, maximumYear, minimumYear, obliquity,
  orbitalVector, vectorCoordinates, vectorGap, wrap } from "./planet-precession-model.js";
import { poleAt, thresholdWindows } from "./spin-pole-model.js";

const get = id => document.getElementById(id);
const fields = ["first", "second", "third", "mode", "tolerance", "year"];
const planetFields = fields.slice(0, 3);
const yearField = get("precession-year");
const summary = get("precession-summary");
const jump = get("precession-jump");
const dial = get("precession-dial").getContext("2d");
const chart = get("precession-history").getContext("2d");
const colors = ["#9be0d6", "#a6bfff", "#edbdf2"];
const gold = "#f5cc91";
const ink = "#e7edee";
const grid = "#506476";
const yearLabel = year => year < 1 ? Math.round(1 - year) + " BCE" : Math.round(year) + " CE";
const x = year => 55 + (year - minimumYear) * 558 / (maximumYear - minimumYear);
let current;
let spinModels;

for (const [index, id] of planetFields.entries()) {
  const control = get("precession-" + id);
  if (index === 2) control.add(new Option("None", ""));
  for (const planet of Object.keys(elements)) control.add(new Option(planet === "Earth" ? "Earth–Moon barycenter" : planet, planet));
  control.value = ["Mercury", "Saturn", ""][index];
}
const query = new URLSearchParams(location.search);
for (const field of fields) {
  const control = get("precession-" + field);
  if (query.has(field)) control.value = query.get(field);
  if (field !== "year") control.addEventListener("input", render);
}

function path(context, points, color, width = 1) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  for (const [px, py] of points) context.lineTo(px, py);
  context.stroke();
}

function render(year = yearField.valueAsNumber) {
  const selectedYear = typeof year === "number" ? year : yearField.valueAsNumber;
  const planets = planetFields.map(field => get("precession-" + field).value).filter(Boolean);
  const mode = get("precession-mode").value;
  const limitField = get("precession-tolerance");
  const limit = limitField.valueAsNumber;
  current = undefined;
  jump.disabled = true;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  dial.clearRect(0, 0, dial.canvas.width, dial.canvas.height);
  get("precession-position").textContent = "";
  get("precession-windows").textContent = "";
  get("precession-obliquity").hidden = true;
  if (planets.length < 2 || new Set(planets).size !== planets.length) {
    summary.textContent = "Choose two or three distinct planets.";
    return;
  }
  if (!limitField.checkValidity() || !Number.isFinite(limit) || !["apsis", "axis", "node", "plane", "peri3d"].includes(mode)) {
    summary.textContent = "Choose a comparison and enter a tolerance from 0° to 45°.";
    return;
  }
  const kind = mode === "node" ? "node" : "apsis";
  const period = mode === "axis" ? 180 : 360;
  const angles = planets.map(planet => elements[planet][kind]);
  const threeD = mode === "plane" || mode === "peri3d";
  const pairs = [];
  for (const [index, planet] of planets.entries()) {
    for (let other = index + 1; other < planets.length; other++) {
      pairs.push({ label: planet + "–" + planets[other], a: index, b: other });
    }
  }
  const vectors = time => planets.map(planet => orbitalVector(elements[planet], time, mode === "plane"));
  const gapsAt = time => {
    if (!threeD) return pairs.map(({ a, b }) => gap(direction(angles[a], time), direction(angles[b], time), period));
    const directions = vectors(time);
    return pairs.map(({ a, b }) => vectorGap(directions[a], directions[b]));
  };
  const widest = time => Math.max(...gapsAt(time));
  const windows = threeD ? thresholdWindows(Array.from({ length: (maximumYear - minimumYear) * 4 + 1 }, (_, index) => {
    const time = minimumYear + index / 4;
    return [time, widest(time)];
  }), limit, widest) : alignmentWindows(angles, period, limit, minimumYear, maximumYear);
  current = { planets, angles, windows, pairs, period, limit, mode, threeD, vectors, gapsAt };
  jump.disabled = !windows.length;
  summary.textContent = windows.length ? windows.length + (windows.length === 1 ? " matching interval" : " matching intervals") +
    " in the fitted model. " + (mode === "axis" ? "Opposite perihelia count as the same axis." : "Every selected pair meets the angular tolerance.") :
    (threeD ? "No alignment detected in the sampled interval at this tolerance." : "No alignment in the supported interval at this tolerance.");
  get("precession-windows").textContent = windows.slice().reverse().map(([start, end]) =>
    start === end ? yearLabel(start) : yearLabel(start) + " to " + yearLabel(end)).join(" · ");
  draw(selectedYear);
}

function draw(year) {
  if (!current) return;
  const { planets, angles, pairs, period, limit, windows, mode, threeD, vectors, gapsAt } = current;
  const params = new URLSearchParams(fields.map(field => [field, get("precession-" + field).value]));
  params.set("year", String(year));
  get("precession-link").href = "planet-precessions.html?" + params;
  const series = Array.from({ length: 241 }, (_, index) => {
    const time = minimumYear + index * (maximumYear - minimumYear) / 240;
    return { time, gaps: gapsAt(time) };
  });
  const ceiling = Math.max(1, limit, ...series.flatMap(sample => sample.gaps)) * 1.12;
  const y = value => 304 - value / ceiling * 269;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  chart.font = "14px system-ui";
  chart.fillStyle = "#f5cc9136";
  for (const [first, last] of windows) chart.fillRect(x(first), 35, Math.max(2, x(last) - x(first)), 269);
  chart.fillStyle = ink;
  chart.fillText("Pair separation (°)", 56, 24);
  for (let index = 0; index <= 4; index++) {
    const value = index * ceiling / 4;
    path(chart, [[55, y(value)], [613, y(value)]], grid);
    chart.fillText(value.toFixed(1), 7, y(value) + 4);
    const time = minimumYear + index * (maximumYear - minimumYear) / 4;
    chart.textAlign = index === 0 ? "left" : index === 4 ? "right" : "center";
    chart.fillText(yearLabel(time), x(time), 329);
    chart.textAlign = "left";
  }
  pairs.forEach((pair, index) => {
    path(chart, series.map(sample => [x(sample.time), y(sample.gaps[index])]), colors[index], 2);
    chart.fillStyle = colors[index];
    chart.fillText(pair.label, 55 + index * 172, 352);
  });
  path(chart, [[55, y(limit)], [613, y(limit)]], gold, 1.5);
  path(chart, [[x(year), 35], [x(year), 304]], ink);
  dial.clearRect(0, 0, dial.canvas.width, dial.canvas.height);
  dial.font = "15px system-ui";
  dial.fillStyle = ink;
  if (mode === "plane") {
    dial.fillText("J2000 ecliptic pole at center", 147, 29);
    for (const tilt of [3, 6, 9]) {
      dial.strokeStyle = grid;
      dial.beginPath();
      dial.arc(245, 181, tilt * 14, 0, 2 * Math.PI);
      dial.stroke();
      dial.fillText(tilt + "°", 251, 181 + tilt * 14);
    }
  } else {
    dial.fillText("0°", 237, 34);
    dial.fillText("90°", 386, 186);
    dial.fillText("180°", 229, 330);
    dial.fillText("270°", 66, 186);
    dial.strokeStyle = grid;
    dial.beginPath();
    dial.arc(245, 181, 127, 0, 2 * Math.PI);
    dial.stroke();
  }
  const coordinates = threeD ? vectors(year).map(vectorCoordinates) : [];
  const positions = angles.map((angle, index) => {
    const degrees = threeD ? coordinates[index].longitude : wrap(direction(angle, year));
    const radians = degrees * Math.PI / 180;
    const radius = mode === "plane" ? (90 - coordinates[index].latitude) * 14 : 125;
    const radial = [Math.sin(radians) * radius, -Math.cos(radians) * radius];
    const end = [245 + radial[0], 181 + radial[1]];
    const start = period === 180 ? [245 - radial[0], 181 - radial[1]] : [245, 181];
    path(dial, [start, end], colors[index], 2.5);
    dial.fillStyle = colors[index];
    dial.beginPath();
    dial.arc(...end, 5, 0, 2 * Math.PI);
    dial.fill();
    dial.fillText(planets[index], 49 + index * 130, 353);
    if (mode === "plane") return planets[index] + " orbit tilted " + (90 - coordinates[index].latitude).toFixed(3) + "° from the ecliptic";
    if (mode === "peri3d") return planets[index] + " perihelion at " + degrees.toFixed(2) + "° lon, " + coordinates[index].latitude.toFixed(2) + "° lat";
    return planets[index] + " " + degrees.toFixed(2) + "° (" + (angle[1] >= 0 ? "+" : "") + angle[1].toFixed(3) + "°/century)";
  });
  const gaps = gapsAt(year);
  const meets = gaps.every(distance => distance <= limit + 1e-9);
  get("precession-position").textContent = yearLabel(year) + " · " + positions.join(" · ") + " · widest orientation gap " +
    Math.max(...gaps).toFixed(3) + "° · " + (meets ? "within tolerance" : "outside tolerance");
  const tiltReadout = get("precession-obliquity");
  tiltReadout.hidden = mode !== "plane" || year < 1950 || year > 2050 || !spinModels;
  if (!tiltReadout.hidden) {
    const tilts = planets.map(planet => {
      const tilt = obliquity(orbitalVector(elements[planet], year, true), poleAt(spinModels[planet], year),
        planet === "Venus" || planet === "Uranus");
      return planet + " " + tilt.toFixed(2) + "°";
    });
    tiltReadout.textContent = "Spin-axis tilt relative to each orbit · " + tilts.join(" · ");
  }
}

yearField.addEventListener("input", () => draw(yearField.valueAsNumber));
jump.addEventListener("click", () => {
  const last = current.windows.at(-1)[1];
  yearField.value = String(last);
  draw(last);
});
chart.canvas.addEventListener("click", event => {
  const rect = chart.canvas.getBoundingClientRect();
  const position = (event.clientX - rect.left) / rect.width * chart.canvas.width;
  yearField.value = String(minimumYear + (position - 55) / 558 * (maximumYear - minimumYear));
  draw(yearField.valueAsNumber);
});
const linkedYear = query.has("year") ? Number(query.get("year")) : NaN;
render(Number.isFinite(linkedYear) && linkedYear >= minimumYear && linkedYear <= maximumYear
  ? linkedYear : yearField.valueAsNumber);
fetch("data/spin-poles.json").then(response => response.ok ? response.json() : null).then(data => {
  if (!data) return;
  spinModels = data.models;
  if (current?.mode === "plane") draw(Number(new URL(get("precession-link").href).searchParams.get("year")));
}).catch(() => {});
