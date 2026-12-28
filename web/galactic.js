import { galacticEventAges } from "./galactic-events.js";

const get = id => document.getElementById(id);
const tau = Math.PI * 2;
const maxAge = 550;
const teal = "#93e4d2";
const blue = "#a6bfff";
const gold = "#f5cc91";
const muted = "#577180";
const ink = "#e7edee";
const ageInput = get("gal-age");
const radialInput = get("gal-radial");
const verticalInput = get("gal-vertical");
const offsetInput = get("gal-offset");
const pairInput = get("gal-match");

function chart(id) {
  const canvas = get(id);
  return canvas.getContext("2d");
}

function clear(ctx) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.font = "15px system-ui";
}

function line(ctx, points, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}

function dot(ctx, x, y, color, radius = 4) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
  ctx.fill();
}

function label(ctx, text, x, y) {
  ctx.fillStyle = ink;
  ctx.fillText(text, x, y);
}

const plan = chart("gal-plan");
const height = chart("gal-height");
const timeline = chart("gal-events");
const samples = Array.from({ length: 551 }, (_, index) => index);
let model;
let pairs = [];
let animation;

function state(age) {
  const radius = 8.2 + model.galactic_oscillation(age, radialInput.valueAsNumber, 12, 0.35);
  const z = model.galactic_oscillation(age, verticalInput.valueAsNumber, offsetInput.valueAsNumber, 80);
  const azimuth = -tau * age / 230;
  return { radius, z, azimuth };
}

function renderOrbit() {
  const age = ageInput.valueAsNumber;
  const { radius, z, azimuth } = state(age);
  get("gal-position").textContent = `${age.toFixed(1)} Myr ago · ${radius.toFixed(2)} kpc from the Galactic center · ${Math.abs(z).toFixed(1)} pc ${z < 0 ? "below" : "above"} the midplane`;
  clear(plan);
  const plane = (r, angle) => [260 + r * 19 * Math.cos(angle), 200 + r * 19 * Math.sin(angle)];
  if (get("gal-structures").checked) {
    for (let arm = 0; arm < 4; arm++) {
      line(plan, Array.from({ length: 85 }, (_, index) => {
        const r = 2.5 + index / 10;
        return plane(r, arm * tau / 4 + 4 * Math.log(r / 8.2) - tau * age / 310);
      }), "#446775", 2);
    }
    const bar = -tau * age / 150;
    line(plan, [plane(4, bar), plane(4, bar + Math.PI)], "#a98170", 3);
  }
  line(plan, Array.from({ length: 231 }, (_, index) => {
    const point = state(age + index - 115);
    return plane(point.radius, point.azimuth);
  }), muted, 1.5);
  dot(plan, 260, 200, blue);
  dot(plan, ...plane(radius, azimuth), gold, 7);
  label(plan, "Galactic center", 274, 194);
  label(plan, "230 Myr trace around the selected age", 20, 390);
  clear(height);
  const lookback = time => 45 + time / maxAge * 440;
  const vertical = value => 194 - value * 1.65;
  line(height, [[45, 194], [485, 194]], muted);
  label(height, "Midplane", 46, 186);
  label(height, "+80 pc", 46, 50);
  label(height, "−80 pc", 46, 346);
  line(height, samples.map(time => [lookback(time), vertical(state(time).z)]), teal, 2);
  line(height, [[lookback(age), 48], [lookback(age), 340]], gold);
  dot(height, lookback(age), vertical(z), gold, 6);
  label(height, "0", 45, 390);
  label(height, "550 Myr ago", 393, 390);
}

function renderMatches() {
  const outer = get("gal-compare").value === "1";
  const radialPeriod = radialInput.valueAsNumber;
  const verticalPeriod = verticalInput.valueAsNumber;
  const offset = offsetInput.valueAsNumber;
  const model = { radial: radialPeriod, vertical: verticalPeriod, phase: offset };
  const radial = galacticEventAges(outer ? "outer" : "inner", model);
  const crossings = galacticEventAges("plane", model);
  const gap = get("gal-gap");
  pairs = gap.checkValidity() && Number.isFinite(gap.valueAsNumber) ? radial.flatMap(turn => crossings
    .filter(crossing => Math.abs(crossing - turn) <= gap.valueAsNumber + 1e-9)
    .map(crossing => [turn, crossing])) : [];
  clear(timeline);
  const x = time => 210 + time / maxAge * 765;
  for (const [turn, crossing] of pairs) {
    timeline.fillStyle = "#f5cc9133";
    const start = x(Math.min(turn, crossing));
    timeline.fillRect(start - 2, 35, Math.max(4, x(Math.max(turn, crossing)) - start + 4), 87);
  }
  for (const [name, ages, y, color] of [[outer ? "Outer turning point" : "Inner turning point", radial, 58, blue],
    ["Galactic midplane crossing", crossings, 100, teal]]) {
    label(timeline, name, 12, y + 5);
    line(timeline, [[210, y], [975, y]], muted);
    for (const time of ages) dot(timeline, x(time), y, color, 5);
  }
  for (const time of [0, 100, 200, 300, 400, 500]) label(timeline, time + " Myr", x(time), 145);
  get("gal-matches").textContent = pairs.length + " matching " + (pairs.length === 1 ? "pair" : "pairs") + " in this model over 0–550 Myr.";
  const params = new URLSearchParams({
    younger: "0", older: "550", width: gap.checkValidity() && gap.value ? gap.value : "6",
    radial: radialPeriod, vertical: verticalPeriod, phase: offset,
  });
  params.append("event", "plane");
  params.append("event", outer ? "outer" : "inner");
  get("gal-deep-link").href = "deep-time.html?" + params;
  pairInput.replaceChildren(new Option("Choose a pair", ""), ...pairs.map(([turn, crossing], index) =>
    new Option(`Turn ${turn.toFixed(1)} · crossing ${crossing.toFixed(1)} Myr ago · gap ${Math.abs(turn - crossing).toFixed(1)} Myr`, index)));
  pairInput.disabled = !pairs.length;
  for (const control of [radialInput, verticalInput, offsetInput]) get(control.id + "-value").value = control.value;
}

function initOrbit() {
  for (const control of [radialInput, verticalInput, offsetInput]) {
    control.addEventListener("input", () => {
      renderOrbit();
      renderMatches();
    });
  }
  ageInput.addEventListener("input", renderOrbit);
  get("gal-structures").addEventListener("change", renderOrbit);
  get("gal-compare").addEventListener("change", renderMatches);
  get("gal-gap").addEventListener("input", renderMatches);
  pairInput.addEventListener("change", () => {
    if (pairInput.value === "") return;
    ageInput.value = pairs[Number(pairInput.value)][1];
    renderOrbit();
  });
  const play = get("gal-play");
  play.addEventListener("click", () => {
    if (animation) {
      cancelAnimationFrame(animation);
      animation = undefined;
      play.textContent = "Play backward in time";
      return;
    }
    const startAge = ageInput.valueAsNumber;
    const start = performance.now();
    const frame = now => {
      ageInput.value = (startAge + (now - start) / 100) % maxAge;
      renderOrbit();
      animation = requestAnimationFrame(frame);
    };
    play.textContent = "Pause";
    animation = requestAnimationFrame(frame);
  });
  renderOrbit();
  renderMatches();
}

async function initRotation() {
  const response = await fetch("data/galaxy-rotation.json");
  if (!response.ok) throw new Error("SPARC archive unavailable.");
  const { curves } = await response.json();
  const first = get("rotation-first");
  const second = get("rotation-second");
  const radius = get("rotation-radius");
  const curvesPlot = chart("rotation-chart");
  const names = Object.keys(curves);
  for (const select of [first, second]) select.replaceChildren(...names.map(name => new Option(name, name)));
  second.value = names[1];
  const period = (r, v) => model.galactic_circular_myr(r, v);

  function render() {
    const selections = [first.value, second.value];
    const rows = selections.flatMap(name => curves[name]);
    const maxRadius = Math.max(...rows.map(([r]) => r));
    const maxTime = Math.ceil(Math.max(...rows.map(([r, v, err]) => period(r, v > err ? v - err : v))) / 100) * 100;
    radius.max = String(maxRadius);
    const wanted = radius.valueAsNumber;
    const x = r => 65 + r / maxRadius * 900;
    const y = t => 265 - t / maxTime * 215;
    clear(curvesPlot);
    for (let index = 0; index <= 4; index++) {
      const time = maxTime * index / 4;
      line(curvesPlot, [[65, y(time)], [965, y(time)]], muted);
      label(curvesPlot, String(time), 8, y(time) + 5);
      const r = maxRadius * index / 4;
      label(curvesPlot, r.toFixed(1), x(r) - 10, 291);
    }
    label(curvesPlot, "Orbital time (Myr)", 65, 27);
    label(curvesPlot, "Radius (kpc)", 436, 312);
    line(curvesPlot, [[x(wanted), 50], [x(wanted), 265]], gold);
    const notes = selections.map((name, index) => {
      const series = curves[name];
      const color = index ? blue : teal;
      line(curvesPlot, series.map(([r, v]) => [x(r), y(period(r, v))]), color, 2);
      for (const [r, v, err] of series) {
        if (v > err) line(curvesPlot, [[x(r), y(period(r, v + err))], [x(r), y(period(r, v - err))]], color);
        dot(curvesPlot, x(r), y(period(r, v)), color, 2);
      }
      const [r, v, err] = series.reduce((nearest, row) =>
        Math.abs(row[0] - wanted) < Math.abs(nearest[0] - wanted) ? row : nearest);
      dot(curvesPlot, x(r), y(period(r, v)), color, 6);
      return `${name} at ${r.toFixed(2)} kpc · ${v} ± ${err} km/s · ${period(r, v).toFixed(0)} Myr`;
    });
    get("rotation-results").textContent = `Requested ${wanted.toFixed(1)} kpc · ` + notes.join(" | ");
  }
  for (const control of [first, second, radius]) control.addEventListener("input", render);
  render();
}

function renderStar() {
  const orbit = get("stellar-orbit").valueAsNumber;
  const magnification = Number(get("stellar-magnification").value);
  const advance = orbit * 12.1 / 60;
  const ctx = chart("stellar-chart");
  clear(ctx);
  function ellipse(angle, color) {
    const points = Array.from({ length: 181 }, (_, index) => {
      const theta = index / 180 * tau;
      const x = 102 * (Math.cos(theta) - 0.884);
      const y = 102 * Math.sqrt(1 - 0.884 ** 2) * Math.sin(theta);
      return [500 + x * Math.cos(angle) - y * Math.sin(angle), 210 + x * Math.sin(angle) + y * Math.cos(angle)];
    });
    line(ctx, points, color, 2);
    dot(ctx, ...points[0], color, 4);
  }
  ellipse(0, muted);
  ellipse(advance * Math.PI / 180 * magnification, teal);
  dot(ctx, 500, 210, gold, 5);
  get("stellar-results").textContent = `Orbit ${orbit} · actual cumulative advance ${advance.toFixed(2)}° · drawing ${magnification}×`;
}
get("stellar-orbit").addEventListener("input", renderStar);
get("stellar-magnification").addEventListener("change", renderStar);
renderStar();

function renderFlyby() {
  const ctx = chart("flyby-chart");
  const years = get("flyby-time").valueAsNumber;
  const speed = 50000 * 24 * 365.25 / 149597870.7;
  const distance = 16000;
  const scale = .009;
  const along = years * speed;
  const closestY = 218 - distance * scale;
  const x = 500 + along * scale;
  clear(ctx);
  line(ctx, [[500 - 10000 * speed * scale, closestY], [500 + 10000 * speed * scale, closestY]], muted, 2);
  line(ctx, [[500, 218], [x, closestY]], blue, 1);
  dot(ctx, 500, 218, gold, 6);
  dot(ctx, x, closestY, teal, 7);
  label(ctx, "Sun", 514, 223);
  label(ctx, "Gliese 710", x + 14, closestY - 10);
  const phase = years === 0 ? "Closest approach" : Math.abs(years).toLocaleString() + (years < 0 ? " years before closest approach" : " years after closest approach");
  get("flyby-results").textContent = phase + " · schematic distance " + Math.round(Math.hypot(along, distance)).toLocaleString() + " AU";
}
get("flyby-time").addEventListener("input", renderFlyby);
renderFlyby();

function renderGroup() {
  const early = get("group-horizon").value === "5";
  get("group-meter").value = early ? 2 : 50;
  get("group-meter").setAttribute("aria-label", early ? "About 2 percent" : "About 50 percent");
  get("group-result").textContent = early ? "About 2% of the published scenarios give an early collision around 4–5 billion years."
    : "About half of the published scenarios reach the merger threshold within 10 billion years.";
}
get("group-horizon").addEventListener("change", renderGroup);
renderGroup();

async function initGroupExamples() {
  const status = get("group-distance");
  const response = await fetch("data/local-group.json");
  if (!response.ok) throw new Error("Local Group orbit samples could not load.");
  const { scenarios } = await response.json();
  const ensemble = get("group-ensemble");
  const age = get("group-age");
  const ctx = chart("group-chart");
  const maxDistance = Math.ceil(Math.max(...Object.values(scenarios).flat(2).map(([, distance]) => distance)) / 500) * 500;
  ensemble.replaceChildren(...Object.keys(scenarios).map(name => new Option(name, name)));
  ensemble.selectedIndex = ensemble.options.length - 1;
  function render() {
    const time = age.valueAsNumber;
    const x = time => 75 + time * 89;
    const y = distance => 254 - distance / maxDistance * 205;
    clear(ctx);
    for (let tick = 0; tick <= 4; tick++) {
      const distance = tick * maxDistance / 4;
      line(ctx, [[75, y(distance)], [965, y(distance)]], muted);
      label(ctx, String(distance), 12, y(distance) + 5);
    }
    for (let tick = 0; tick <= 10; tick += 2) label(ctx, String(tick), x(tick) - 6, 278);
    label(ctx, "Separation (kpc)", 75, 26);
    label(ctx, "Billions of years from now", 410, 301);
    line(ctx, [[x(time), 49], [x(time), 254]], gold);
    const distances = [];
    for (const [index, track] of scenarios[ensemble.value].entries()) {
      const color = index % 2 ? blue : teal;
      line(ctx, track.map(([when, distance]) => [x(when), y(distance)]), color, 1.3);
      if (time > track.at(-1)[0]) continue;
      const nearest = track.reduce((best, point) => Math.abs(point[0] - time) < Math.abs(best[0] - time) ? point : best);
      distances.push(nearest[1]);
      dot(ctx, x(nearest[0]), y(nearest[1]), color);
    }
    const range = distances.length ? ` · separation ${Math.round(Math.min(...distances))}–${Math.round(Math.max(...distances))} kpc among ${distances.length} continuing examples` : " · every example has ended";
    status.textContent = time.toFixed(2) + " billion years from now" + range;
  }
  ensemble.addEventListener("change", render);
  age.addEventListener("input", render);
  render();
}
initGroupExamples().catch(error => { get("group-distance").textContent = error.message; });

async function initPublishedPotentials() {
  const response = await fetch("data/galactic-potentials.json");
  if (!response.ok) throw new Error("Published-potential calculations could not load.");
  const models = Object.entries(await response.json());
  const age = get("potential-age");
  const ctx = chart("potential-chart");
  const events = get("potential-events");
  const x = value => 65 + value / maxAge * 900;
  const amplitude = Math.max(...models.flatMap(([, data]) => data.samples.map(row => Math.abs(row[2]))));
  const y = value => 141 - value / amplitude * 100;
  for (const [name, data] of models) {
    const row = document.createElement("p");
    const format = ages => ages.map(value => value.toFixed(1)).join(", ");
    row.textContent = `${name} · Midplane crossings ${format(data.planeMyr)} Ma · Radial turns ${format(data.radialTurnMyr)} Ma · Azimuth returns ${format(data.azimuthReturnMyr)} Ma`;
    events.append(row);
    if (data.solarSensitivity) {
      const summary = document.createElement("p");
      const range = key => {
        const [low, high, count] = data.solarSensitivity[key][0];
        return `${low.toFixed(2)}–${high.toFixed(2)} Ma (${count}/11 runs)`;
      };
      summary.textContent = `${name} · Most recent events across solar input variations · Midplane ${range("planeMyr")} · Radial turn ${range("radialTurnMyr")} · Azimuth return ${range("azimuthReturnMyr")}`;
      events.append(summary);
    }
  }
  function render() {
    const time = age.valueAsNumber;
    clear(ctx);
    line(ctx, [[x(0), y(0)], [x(maxAge), y(0)]], muted);
    line(ctx, [[x(time), 30], [x(time), 250]], gold);
    label(ctx, "Height above model midplane (pc)", 65, 22);
    for (const height of [-100, 0, 100]) label(ctx, String(height), 18, y(height) + 4);
    for (let tick = 0; tick <= 500; tick += 100) label(ctx, String(tick), x(tick), 266);
    label(ctx, "Millions of years ago", 415, 292);
    const positions = models.map(([name, data], index) => {
      const color = index === 0 ? teal : blue;
      line(ctx, data.samples.map(([t, , z]) => [x(t), y(z)]), color, 2);
      const [, radius, z] = data.samples[time];
      dot(ctx, x(time), y(z), color);
      return `${name} ${z.toFixed(1)} pc, radius ${radius.toFixed(2)} kpc`;
    });
    get("potential-position").textContent = `${time} Ma · ${positions.join(" · ")}`;
  }
  age.addEventListener("input", render);
  render();
}

initPublishedPotentials().catch(error => { get("potential-position").textContent = error.message; });

try {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error("WebAssembly model unavailable.");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  initOrbit();
  await initRotation();
} catch (error) {
  const status = model ? "rotation-results" : "gal-position";
  get(status).textContent = error.message;
}
