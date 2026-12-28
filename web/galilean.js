import { analyzeMoons, dayMs, galileanRange, innerGap, moonNames, moonPairs, moonState, pairName, phaseAngle } from "./galilean-model.js";

const get = id => document.getElementById(id);
const fields = ["start", "span", "outer", "pair", "cutoff"];
const clock = get("galilean-clock");
const play = get("galilean-play");
const colors = ["#f5cc91", "#a1ded7", "#a6bfff", "#edbdf2"];
const ink = "#e7edee";
const grid = "#506476";
const orbit = get("galilean-orbits").getContext("2d");
const phase = get("galilean-phase").getContext("2d");
const query = new URLSearchParams(location.search);
let data;
let animation;
let phasePoints;
let closestTriple;

for (const [index, pair] of moonPairs.entries()) {
  get("galilean-pair").add(new Option(pairName(pair).replace(" jovicentric conjunction", ""), index));
}
for (const id of fields) {
  const field = get("galilean-" + id);
  const value = query.get(id);
  if (value !== null && (!field.options || [...field.options].some(option => option.value === value))) field.value = value;
}

const stamp = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");
const angle = value => value.toFixed(2) + "°";

function path(context, points, color, width = 1) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index) context.lineTo(x, y);
    else context.moveTo(x, y);
  }
  context.stroke();
}

function updatePhase() {
  if (!data) return;
  const outer = Number(get("galilean-outer").value);
  phasePoints = data.samples.map(sample => ({ time: sample.time, angle: phaseAngle(sample.state, outer) }));
  const bounds = phasePoints.reduce(([low, high], sample) => [Math.min(low, sample.angle), Math.max(high, sample.angle)], [360, 0]);
  get("galilean-status").textContent = (outer === 2 ? "Laplace angle " : "Callisto substitution ") +
    angle(bounds[0]) + "–" + angle(bounds[1]) + " over the sampled span.";
  draw();
  updateLinks();
}

function updateLinks() {
  if (!data) return;
  const share = new URLSearchParams(fields.map(id => [id, get("galilean-" + id).value]));
  get("galilean-share").href = "galilean.html?" + share;
  const target = new URLSearchParams({
    galilean: get("galilean-start").value,
    galileanDays: get("galilean-span").value,
    before: new Date(data.end - 1).toISOString().slice(0, 10),
    days: "1",
  });
  const selected = Number(get("galilean-pair").value);
  target.append("event", pairName(moonPairs[selected]));
  target.append("event", pairName(moonPairs[selected === 0 ? 1 : 0]));
  get("galilean-overlap").href = "overlap.html?" + target;
}

function renderEvents() {
  if (!data) return;
  const table = get("galilean-events");
  const selected = moonPairs[Number(get("galilean-pair").value)];
  const events = data.events.filter(event => event.pair === selected).reverse();
  table.replaceChildren();
  for (const { time } of events.slice(0, 12)) {
    const row = table.insertRow();
    row.insertCell().textContent = stamp(time);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Show";
    button.setAttribute("aria-label", "Show conjunction at " + stamp(time) + " UTC");
    button.addEventListener("click", () => {
      stop();
      clock.value = String(time);
      draw();
    });
    row.insertCell().append(button);
  }
  const cutoff = get("galilean-cutoff");
  const limit = cutoff.valueAsNumber;
  const count = data.samples.filter(sample => sample.gap <= limit).length;
  const mean = events.length > 1 ? (events[0].time - events.at(-1).time) / (events.length - 1) / dayMs : NaN;
  get("galilean-triple").textContent = events.length + " conjunctions of the selected pair, up to 12 shown. " +
    (Number.isFinite(mean) ? "Mean gap " + mean.toFixed(2) + " days. " : "") +
    (cutoff.checkValidity() && Number.isFinite(limit) ? count + " three-way samples within " + limit + "°; smallest sampled widest gap " +
      angle(closestTriple.gap) + " at " + stamp(closestTriple.time) + " UTC." : "Enter a cutoff from 0° to 180°.");
  updateLinks();
}

function configure() {
  stop();
  try {
    const { start, end } = galileanRange(get("galilean-start").value, Number(get("galilean-span").value));
    const { samples, events } = analyzeMoons(Astronomy, start, end);
    data = { start, end, events, samples: samples.map(sample => ({ ...sample, gap: innerGap(sample.state) })) };
    closestTriple = data.samples.reduce((best, sample) => sample.gap < best.gap ? sample : best);
    clock.min = String(start);
    clock.max = String(end);
    clock.value = String(start);
    for (const id of ["galilean-play", "galilean-clock", "galilean-closest"]) get(id).disabled = false;
    for (const id of ["galilean-share", "galilean-overlap"]) get(id).hidden = false;
    updatePhase();
    renderEvents();
  } catch (error) {
    data = undefined;
    for (const id of ["galilean-play", "galilean-clock", "galilean-closest"]) get(id).disabled = true;
    for (const id of ["galilean-share", "galilean-overlap"]) get(id).hidden = true;
    for (const ctx of [orbit, phase]) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    get("galilean-events").replaceChildren();
    get("galilean-position").textContent = "";
    get("galilean-triple").textContent = "";
    get("galilean-status").textContent = error.message;
  }
}

function draw() {
  if (!data) return;
  const time = clock.valueAsNumber;
  const state = moonState(Astronomy, time);
  const outer = Number(get("galilean-outer").value);
  orbit.clearRect(0, 0, orbit.canvas.width, orbit.canvas.height);
  orbit.font = "15px system-ui";
  orbit.fillStyle = "#d4a775";
  orbit.beginPath();
  orbit.arc(230, 190, 9, 0, Math.PI * 2);
  orbit.fill();
  for (const [index, body] of state.entries()) {
    const radius = body.radius * 12800;
    const rad = body.longitude * Math.PI / 180;
    orbit.strokeStyle = grid;
    orbit.beginPath();
    orbit.arc(230, 190, radius, 0, Math.PI * 2);
    orbit.stroke();
    orbit.fillStyle = colors[index];
    orbit.beginPath();
    orbit.arc(230 + radius * Math.cos(rad), 190 - radius * Math.sin(rad), 5, 0, Math.PI * 2);
    orbit.fill();
    orbit.fillText(moonNames[index], 35 + index * 106, 397);
  }
  const x = instant => 65 + 550 * (instant - data.start) / (data.end - data.start);
  const low = outer === 2 ? 160 : 0;
  const high = outer === 2 ? 200 : 360;
  const y = degrees => 348 - (degrees - low) / (high - low) * 290;
  phase.clearRect(0, 0, phase.canvas.width, phase.canvas.height);
  phase.font = "15px system-ui";
  phase.fillStyle = ink;
  phase.fillText("Orbital phase angle (°)", 65, 27);
  for (let index = 0; index <= 4; index++) {
    const value = low + index * (high - low) / 4;
    path(phase, [[65, y(value)], [615, y(value)]], value === 180 ? colors[0] : grid);
    phase.fillText(String(value), 16, y(value) + 5);
  }
  phase.fillText(new Date(data.start).toISOString().slice(0, 10), 65, 390);
  phase.textAlign = "right";
  phase.fillText(new Date(data.end).toISOString().slice(0, 10), 615, 390);
  phase.textAlign = "left";
  phase.save();
  phase.beginPath();
  phase.rect(65, y(high), 550, y(low) - y(high));
  phase.clip();
  let points = [];
  for (const sample of phasePoints) {
    const point = [x(sample.time), y(sample.angle)];
    if (points.length && Math.abs(point[1] - points.at(-1)[1]) > 145 && outer === 3) {
      path(phase, points, colors[1], 1.8);
      points = [];
    }
    points.push(point);
  }
  path(phase, points, colors[1], 1.8);
  path(phase, [[x(time), y(high)], [x(time), y(low)]], ink);
  phase.restore();
  get("galilean-position").textContent = stamp(time) + " UTC · phase angle " + angle(phaseAngle(state, outer)) +
    " · widest inner-moon longitude gap " + angle(innerGap(state));
}

function stop() {
  if (animation) cancelAnimationFrame(animation);
  animation = undefined;
  play.textContent = "Play";
}
play.addEventListener("click", () => {
  if (animation) {
    stop();
    return;
  }
  if (!data) return;
  const start = clock.valueAsNumber;
  const begin = performance.now();
  const frame = now => {
    clock.value = String(data.start + (start - data.start + (now - begin) * dayMs / 2200) % (data.end - data.start));
    draw();
    animation = requestAnimationFrame(frame);
  };
  play.textContent = "Pause";
  animation = requestAnimationFrame(frame);
});
clock.addEventListener("input", () => {
  stop();
  draw();
});
get("galilean-closest").addEventListener("click", () => {
  stop();
  clock.value = String(closestTriple.time);
  draw();
});
for (const id of ["galilean-start", "galilean-span"]) get(id).addEventListener("change", configure);
get("galilean-outer").addEventListener("change", updatePhase);
get("galilean-pair").addEventListener("change", renderEvents);
get("galilean-cutoff").addEventListener("input", renderEvents);
configure();
