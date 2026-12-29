import { geology } from "./deep-time-data.js";
import { galacticEventLabels as modelTypes } from "./galactic-events.js";
import { formatAge, modelEvents, modelGrid, shiftedBaseline, supportBands, survey, tick } from "./deep-time-search.js";
import { setPhaseMap } from "./deep-time-phase.js";

const get = id => document.getElementById(id);
const context = get("deep-chart").getContext("2d");
const query = new URLSearchParams(location.search);
const fields = ["younger", "older", "width", "rule", "radial", "vertical", "phase"];
const selected = new Set(query.has("event") ? query.getAll("event").filter(Boolean) : ["chicxulub", "kpg", "deccan"]);
const catalogue = new Map(Object.entries(geology));
const palette = ["#9be0d6", "#a6bfff", "#edbdf2", "#b7d89a", "#f4b989"];
const label = id => modelTypes[id] ?? catalogue.get(id)?.label ?? id;
const read = name => get("deep-" + name).valueAsNumber;
let lastComparison;

for (const name of fields) {
  const field = get("deep-" + name);
  if (query.has(name)) field.value = query.get(name);
  field.addEventListener("input", render);
}

function ageRecord([name, younger, older, source]) {
  return { name, startDay: tick(older), day: tick(younger), source };
}

function renderOptions() {
  const options = [...catalogue.keys(), ...Object.keys(modelTypes)];
  for (const id of selected) if (!options.includes(id)) options.push(id);
  get("deep-options").replaceChildren(...options.map(id => {
    const text = document.createElement("label");
    const control = document.createElement("input");
    control.type = "checkbox";
    control.checked = selected.has(id);
    control.addEventListener("change", () => {
      if (control.checked) selected.add(id);
      else selected.delete(id);
      render();
    });
    text.append(control, " " + label(id));
    return text;
  }));
}

function preset(ids, younger, older, width) {
  selected.clear();
  for (const id of ids) selected.add(id);
  for (const [name, value] of Object.entries({ younger, older, width, rule: "possible" })) get("deep-" + name).value = value;
  renderOptions();
  render();
}

get("deep-earth").addEventListener("click", () => preset(["chicxulub", "kpg", "deccan"], 65, 67, 0.02));
get("deep-galactic").addEventListener("click", () => preset(["plane", "inner", "extinction"], 220, 280, 10));
get("deep-cloud").addEventListener("click", () => preset(["lynx", "iron60", "northernIce"], 0.5, 3.5, 0));
get("deep-cloud-mpt").addEventListener("click", () => preset(["lynx", "mpt"], 0.5, 3.5, 0));

const bandText = (first, last) => first === last ? formatAge(first) : formatAge(first) + "–" + formatAge(last);

function sourceList(ids) {
  get("deep-sources").replaceChildren(...ids.flatMap(id => {
    if (Object.hasOwn(modelTypes, id)) {
      return [sourceItem(label(id) + " · teaching model", "guides/galactic-cadences.html")];
    }
    return (catalogue.get(id)?.entries ?? []).map(([name, younger, older, source]) =>
      sourceItem(name + " · " + bandText(tick(older), tick(younger)) + " Ma", source));
  }));
}

function sourceItem(text, url) {
  const item = document.createElement("li");
  if (url.startsWith("guides/") || /^https?:\/\//i.test(url)) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = text;
    item.append(link);
  } else {
    item.textContent = text + " · " + url;
  }
  return item;
}

function render() {
  const canvas = context.canvas;
  context.clearRect(0, 0, canvas.width, canvas.height);
  get("deep-matches").replaceChildren();
  get("deep-evidence").textContent = "";
  get("deep-baseline").textContent = "";
  get("deep-shift").disabled = true;
  lastComparison = undefined;
  const ids = [...selected];
  get("deep-cloud-scope").hidden = !selected.has("lynx");
  const saved = new URLSearchParams();
  for (const name of fields) saved.set(name, get("deep-" + name).value);
  for (const id of ids) saved.append("event", id);
  if (!ids.length) saved.append("event", "");
  get("deep-share").href = "deep-time.html?" + saved;
  sourceList(ids);
  const status = get("deep-result");
  if (ids.length < 2) {
    setPhaseMap([], []);
    status.textContent = "Choose at least two series.";
    return;
  }
  if (ids.some(id => !Object.hasOwn(modelTypes, id) && !catalogue.has(id))) {
    setPhaseMap([], []);
    status.textContent = "A selected series is missing. Import the source TSV or remove the selection.";
    return;
  }
  const first = tick(read("older"));
  const last = tick(read("younger"));
  const width = -tick(read("width"));
  if (fields.some(name => !get("deep-" + name).checkValidity()) ||
      ![first, last, width, read("radial"), read("vertical"), read("phase")].every(Number.isFinite) || last < first) {
    setPhaseMap([], []);
    status.textContent = "Enter valid numbers and keep the older bound at or above the younger bound.";
    return;
  }
  const guaranteed = get("deep-rule").value === "guaranteed";
  const usesModel = ids.some(id => Object.hasOwn(modelTypes, id));
  const grid = modelGrid(read("radial"), read("vertical"), read("phase"));
  const models = usesModel ? grid : [null];
  setPhaseMap(ids.flatMap(id => (catalogue.get(id)?.entries ?? [])
    .filter(([, younger, older]) => tick(older) <= last && tick(younger) >= first)), grid);
  const scenarios = models.map(model => ids.map(id => {
    const records = Object.hasOwn(modelTypes, id) ? modelEvents(id, model) : catalogue.get(id).entries.map(ageRecord);
    return records.filter(record => guaranteed ? record.startDay >= first && record.day <= last :
      record.startDay <= last && record.day >= first).map(record => ({
      ...record, startDay: Math.max(first, record.startDay), day: Math.min(last, record.day),
    }));
  }));
  const settings = { first, last, width, guaranteed };
  const results = survey(scenarios, settings);
  const bands = supportBands(results).reverse();
  const supporting = results.filter(ranges => ranges.length).length;
  if (bands.length) {
    const newest = bands[0];
    status.textContent = "Latest matching end age " + formatAge(newest.last) + " Ma · " + (usesModel
      ? supporting + " of " + models.length + " teaching variants match somewhere in this span."
      : ids.length + " catalog series support a common window.");
  } else {
    status.textContent = "No joint match in this age span" + (usesModel ? " across the 27 teaching variants." : ".");
  }
  lastComparison = { scenarios, settings };
  get("deep-shift").disabled = last - first < 2 || !scenarios.some(series => series.every(records => records.length));
  for (const band of bands) {
    const row = get("deep-matches").insertRow();
    row.insertCell().textContent = bandText(band.first, band.last);
    row.insertCell().textContent = usesModel ? band.count + " / " + models.length + " variants" : "All selected series";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Inspect " + formatAge(band.last) + " Ma";
    button.addEventListener("click", () => {
      const sample = results.findIndex(ranges => ranges.some(([a, b]) => a <= band.last && band.last <= b));
      const from = band.last - width;
      const text = scenarios[sample].map((records, index) => {
        const entries = records.filter(record => guaranteed ? record.startDay >= from && record.day <= band.last :
          record.startDay <= band.last && record.day >= from);
        return label(ids[index]) + " · " + entries.map(record => (record.name ? record.name + ", " : "") +
          bandText(record.startDay, record.day) + " Ma").join("; ");
      });
      const model = models[sample];
      const parameters = model ? `Example variant · radial ${model.radial}, vertical ${model.vertical}, phase ${model.phase} Myr. ` : "";
      get("deep-evidence").textContent = parameters + text.join(" | ");
      draw(ids, scenarios, bands, settings, band.last);
    });
    row.insertCell().append(button);
  }
  draw(ids, scenarios, bands, settings);
}

function draw(ids, scenarios, bands, { first, last }, marker) {
  const canvas = context.canvas;
  canvas.height = 76 + ids.length * 39;
  const left = 265;
  const right = 1080;
  const x = time => left + (time - first + 0.5) / (last - first + 1) * (right - left);
  context.font = "16px system-ui";
  context.fillStyle = "#e7edee";
  const tickCount = Math.min(5, last - first);
  for (let i = 0; i <= tickCount; i++) {
    const time = tickCount ? first + Math.round((last - first) * i / tickCount) : first;
    context.textAlign = i === 0 ? "left" : i === tickCount ? "right" : "center";
    context.fillText(formatAge(time) + " Ma", x(time), 23);
  }
  context.textAlign = "left";
  for (const [index, id] of ids.entries()) {
    const y = 52 + index * 39;
    context.fillStyle = index % 2 ? "#112432" : "#162b3c";
    context.fillRect(left, y, right - left, 37);
    context.fillStyle = palette[index % palette.length];
    context.fillText(label(id), 8, y + 23, left - 17);
    const ages = new Map();
    for (const series of scenarios) {
      for (const record of series[index]) ages.set(record.startDay + ":" + record.day, record);
    }
    for (const record of ages.values()) {
      const start = x(record.startDay);
      context.globalAlpha = Object.hasOwn(modelTypes, id) ? 0.58 : 1;
      context.fillRect(Math.max(left, start - 1), y + 12, Math.max(2, x(record.day) - start), 13);
    }
    context.globalAlpha = 1;
  }
  for (const band of bands) {
    context.globalAlpha = 0.22 + 0.78 * band.count / scenarios.length;
    context.fillStyle = "#f5cc91";
    const start = x(band.first);
    context.fillRect(Math.max(left, start - 1), 36, Math.max(3, x(band.last) - start), 7);
  }
  context.globalAlpha = 1;
  if (marker !== undefined) {
    context.fillStyle = "#f5cc91";
    context.fillRect(x(marker), 35, 2, canvas.height - 49);
  }
}

get("deep-shift").addEventListener("click", () => {
  if (!lastComparison) return;
  const { accepted, atLeast, observed } = shiftedBaseline(lastComparison.scenarios, lastComparison.settings);
  get("deep-baseline").textContent = `${observed} of ${lastComparison.scenarios.length} unshifted scenarios produce a joint match. ${atLeast} of ${accepted} accepted shifts match or exceed that support. Shifts that split an age range at the timeline boundary were skipped.`;
});

get("deep-import").addEventListener("change", async event => {
  const file = event.currentTarget.files[0];
  if (!file) return;
  const status = get("deep-import-status");
  try {
    const [header, ...rows] = (await file.text()).trim().split(/\r?\n/);
    if (header !== "event\tyounger_ma\tolder_ma\tsource" || !rows.length) throw new Error("Use the four TSV columns shown above.");
    const incoming = new Map();
    for (const [index, row] of rows.entries()) {
      const cells = row.split("\t").map(value => value.trim());
      const [name, youngerText, olderText, source] = cells;
      const younger = Number(youngerText);
      const older = Number(olderText);
      if (cells.length !== 4 || !name || !youngerText || !olderText || !source ||
          !Number.isFinite(younger) || !Number.isFinite(older) || younger < 0 || older > 550 || older < younger) {
        throw new Error("Invalid age, event or source on row " + (index + 2) + ".");
      }
      const id = "custom:" + name;
      if (!incoming.has(id)) incoming.set(id, { label: name, entries: [] });
      incoming.get(id).entries.push([name, younger, older, source]);
    }
    for (const [id, series] of incoming) catalogue.set(id, series);
    status.textContent = `Loaded ${rows.length} age records. Recipients of a shared query need the same TSV.`;
    renderOptions();
    render();
  } catch (error) {
    status.textContent = error.message;
  }
});

renderOptions();
render();
for (const id of ["deep-earth", "deep-galactic", "deep-cloud", "deep-cloud-mpt"]) get(id).disabled = false;
