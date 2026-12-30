import { eclipseGeometry, eclipseSeasonEvents, geometryNames, geometryRecords, latestEclipseSeasonMatch } from "./eclipse-geometry-model.js";

const get = id => document.getElementById("eclipse-geometry-" + id);
const fields = ["year", "span", "phase", "node", "perigee"];
const timeChart = get("time").getContext("2d");
const scatter = get("scatter").getContext("2d");
const eventMenu = get("event");
const day = 86400000;
const query = new URLSearchParams(location.search);
const teal = "#a1ded7";
const blue = "#a6bfff";
const gold = "#f5cc91";
const ink = "#e7edee";
const grid = "#506476";
const stamp = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");
let data;
let visible = [];
let clickTargets = [];

for (const id of fields) if (query.has(id) && (!get(id).options ||
    [...get(id).options].some(option => option.value === query.get(id)))) get(id).value = query.get(id);

function line(context, x1, y1, x2, y2, color) {
  context.strokeStyle = color;
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function label(context, text, x, y) {
  context.fillStyle = ink;
  context.fillText(text, x, y);
}

function mark(context, row, x, y, active) {
  context.fillStyle = row.eclipse ? gold : row.full ? blue : teal;
  context.beginPath();
  if (row.eclipse) {
    context.moveTo(x, y - 5);
    context.lineTo(x + 5, y);
    context.lineTo(x, y + 5);
    context.lineTo(x - 5, y);
    context.closePath();
  } else {
    context.arc(x, y, 3.7, 0, 2 * Math.PI);
  }
  context.fill();
  if (active) {
    context.strokeStyle = ink;
    context.beginPath();
    context.arc(x, y, 8, 0, 2 * Math.PI);
    context.stroke();
  }
}

function configure() {
  try {
    data = eclipseGeometry(Astronomy, get("year").valueAsNumber, Number(get("span").value));
    selectRows();
  } catch (error) {
    data = undefined;
    selectRows();
    get("summary").textContent = error.message;
  }
}

function selectRows() {
  const filter = get("phase").value;
  visible = (data?.rows ?? []).filter(row => filter === "all" || row.full === (filter === "full"));
  eventMenu.replaceChildren(...visible.map((row, index) => new Option(
    stamp(row.time) + " UTC · " + (row.full ? "Full" : "New") + " Moon" +
    (row.eclipse ? " · " + row.eclipse.kind + " eclipse" : ""), index)));
  const eclipse = visible.findIndex(row => row.eclipse);
  if (eclipse >= 0) eventMenu.selectedIndex = eclipse;
  eventMenu.disabled = !visible.length;
  render();
}

function eclipseText(row) {
  return row.eclipse ? row.eclipse.kind + (row.full ? " lunar" : " solar") +
    " eclipse at " + stamp(row.eclipse.time) + " UTC" : "No eclipse at this phase";
}

function describe(offset) {
  return Math.abs(offset).toFixed(1) + " h " + (offset < 0 ? "before" : "after");
}

function render() {
  for (const context of [timeChart, scatter]) {
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    context.font = "14px system-ui";
  }
  const selected = visible[eventMenu.selectedIndex];
  get("readout").textContent = "";
  get("count").textContent = "";
  clickTargets = [];
  get("overlap").hidden = !data;
  if (!data || !selected) return;
  const xTime = time => 60 + (time - data.start) * 553 / (data.end - data.start);
  const yLat = latitude => 160 - latitude * 22;
  for (const group of data.groups) {
    timeChart.fillStyle = "#f5cc9128";
    const left = xTime(Math.max(data.start, group.start));
    timeChart.fillRect(left, 38, Math.max(2, xTime(Math.min(data.end, group.end)) - left), 245);
  }
  for (const latitude of [-5, 0, 5]) {
    line(timeChart, 60, yLat(latitude), 613, yLat(latitude), latitude === 0 ? gold : grid);
    label(timeChart, latitude + "°", 19, yLat(latitude) + 4);
  }
  label(timeChart, "Ecliptic latitude", 60, 24);
  for (let i = 0; i <= 4; i++) {
    const time = data.start + i * (data.end - data.start - 1) / 4;
    timeChart.textAlign = i === 4 ? "right" : i ? "center" : "left";
    label(timeChart, new Date(time).toISOString().slice(0, 10), xTime(time), 321);
  }
  timeChart.textAlign = "left";
  const limit = Math.ceil(Math.max(...visible.map(row => Math.abs(row.nodeHours)), 48) / 24) * 24;
  const xNode = hours => 330 + hours / limit * 270;
  const yDistance = km => 285 - (km - 350000) / 65000 * 240;
  for (const km of [355000, 380000, 405000]) {
    line(scatter, 60, yDistance(km), 600, yDistance(km), grid);
    label(scatter, (km / 1000) + "k", 13, yDistance(km) + 4);
  }
  const node = get("node").valueAsNumber;
  const apsis = get("perigee").valueAsNumber;
  if (get("node").checkValidity() && Number.isFinite(node)) {
    const inner = Math.min(node, limit);
    scatter.fillStyle = "#a1ded71c";
    scatter.fillRect(xNode(-inner), 45, xNode(inner) - xNode(-inner), 240);
  }
  line(scatter, xNode(0), 45, xNode(0), 285, gold);
  label(scatter, "Earth–Moon distance (km)", 61, 24);
  label(scatter, "-" + limit + " h", 61, 310);
  label(scatter, "0 h", 320, 310);
  label(scatter, "+" + limit + " h", 556, 310);
  label(scatter, "Hours from nearest lunar node", 215, 337);
  clickTargets = visible.map((row, index) => {
    const t = [xTime(row.time), yLat(row.latitude)];
    const s = [xNode(row.nodeHours), yDistance(row.km)];
    mark(timeChart, row, ...t, row === selected);
    mark(scatter, row, ...s, row === selected);
    return { t, s, index };
  });
  const count = visible.filter(row => row.eclipse).length;
  get("summary").textContent = visible.length + " lunar phases · " + count + " modeled eclipses in view.";
  get("readout").textContent = stamp(selected.time) + " UTC · " + (selected.full ? "Full" : "New") + " Moon · " +
    selected.latitude.toFixed(3) + "° ecliptic latitude · " + Math.round(selected.km).toLocaleString() + " km · " +
    describe(selected.nodeHours) + " " + (selected.ascending ? "ascending" : "descending") + " node · " +
    describe(selected.perigeeHours) + " perigee · " + describe(selected.apogeeHours) + " apogee · " + eclipseText(selected) + ".";
  const saved = new URLSearchParams(fields.map(id => [id, get(id).value]));
  get("share").href = "eclipse-geometry.html?" + saved;
  try {
    const records = geometryRecords(visible, node, apsis);
    const nearNode = records.filter(record => [geometryNames.newMoon, geometryNames.fullMoon].includes(record.event)).length;
    const nearPerigee = records.filter(record => record.event === geometryNames.perigee).length;
    get("count").textContent = nearNode + " phases within " + node + " h of a node · " + nearPerigee +
      " within " + apsis + " h of perigee.";
    const params = new URLSearchParams({
      eclipseGeometry: get("year").value, geometryYears: get("span").value,
      geometryNode: get("node").value, geometryPerigee: get("perigee").value,
      before: new Date(data.end - day).toISOString().slice(0, 10), days: "1",
    });
    const full = get("phase").value === "full";
    params.append("event", full ? geometryNames.fullMoon : geometryNames.newMoon);
    params.append("event", full ? geometryNames.lunar : geometryNames.solar);
    get("overlap").href = "overlap.html?" + params;
    get("overlap").hidden = false;
  } catch (error) {
    get("count").textContent = error.message;
    get("overlap").hidden = true;
  }
}

function inspectChart(context, key) {
  context.canvas.addEventListener("click", event => {
    if (!clickTargets.length) return;
    const rect = context.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * context.canvas.width;
    const y = (event.clientY - rect.top) / rect.height * context.canvas.height;
    const distance = ({ [key]: [px, py] }) => Math.hypot(x - px, y - py);
    const closest = clickTargets.reduce((best, point) => distance(point) < distance(best) ? point : best);
    eventMenu.selectedIndex = closest.index;
    render();
  });
}

for (const id of ["year", "span"]) get(id).addEventListener("change", configure);
for (const id of ["node", "perigee"]) get(id).addEventListener("input", render);
get("phase").addEventListener("change", selectRows);
eventMenu.addEventListener("change", render);
inspectChart(timeChart, "t");
inspectChart(scatter, "s");
configure();

const seasonForm = get("season-form");
const seasonStatus = get("season-status");
const seasonResults = get("season-results");
const seasonLink = get("season-link");
const seasonFields = ["firstYear", "lastYear", "hours"];
let seasonCache;
for (const name of [...seasonFields, "type", "month"]) {
  if (query.has(name)) seasonForm.elements.namedItem(name).value = query.get(name);
}
seasonForm.addEventListener("input", () => {
  seasonResults.replaceChildren();
  seasonLink.hidden = true;
  seasonStatus.textContent = "Search again to update these results.";
});
seasonForm.addEventListener("submit", event => {
  event.preventDefault();
  const [firstYear, lastYear, hours] = seasonFields.map(name => seasonForm.elements.namedItem(name).valueAsNumber);
  seasonResults.replaceChildren();
  seasonLink.hidden = true;
  try {
    if (seasonCache?.firstYear !== firstYear || seasonCache?.lastYear !== lastYear) {
      seasonCache = { firstYear, lastYear, events: eclipseSeasonEvents(Astronomy, firstYear, lastYear) };
    }
    const matches = latestEclipseSeasonMatch(seasonCache.events, hours,
      seasonForm.elements.namedItem("type").value, seasonForm.elements.namedItem("month").value);
    seasonStatus.textContent = matches.length
      ? "Latest match spans " + ((matches.at(-1).time - matches[0].time) / (day / 24)).toFixed(2) + " hours."
      : "No match within " + hours + " hours in " + firstYear + "–" + lastYear + ".";
    for (const item of matches) {
      const entry = document.createElement("li");
      entry.textContent = item.label + " · " + stamp(item.time) + " UTC";
      seasonResults.append(entry);
    }
    const params = new URLSearchParams(new FormData(seasonForm));
    seasonLink.href = "eclipse-geometry.html?" + params + "#eclipse-season-search";
    seasonLink.hidden = false;
  } catch (error) {
    seasonStatus.textContent = error.message;
  }
});
if (seasonFields.every(name => query.has(name))) seasonForm.requestSubmit();
