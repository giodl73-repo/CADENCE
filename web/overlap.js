import { skyEvents } from "./sky-events.js";
import { reports, reportName } from "./eclipse-observations.js";
import { dayToIso, mayaSource, roundDays, roundPattern } from "./maya-calendar.js";
import { updateTimeline } from "./overlap-timeline.js";
import { loadEphemeris } from "./ephemeris.js";
import { findLatest, formatDay, parseDay, readEvents } from "./overlap-events.js";
import { archiveEvents, restoreCredits, selectedCredits } from "./overlap-credits.js";
import { latestRange } from "./overlap-windows.js";

const get = id => document.getElementById(id);
const dayMs = 86400000;
const result = get("event-result");
const matches = get("event-match");
const options = get("event-options");
const filter = get("event-filter");
const cutoff = get("event-before");
const lowerDate = get("event-after");
const tolerance = get("event-window");
const certainty = get("event-certainty");
const previous = get("previous-overlap");
const chosen = new Set(["New Moon", "Earth perihelion", "Jupiter opposition"]);
const query = new URLSearchParams(globalThis.location?.search);
let snapshot;
let liveCatalog;
let replayCredits;
let replaySnapshot;
let replaying = false;
let customInputs = [];
let initializing = true;
const selectedReport = reports.find(report => report.id === query.get("report"));
const savedChoices = query.getAll("event");
// Start independent downloads together, then merge them in the original order.
// Optional archives are requested only for links that actually use them.
const pending = new Map();
const initialFiles = ["data/catalog.json", "data/sky-history.tsv", "data/cadence-history.tsv",
  "data/omni-sector-shifts.tsv", "cadence.wasm"];
if (query.get("modeled") === "1") initialFiles.push("data/modeled-events.tsv");
if (query.get("ocean") === "m6") initialFiles.push("data/m6-westward-months.tsv");
if (query.has("marsUse")) initialFiles.push("data/mars-crossings.json");
if (selectedReport || query.get("deep") === "1") initialFiles.push("data/eclipses-five-millennia.tsv");
for (const path of initialFiles) pending.set(path, fetch(path).catch(() => null));

async function sourceFile(path) {
  const request = pending.get(path) ?? fetch(path);
  pending.delete(path); // A retry after failure must make a fresh request.
  const response = await request;
  if (!response?.ok) throw new Error("Could not load " + path);
  return response;
}

async function loadArchive(file) {
  const response = await sourceFile("data/" + file);
  try {
    return await archiveEvents(file, response, liveCatalog);
  } catch (error) {
    get("archive-warning").textContent = "Could not verify or read " + file + ". Reload this page before using that archive.";
    throw error;
  }
}

let deepLoaded = false;
let modeledLoaded = false;
let events = skyEvents.map(record => {
  const day = parseDay(record.date);
  return { ...record, day, startDay: day, startDate: record.date };
});

const lowerDay = () => lowerDate.value.trim() ? parseDay(lowerDate.value.trim()) : -Infinity;

function resultPart(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

function render() {
  if (initializing) return;
  matches.replaceChildren();
  previous.disabled = true;
  const saved = new URLSearchParams(query);
  saved.delete("event");
  for (const event of chosen) saved.append("event", event);
  saved.set("before", cutoff.value);
  saved.delete("after");
  if (lowerDate.value.trim()) saved.set("after", lowerDate.value.trim());
  saved.set("days", tolerance.value);
  saved.set("certainty", certainty.value);
  if (deepLoaded) saved.set("deep", "1");
  if (modeledLoaded) saved.set("modeled", "1");
  if (replaying) saved.delete("catalog");
  if (!replaying && snapshot) saved.set("catalog", snapshot);
  get("overlap-share").href = "overlap.html?" + saved;
  get("baseline-result").textContent = "";
  const missing = renderCoverage();
  const end = parseDay(cutoff.value.trim());
  const start = lowerDay();
  const window = tolerance.valueAsNumber;
  if (chosen.size < 2) {
    updateTimeline(null);
    result.textContent = "Choose at least two event types.";
    return;
  }
  if (!Number.isFinite(end) || !(start <= end) || !Number.isSafeInteger(window) || window < 0) {
    updateTimeline(null);
    result.textContent = "Enter a valid calendar date range and a nonnegative whole number of days.";
    return;
  }
  const names = [...chosen];
  const byName = new Map(names.map(name => [name, []]));
  const guaranteed = certainty.value === "guaranteed";
  for (const item of events) {
    if (item.day < start || item.startDay > end || (guaranteed && item.startDay < start)) continue;
    // Clip the search geometry only. A monthly average stays a range even
    // when only its final day falls within the user's search bounds.
    byName.get(item.event)?.push(item.startDay < start
      ? { ...item, startDay: start } : item);
  }
  const series = [...byName.values()];
  const uncertain = series.some(records => records.some(item => item.startDate !== item.date));
  const range = uncertain ? latestRange(series, end, window, guaranteed) : null;
  const group = uncertain ? range?.group ?? [] : findLatest(series.flat(), chosen, end, window);
  const first = range?.first ?? group[0]?.day;
  const last = range?.last ?? group.at(-1)?.day;
  updateTimeline({
    series,
    names, cutoff: end, tolerance: window, guaranteed: certainty.value === "guaranteed",
    latest: group.length ? { first, last } : null, formatDay,
  });
  if (!group.length) {
    result.textContent = missing.length
      ? "No records loaded for " + missing.join(", ") + ". Check the archives or import those dates."
      : "No matching window in the loaded dates. Try a wider window or add records.";
    return;
  }
  const prefix = uncertain ? (certainty.value === "guaranteed" ? "Guaranteed: " : "Possible: ") : "";
  const unit = last - first === 1 ? "day" : "days";
  result.replaceChildren(prefix, resultPart(formatDay(first)), " to ", resultPart(formatDay(last)),
    " · ", resultPart(`${last - first} calendar ${unit}`));
  previous.disabled = last <= Math.max(-100000000, start);
  if (!previous.disabled) previous.dataset.cutoff = formatDay(last - 1);
  for (const item of group) {
    const li = document.createElement("li");
    const date = item.startDate === item.date ? item.date : item.startDate + " to " + item.date;
    li.textContent = date + " · " + item.event + " · ";
    if (/^https?:\/\//i.test(item.source)) {
      const link = document.createElement("a");
      link.href = item.source;
      link.textContent = "Source";
      li.append(link);
    } else {
      li.append(item.source);
    }
    matches.append(li);
  }
}

function countWindows(series, width) {
  const records = series.flatMap((days, index) => days.map(day => ({ day, index })))
    .sort((a, b) => a.day - b.day);
  const counts = new Map();
  let first = 0, total = 0;
  for (const [index, entry] of records.entries()) {
    counts.set(entry.index, (counts.get(entry.index) ?? 0) + 1);
    while (entry.day - records[first].day > width) {
      const key = records[first++].index;
      if (counts.get(key) === 1) counts.delete(key);
      else counts.set(key, counts.get(key) - 1);
    }
    if (entry.day !== records[index + 1]?.day && counts.size === series.length) total++;
  }
  return total;
}

get("overlap-baseline").addEventListener("click", () => {
  const output = get("baseline-result");
  const end = parseDay(cutoff.value.trim());
  const width = tolerance.valueAsNumber;
  const start = Math.max(lowerDay(), end - 1825);
  const days = end - start + 1;
  if (!Number.isFinite(end) || !Number.isSafeInteger(width) || width < 0 || !(width < days) || chosen.size < 2) {
    output.textContent = "Select two or more series and a window shorter than the baseline interval (up to five years).";
    return;
  }
  const records = events.filter(item => chosen.has(item.event) && item.startDay <= end && item.day >= start);
  const series = [...chosen].map(name => [...new Set(records.filter(item => item.event === name)
    .map(item => item.day - start))]);
  if (records.some(item => item.startDay !== item.day) || series.some(list => list.length < 5)) {
    output.textContent = "This baseline needs exact dates and at least five records of each type in the time span.";
    return;
  }
  const observed = countWindows(series, width);
  let state = 41731;
  let atLeast = 0;
  for (let i = 0; i < 199; i++) {
    const shifted = series.map((list, index) => {
      if (index === 0) return list;
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      const shift = state % days;
      return list.map(day => (day + shift) % days);
    });
    if (countWindows(shifted, width) >= observed) atLeast++;
  }
  output.textContent = `${observed} matching end dates in the loaded record. ${atLeast} of 199 fixed-seed shifts matched or exceeded that count (${formatDay(start)} to ${formatDay(end)}). Interpret this against known coverage and seasonal structure.`;
});

function renderCoverage() {
  const dates = new Map([...chosen].map(event => [event, []]));
  for (const item of events) dates.get(item.event)?.push(item);
  const rows = [...dates].map(([event, entries]) => {
    const first = entries.reduce((min, item) => Math.min(min, item.startDay), Infinity);
    const last = entries.reduce((max, item) => Math.max(max, item.day), -Infinity);
    const row = document.createElement("tr");
    for (const value of [event, entries.length ? formatDay(first) : "—", entries.length ? formatDay(last) : "—", entries.length]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  get("event-coverage").replaceChildren(...rows);
  const sameEvent = liveCatalog?.calendarChecks?.some(check =>
    chosen.has(check.reference) && check.alternatives.some(event => chosen.has(event))) ||
    (chosen.has("Solar eclipse (five-millennium model)") && reports.some(row => chosen.has(row.event)));
  get("event-counterparts").hidden = replaying || !sameEvent;
  const credits = selectedCredits(replaying ? replayCredits : liveCatalog, [...dates.values()].flat());
  const notes = get("selection-credits");
  notes.replaceChildren();
  let counted = 0;
  for (const dataset of credits?.datasets ?? []) {
    const item = document.createElement("li");
    const count = dataset.rows.reduce((n, [start, end]) => n + end - start + 1, 0);
    counted += count;
    const label = document.createElement(replaying ? "span" : "a");
    label.textContent = dataset.file;
    if (!replaying) label.href = "sources/?" + new URLSearchParams({ q: dataset.file });
    const providers = new Set(credits.series.filter(row => row.file === dataset.file)
      .flatMap(row => [row.origin, ...(row.additionalOrigins ?? [])]));
    item.append(label, " · " + count.toLocaleString("en-US") + (count === 1 ? " row" : " rows"));
    for (const key of providers) {
      const source = credits.origins[key];
      const text = document.createElement("div");
      text.textContent = source.credit + " · " + source.basis;
      item.append(text);
    }
    notes.append(item);
  }
  const other = [...dates.values()].reduce((n, entries) => n + entries.length, 0) - counted;
  get("other-sources").textContent = other
    ? `${other.toLocaleString("en-US")} selected ${other === 1 ? "row has" : "rows have"} individual source labels only. Check imports, calculations and starter dates separately.`
    : "";
  get("credit-details").hidden = !counted && !other;
  return [...dates.keys()].filter(name => !dates.get(name).length);
}

function renderOptions() {
  if (initializing) return;
  const labels = [...new Set(events.map(item => item.event))].sort((a, b) => a.localeCompare(b));
  const words = filter.value.trim().toLowerCase().split(/\s+/);
  const visible = labels.filter(event => chosen.has(event) || words.every(word => event.toLowerCase().includes(word)));
  get("event-filter-status").textContent = visible.length ? "" : "No event names match this filter.";
  options.replaceChildren(...visible.map(event => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = chosen.has(event);
    input.addEventListener("change", () => {
      if (input.checked) chosen.add(event);
      else chosen.delete(event);
      if (!input.checked && !words.every(word => event.toLowerCase().includes(word))) {
        renderOptions();
        filter.focus();
      }
      render();
    });
    label.append(input, " " + event);
    return label;
  }));
}

filter.addEventListener("input", renderOptions);
get("clear-events").addEventListener("click", () => {
  chosen.clear();
  renderOptions();
  render();
});

get("event-file").addEventListener("change", async event => {
  const file = event.currentTarget.files[0];
  if (!file) return;
  try {
    const content = await file.text();
    if (replaying) return;
    const added = readEvents(content);
    customInputs.push({ name: file.name, content });
    events.push(...added);
    renderOptions();
    render();
    get("event-import").textContent = `Added ${added.length} dated records. Share links preserve selections. Recipients must import their own copy of the file.`;
  } catch (error) {
    get("event-import").textContent = error.message;
  }
});
cutoff.addEventListener("input", render);
lowerDate.addEventListener("input", render);
tolerance.addEventListener("input", render);
certainty.addEventListener("change", render);
previous.addEventListener("click", () => {
  cutoff.value = previous.dataset.cutoff;
  render();
});
renderOptions();
render();

try {
  const response = await sourceFile("data/catalog.json");
  const catalog = await response.json();
  if (!/^[a-f0-9]{64}$/.test(catalog.snapshot)) throw new Error();
  snapshot = catalog.snapshot;
  if (catalog.schema === 2) liveCatalog = catalog;
  const savedSnapshot = query.get("catalog");
  get("overlap-snapshot").textContent = savedSnapshot && savedSnapshot !== snapshot
    ? "This link used a different dataset snapshot. Results use the current data."
    : `Dataset snapshot ${snapshot.slice(0, 12)}.`;
  render();
} catch {
  get("overlap-snapshot").textContent = "Dataset snapshot unavailable.";
}

async function loadHistory() {
  try {
    const history = await loadArchive("sky-history.tsv");
    const archiveKeys = new Set(history.map(item => item.event + "\t" + item.date));
    const local = events.filter(item => !archiveKeys.has(item.event + "\t" + item.date));
    events = [...history, ...local];
    renderOptions();
    render();
    get("event-history").textContent = "History loaded. USNO Moon phases and seasons cover 2001–2026. NASA eclipse dates cover 2001–2100, including predictions. NAOJ supplies nine planetary dates in 2026.";
  } catch {
    get("event-history").textContent = "The history archive could not load. The 2026 starter dates and local imports are available.";
  }
}

await loadHistory();

await Promise.all([
  ["cadence-history.tsv", "Historical cadence"],
  ["omni-sector-shifts.tsv", "2023–2025 OMNI sector shift"],
].map(async ([file, label]) => {
  try {
    events.push(...await loadArchive(file));
    get("event-history").textContent += ` ${label} dates loaded.`;
  } catch {
    get("event-history").textContent += ` ${label} dates could not load.`;
  }
}));
renderOptions();
render();

for (const report of reports) {
  const event = reportName(report);
  if (events.some(item => item.event === event && item.date === report.date)) continue;
  const day = parseDay(report.date);
  events.push({ event, date: report.date, startDate: report.date, day, startDay: day, source: report.source });
}
renderOptions();
render();

const loadAncient = get("load-ancient-eclipses");
async function loadAncientEclipses() {
  const status = get("ancient-eclipse-status");
  loadAncient.disabled = true;
  status.textContent = "Loading NASA’s calculated eclipse dates…";
  try {
    const archive = await loadArchive("eclipses-five-millennia.tsv");
    if (replaying) return;
    events.push(...archive);
    deepLoaded = true;
    renderOptions();
    render();
    status.textContent = `Loaded ${archive.length.toLocaleString("en-US")} calculated dates. Select the five-millennium solar or lunar eclipse series above. Dates of greatest eclipse use NASA’s modeled Universal Time.`;
  } catch {
    status.textContent = "The five-millennium archive could not load. The other event series are available.";
    loadAncient.disabled = false;
  }
}
loadAncient.addEventListener("click", loadAncientEclipses);
if (selectedReport) {
  chosen.clear();
  chosen.add(reportName(selectedReport));
  chosen.add("Solar eclipse (five-millennium model)");
  cutoff.value = selectedReport.date;
  tolerance.value = "0";
  await loadAncientEclipses();
} else if (query.get("deep") === "1") {
  await loadAncientEclipses();
}

const skyLabel = query.get("sky");
if (skyLabel && skyLabel.length <= 100) {
  const source = new URL("conjunctions.html", import.meta.url);
  source.search = query.get("skySource") ?? "";
  for (const date of query.getAll("skyDate").slice(0, 12)) {
    const day = parseDay(date);
    if (Number.isFinite(day)) events.push({ event: skyLabel, date, startDate: date, day, startDay: day, source: source.href });
  }
  chosen.clear();
  chosen.add(skyLabel);
  chosen.add("Solstice");
  get("event-import").textContent = "Added the shared sky-search dates. Angular details remain in the source query.";
}

try {
  const response = await sourceFile("cadence.wasm");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  if (query.get("maya") === "round") {
    try {
      const setting = Object.fromEntries(["number", "name", "month", "day", "correlation"]
        .map(key => [key, query.has(key) ? Number(query.get(key)) : NaN]));
      const { origin, label } = roundPattern(instance.exports, setting);
      const first = parseDay("-002500-01-01");
      const last = parseDay("3000-12-31");
      for (let day = origin + roundDays * Math.ceil((first - origin) / roundDays); day <= last; day += roundDays) {
        const date = dayToIso(day);
        events.push({ event: label, date, startDate: date, day, startDay: day, source: mayaSource });
      }
      chosen.clear();
      chosen.add(label);
      chosen.add("Solstice");
      cutoff.value = query.get("cutoff") || cutoff.value;
      tolerance.value = "0";
      renderOptions();
      render();
      get("event-import").textContent = "Added Calendar Round returns calculated with the selected correlation.";
    } catch (error) {
      get("event-import").textContent = error.message;
    }
  }
  for (const [name, days] of [
    ["Mercury", 88], ["Venus", 224.7], ["Mars", 687], ["Jupiter", 4331],
    ["Saturn", 10747], ["Uranus", 30589], ["Neptune", 59800],
  ]) {
    const row = document.createElement("tr");
    for (const value of [name, String(days), instance.exports.synodic_days(365.2, days).toFixed(1)]) {
      row.insertCell().textContent = value;
    }
    get("planet-periods").append(row);
  }
} catch {
  get("planet-status").textContent = "The Rust period calculator could not load. The dated event finder is available above.";
}

if (query.has("calendar")) {
  const year = Number(query.get("calendar"));
  try {
    if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error("Calendar year must be from 1900 to 2100.");
    const { calendarEvents } = await import("./calendar-series.js");
    await loadEphemeris();
    for (let candidate = Math.max(1900, year - 6); candidate <= year; candidate++) {
      for (const record of calendarEvents(candidate)) {
        const day = parseDay(record.date);
        events.push({ ...record, day, startDay: day, startDate: record.date });
      }
    }
    get("event-history").textContent += " Calendar series loaded through " + year + ".";
  } catch (error) {
    get("event-history").textContent += " " + error.message;
  }
}
if (query.has("galilean")) {
  try {
    const { analyzeMoons, galileanRange, galileanSource, pairName } = await import("./galilean-model.js");
    const { start, end } = galileanRange(query.get("galilean"), Number(query.get("galileanDays")));
    await loadEphemeris();
    const { events: conjunctions } = analyzeMoons(Astronomy, start, end);
    const unique = new Set();
    for (const { pair, time } of conjunctions) {
      const event = pairName(pair);
      const day = Math.floor(time / dayMs);
      const date = formatDay(day);
      const key = event + date;
      if (unique.has(key)) continue;
      unique.add(key);
      events.push({ event, date, startDate: date, day, startDay: day, source: galileanSource });
    }
    get("event-history").textContent += " Modeled Galilean moon conjunctions loaded.";
  } catch (error) {
    get("event-history").textContent += " " + error.message;
  }
}
if (query.has("eclipseGeometry")) {
  try {
    const { eclipseGeometry, eclipseSource, geometryRecords } = await import("./eclipse-geometry-model.js");
    await loadEphemeris();
    const { rows } = eclipseGeometry(Astronomy, Number(query.get("eclipseGeometry")), Number(query.get("geometryYears")));
    for (const { event, time } of geometryRecords(rows, Number(query.get("geometryNode")), Number(query.get("geometryPerigee")))) {
      const day = Math.floor(time / dayMs);
      const date = formatDay(day);
      events.push({ event, date, startDate: date, day, startDay: day, source: eclipseSource });
    }
    get("event-history").textContent += " Eclipse geometry and phase offsets loaded.";
  } catch (error) {
    get("event-history").textContent += " " + error.message;
  }
}
if (query.has("observerCadence")) {
  try {
    const { astronomySource, localEclipseName, localSolarEclipses, meteorEventName,
      meteorSource, nominalMeteorPeak } = await import("./observing-cadences-model.js");
    await loadEphemeris();
    const year = Number(query.get("observerYear"));
    const append = (event, time, source) => {
      const day = Math.floor(time / dayMs);
      const date = formatDay(day);
      events.push({ event, date, startDate: date, day, startDay: day, source });
    };
    if (query.get("observerCadence") === "solar") {
      const { events: local } = localSolarEclipses(Astronomy, {
        year, span: Number(query.get("observerSpan")),
        latitude: Number(query.get("observerLat")), longitude: Number(query.get("observerLon")),
      });
      for (const event of local) append(localEclipseName, event.time, astronomySource);
      get("event-history").textContent += " Local solar eclipse dates loaded.";
    } else if (query.get("observerCadence") === "meteor") {
      const shower = query.get("observerShower");
      const peak = nominalMeteorPeak(Astronomy, year, shower);
      append(meteorEventName(shower), peak, meteorSource);
      get("event-history").textContent += " Nominal meteor maximum loaded.";
    }
  } catch (error) {
    get("event-history").textContent += " " + error.message;
  }
}
if (query.has("saros")) {
  try {
    const { sarosEventName } = await import("./saros-map-model.js");
    const response = await fetch("data/saros-map.json");
    if (!response.ok) throw new Error("The Saros catalog could not load.");
    const { families } = await response.json();
    const id = query.get("saros");
    if (!Object.hasOwn(families, id)) throw new Error("Choose a cataloged Saros family.");
    const { rows, source } = families[id];
    for (const row of rows) {
      const date = row.utc.slice(0, 10);
      const day = parseDay(date);
      events.push({ event: sarosEventName(id), date, startDate: date, day, startDay: day, source });
    }
    get("event-history").textContent += " Solar Saros " + id + " dates loaded.";
  } catch (error) {
    get("event-history").textContent += " " + error.message;
  }
}
const loadModeled = get("load-modeled-events");
async function loadModeledEvents() {
  const status = get("modeled-events-status");
  loadModeled.disabled = true;
  status.textContent = "Loading the modeled event archive…";
  try {
    const records = await loadArchive("modeled-events.tsv");
    if (replaying) return;
    events.push(...records);
    modeledLoaded = true;
    renderOptions();
    render();
    status.textContent = `Loaded ${records.length.toLocaleString("en-US")} modeled dates. Select an event marked “(ephemeris)” above.`;
  } catch {
    status.textContent = "The modeled event archive could not load. Try again.";
    loadModeled.disabled = false;
  }
}
loadModeled.addEventListener("click", loadModeledEvents);
if (query.get("modeled") === "1") await loadModeledEvents();
if (query.get("ocean") === "m6") {
  try {
    const rows = await loadArchive("m6-westward-months.tsv");
    events.push(...rows);
    get("event-import").textContent = `Added ${rows.length} strong westward months from the M6 mooring example.`;
  } catch {
    get("event-import").textContent = "The M6 mooring example could not load.";
  }
}
if (query.has("marsUse")) {
  const file = "mars-crossings.json";
  try {
    const { crossingSelection } = await import("./mars-crossings-model.js");
    const input = liveCatalog?.datasets?.find(row => row.file === file);
    if (!input) throw Error("The Mars crossing catalog is unavailable.");
    const response = await sourceFile("data/" + file);
    const rows = await archiveEvents(file, response, liveCatalog, text => crossingSelection(JSON.parse(text), query));
    const [origin, ...additionalOrigins] = input.origins;
    liveCatalog.series.push({ event: rows[0].event, file, clock: input.clock, kind: input.kind, origin, additionalOrigins });
    events.push(...rows);
    get("event-import").textContent = "Loaded " + rows.length + " Mars crossing dates on the TDB clock. " +
      "Near midnight the calendar day can differ from Universal Time.";
  } catch (error) {
    get("archive-warning").textContent = "Mars crossing dates unavailable. " + error.message;
  }
}
if (query.get("transfer") === "polar") {
  try {
    const name = "cadence-polar-events.tsv";
    const content = sessionStorage.getItem(name);
    if (!content) throw new Error("These local polar dates are not available in this tab. Import the TSV or open the saved research bundle.");
    const rows = readEvents(content);
    customInputs.push({ name, content });
    events.push(...rows);
    get("event-import").textContent = `Added ${rows.length} fitted polar dates from this tab. Download a research bundle to share the data.`;
  } catch (error) {
    get("event-import").textContent = error.message;
  }
}

if (savedChoices.length) {
  chosen.clear();
  for (const name of savedChoices) chosen.add(name);
}
if (query.has("before")) cutoff.value = query.get("before");
if (query.has("after")) lowerDate.value = query.get("after");
if (query.has("days")) tolerance.value = query.get("days");
if (query.get("certainty") === "guaranteed") certainty.value = "guaranteed";
initializing = false;
renderOptions();
render();
get("overlap-baseline").disabled = false;
if (query.has("marsUse") && location.hash === "#event-result") result.scrollIntoView();

const bundleStatus = get("overlap-bundle-status");
get("download-overlap-bundle").addEventListener("click", () => {
  if (chosen.size < 2 || !Number.isFinite(parseDay(cutoff.value.trim())) || !(lowerDay() <= parseDay(cutoff.value.trim())) ||
      !Number.isSafeInteger(tolerance.valueAsNumber) || tolerance.valueAsNumber < 0) {
    bundleStatus.textContent = "Choose at least two events and enter a valid cutoff and span.";
    return;
  }
  const selected = events.filter(record => chosen.has(record.event));
  const bundle = {
    schema: 1,
    snapshot: (replaying ? replaySnapshot : snapshot) ?? null,
    selection: [...chosen],
    cutoff: cutoff.value.trim(),
    ...(lowerDate.value.trim() && { after: lowerDate.value.trim() }),
    days: tolerance.valueAsNumber,
    certainty: certainty.value,
    credits: selectedCredits(replaying ? replayCredits : liveCatalog, selected),
    eventTable: ["event\tstart\tend\tsource", ...selected
      .map(record => [record.event, record.startDate, record.date, record.source].join("\t"))].join("\n"),
    customInputs,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "cadence-overlap.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  bundleStatus.textContent = "Research bundle downloaded. It contains the selected records and copies of imported TSVs.";
});

get("open-overlap-bundle").addEventListener("change", async event => {
  const file = event.currentTarget.files[0];
  if (!file) return;
  try {
    const bundle = JSON.parse(await file.text());
    if (bundle?.schema !== 1 ||
        !Array.isArray(bundle.selection) || bundle.selection.length < 2 ||
        !bundle.selection.every(name => typeof name === "string" && name.trim()) ||
        new Set(bundle.selection).size !== bundle.selection.length ||
        typeof bundle.cutoff !== "string" || !Number.isFinite(parseDay(bundle.cutoff)) ||
        (bundle.after !== undefined && (typeof bundle.after !== "string" || !(parseDay(bundle.after) <= parseDay(bundle.cutoff)))) ||
        !Number.isSafeInteger(bundle.days) || bundle.days < 0 ||
        !["possible", "guaranteed"].includes(bundle.certainty) ||
        typeof bundle.eventTable !== "string" ||
        (bundle.snapshot !== null && !/^[a-f0-9]{64}$/.test(bundle.snapshot)) ||
        !Array.isArray(bundle.customInputs) || !bundle.customInputs.every(item =>
          typeof item?.name === "string" && typeof item.content === "string")) {
      throw new Error("Invalid CADENCE research bundle.");
    }
    const records = bundle.eventTable === "event\tstart\tend\tsource" ? [] : readEvents(bundle.eventTable);
    if (records.some(record => !bundle.selection.includes(record.event))) {
      throw new Error("Bundle includes records outside its event selection.");
    }
    restoreCredits(bundle.credits, records);
    replayCredits = bundle.credits;
    events = records;
    customInputs = bundle.customInputs;
    replaySnapshot = bundle.snapshot;
    replaying = true;
    chosen.clear();
    for (const name of bundle.selection) chosen.add(name);
    cutoff.value = bundle.cutoff;
    lowerDate.value = bundle.after ?? "";
    tolerance.value = bundle.days;
    certainty.value = bundle.certainty;
    filter.value = "";
    get("overlap-share").hidden = true;
    get("archive-warning").textContent = "";
    get("overlap-snapshot").textContent = bundle.credits
      ? "Credits are from the imported bundle and have not been independently verified."
      : "This bundle has no archive credits. View the source labels on its records.";
    for (const id of ["event-file", "load-ancient-eclipses", "load-modeled-events"]) get(id).disabled = true;
    bundleStatus.textContent = `Replaying ${records.length} embedded records from ${bundle.snapshot?.slice(0, 12) ?? "an unidentified snapshot"}. Reload the page to return to the live catalog.`;
    renderOptions();
    render();
  } catch (error) {
    bundleStatus.textContent = error.message;
  } finally {
    event.target.value = "";
  }
});
get("download-overlap-bundle").disabled = false;
get("open-overlap-bundle").disabled = false;
