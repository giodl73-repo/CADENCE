import { contactMatches, midpointMatches, systems, transitSeries } from "./exoplanet-transits-model.js";
import { checkObservedEpochs, initializeObservations, observationsBetween, renderObservedSearch } from "./transit-observations.js";

const get = id => document.getElementById(id);
const systemField = get("transit-system");
const startField = get("transit-start");
const rule = get("transit-rule");
const span = get("transit-span");
const hours = get("transit-hours");
const choice = get("transit-match");
const chart = get("transit-chart").getContext("2d");
const colors = ["#a1ded7", "#adc4ff", "#edbdf2", "#cde5a4", "#f3b392", "#b5dae8", "#e3c3fa"];
const query = new URLSearchParams(location.search);
if (query.has("observedHours")) get("ttv-hours").value = query.get("observedHours");
const selected = new Set(query.has("planet") ? query.getAll("planet").filter(Boolean) :
  systemField.value === "hd" ? ["b", "d"] : ["b", "c", "g"]);
let current;
let zoomed = false;

for (const [field, control] of Object.entries({ system: systemField, start: startField, rule, span, hours })) {
  const value = query.get(field);
  if (value !== null && (!control.options || [...control.options].some(option => option.value === value))) control.value = value;
}
if (!query.has("start")) startField.value = String(systems[systemField.value].start);
if (!query.has("span") && systemField.value === "hd") span.value = "730";

function selectSystem(reset) {
  const system = systems[systemField.value];
  if (reset) {
    startField.value = String(system.start);
    span.value = systemField.value === "hd" ? "730" : "180";
    selected.clear();
    for (const id of systemField.value === "hd" ? ["b", "d"] : ["b", "c", "g"]) selected.add(id);
  }
  const source = get("transit-source");
  source.href = system.source;
  source.textContent = system.citation;
  get("transit-planets").replaceChildren(...system.planets.map(([id]) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = selected.has(id);
    input.addEventListener("change", () => {
      if (input.checked) selected.add(id);
      else selected.delete(id);
      render();
    });
    label.append(input, " Planet " + id);
    return label;
  }));
  const ratios = get("transit-ratios");
  ratios.replaceChildren();
  for (const [index, [numerator, denominator]] of system.ratios.entries()) {
    const inner = system.planets[index];
    const outer = system.planets[index + 1];
    const value = outer[1] / inner[1];
    const offset = 100 * (value / (numerator / denominator) - 1);
    const row = ratios.insertRow();
    for (const item of [inner[0] + "–" + outer[0], value.toFixed(6), numerator + ":" + denominator,
      (offset >= 0 ? "+" : "") + offset.toFixed(4) + "%"]) row.insertCell().textContent = item;
  }
  render();
}

const date = value => value.toFixed(5);
function minutes(days) {
  return (days * 1440).toFixed(1) + " min";
}

function render() {
  const system = systems[systemField.value];
  const planets = system.planets.filter(([id]) => selected.has(id));
  const from = startField.valueAsNumber;
  const to = from + Number(span.value);
  const contact = rule.value === "contact";
  get("transit-hours-label").hidden = contact;
  zoomed = false;
  current = undefined;
  choice.replaceChildren();
  choice.disabled = true;
  get("transit-zoom").disabled = true;
  get("transit-reset").disabled = true;
  get("transit-detail").textContent = "";
  get("transit-observation-check").hidden = true;
  get("transit-observed-key").hidden = true;
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  const params = new URLSearchParams({
    system: systemField.value, start: startField.value, span: span.value, rule: rule.value, hours: hours.value,
    observedHours: get("ttv-hours").value,
  });
  for (const [id] of planets) params.append("planet", id);
  if (!planets.length) params.append("planet", "");
  get("transit-share").href = "exoplanet-transits.html?" + params;
  if (!startField.checkValidity() || !Number.isFinite(from) || !contact && !hours.checkValidity()) {
    renderObservedSearch();
    get("transit-summary").textContent = "Enter a valid start day and a midpoint tolerance from 0 to 24 hours.";
    return;
  }
  if (planets.length < 2) {
    renderObservedSearch();
    get("transit-summary").textContent = "Choose two or more planets.";
    return;
  }
  const series = planets.map(planet => transitSeries(planet, from, to));
  const matches = (contact ? contactMatches(series, from, to) : midpointMatches(series, from, to, hours.valueAsNumber / 24))
    .sort((a, b) => b.end - a.end);
  const observed = systemField.value === "trappist" ? planets.map(([id]) => observationsBetween(id, from, to)) : [];
  current = { from, to, planets, series, matches, contact, observed };
  get("transit-observed-key").hidden = !observed.some(rows => rows.length);
  renderObservedSearch(systemField.value === "trappist" ? { from, to, ids: planets.map(([id]) => id) } : undefined);
  get("transit-summary").textContent = matches.length + (matches.length === 1 ? " modeled match" : " modeled matches") +
    " for " + system.name + " " + planets.map(([id]) => id).join(", ") +
    (contact ? " while all selected planets are in transit." : " within " + hours.value + " hours between first and last midpoint.");
  choice.replaceChildren(...matches.map((match, index) => new Option(
    date(match.end) + " · " + minutes(match.end - match.start), index)));
  choice.disabled = !matches.length;
  get("transit-zoom").disabled = !matches.length;
  draw();
}

function draw() {
  if (!current) return;
  const { from, to, planets, series, matches, contact, observed } = current;
  const match = matches[Number(choice.value)];
  const start = zoomed && match ? Math.max(from, match.start - 0.125) : from;
  const end = zoomed && match ? Math.min(to, match.end + 0.125) : to;
  const x = time => 135 + (time - start) / (end - start) * 900;
  const height = 68 + planets.length * 49;
  chart.canvas.height = height;
  chart.font = "16px system-ui";
  chart.fillStyle = "#e7edee";
  for (let index = 0; index <= 4; index++) {
    const time = start + (end - start) * index / 4;
    chart.textAlign = index === 0 ? "left" : index === 4 ? "right" : "center";
    chart.fillText(time.toFixed(zoomed ? 4 : 1), x(time), 27);
  }
  chart.textAlign = "left";
  for (const [index, records] of series.entries()) {
    const y = 48 + index * 49;
    chart.fillStyle = index % 2 ? "#112432" : "#162b3c";
    chart.fillRect(135, y, 900, 46);
    chart.fillStyle = colors[index];
    chart.fillText("Planet " + planets[index][0], 12, y + 28);
    for (const event of records) {
      if (event.end < start || event.start > end) continue;
      const first = x(Math.max(start, event.start));
      const last = x(Math.min(end, event.end));
      chart.globalAlpha = 0.55;
      chart.fillRect(first, y + 9, Math.max(2, last - first), 28);
      chart.globalAlpha = 1;
      if (event.time >= start && event.time <= end) chart.fillRect(x(event.time) - 0.8, y + 5, 1.6, 36);
    }
  }
  for (const window of matches) {
    if (window.end < start || window.start > end) continue;
    const left = x(Math.max(start, window.start));
    const width = Math.max(x(Math.min(end, window.end)) - left, 2);
    chart.fillStyle = window === match ? "#f5cc914f" : "#f5cc9125";
    chart.fillRect(left, 43, width, height - 61);
    chart.fillStyle = "#f5cc91";
    chart.fillRect(left, 38, width, window === match ? 5 : 3);
  }
  for (const [index, records] of observed.entries()) {
    chart.fillStyle = "#f4f6f8";
    const y = 72 + index * 49;
    for (const record of records) {
      if (record.time < start || record.time > end) continue;
      const px = x(record.time);
      chart.beginPath();
      chart.moveTo(px, y - 5);
      chart.lineTo(px + 5, y);
      chart.lineTo(px, y + 5);
      chart.lineTo(px - 5, y);
      chart.closePath();
      chart.fill();
    }
  }
  const detail = get("transit-detail");
  if (match) {
    const entries = match.members.slice().sort((a, b) => a.planet.localeCompare(b.planet));
    detail.textContent = date(match.start) + " to " + date(match.end) + " BJD_TDB · " +
      minutes(match.end - match.start) + (contact ? " together in transit · " : " between midpoints · ") +
      entries.map(({ planet, time }) => planet + " midpoint " + date(time)).join(" · ");
  } else {
    detail.textContent = "The timeline shows the individual modeled transits in this span.";
  }
  checkObservedEpochs(match);
  get("transit-reset").disabled = !zoomed;
}

systemField.addEventListener("change", () => selectSystem(true));
for (const control of [startField, rule, span, hours]) control.addEventListener("input", render);
choice.addEventListener("change", draw);
get("transit-zoom").addEventListener("click", () => {
  zoomed = true;
  draw();
});
get("transit-reset").addEventListener("click", () => {
  zoomed = false;
  draw();
});
selectSystem(false);
initializeObservations(start => {
  if (systemField.value !== "trappist") {
    systemField.value = "trappist";
    selectSystem(true);
  }
  startField.value = String(start);
  span.value = "1500";
  render();
}, render);
