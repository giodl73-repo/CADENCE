import { comparisonQuery, coverageWarning, examples, parseYear, sharedYears, validateWindow } from "./sources-model.js";

const get = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const snapshot = get("catalog").dataset.snapshot;
const term = get("source-query");
const topic = get("source-topic");
const kind = get("source-kind");
const status = get("source-status");
const year = get("source-year");
const after = get("series-after");
const before = get("series-before");
const days = get("series-days");
const certainty = get("series-certainty");
const choices = new Set();
const normalize = text => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const collect = id => Array.from(get(id).children, element => {
  const data = element.dataset;
  const input = element.querySelector("input");
  const text = [element.textContent, data.file, data.topic, data.keywords].join(" ");
  return { element, input, event: input?.value,
    words: normalize(text), ...data, years: JSON.parse(data.years ?? "[]") };
});
const files = collect("file-cards");
const series = collect("series-list");
const byName = new Map(series.map(row => [row.event, row]));
const counterparts = JSON.parse(get("series-list").dataset.counterparts);
const selected = () => [...choices].map(name => byName.get(name));
let viewingEvents = params.get("view") === "events" || location.hash === "#events";
let missingSelection = false;
let restoring = true;

function settings() {
  return { after: after.value.trim(), before: before.value.trim(), days: days.value, certainty: certainty.value };
}

function updateLink() {
  if (restoring) return;
  const state = new URLSearchParams();
  if (viewingEvents) {
    state.set("view", "events");
    if (year.value.trim()) state.set("year", year.value.trim());
  } else if (status.value) {
    state.set("status", status.value);
  }
  if (term.value.trim()) state.set("q", term.value.trim());
  if (topic.value) state.set("topic", topic.value);
  if (kind.value) state.set("kind", kind.value);
  if (choices.size) {
    state.set("catalog", snapshot);
    for (const event of choices) state.append("event", event);
    for (const [key, value] of Object.entries(settings())) if (value) state.set(key, value);
  }
  const hash = location.hash;
  const target = document.getElementById(hash.slice(1));
  const anchor = target && !target.closest("[hidden]") ? hash : "";
  const url = location.pathname + (state.size ? "?" + state : "") + anchor;
  if (!missingSelection && url !== location.pathname + location.search + hash) history.replaceState(null, "", url);
  get("share-view").href = location.href;
}

function filter() {
  const list = viewingEvents ? series : files;
  const words = normalize(term.value).trim().split(/\s+/).filter(Boolean);
  const when = viewingEvents ? parseYear(year.value) : null;
  let visible = 0;
  for (const row of list) {
    const matches = (!topic.value || row.topic === topic.value) && (!kind.value || row.kind === kind.value) &&
      (viewingEvents || !status.value || (status.value === "nc" ? row.nc === "yes" : status.value === row.status)) &&
      (when === null || row.years.some(([from, to]) => from <= when && when <= to)) &&
      words.every(word => row.words.includes(word));
    row.element.hidden = !matches;
    if (matches) visible++;
  }
  year.setAttribute("aria-invalid", String(Number.isNaN(when)));
  const noun = viewingEvents ? "event series" : "files";
  get("source-count").textContent = Number.isNaN(when) ? "Use a year such as 1986, 136 BCE or −135."
    : visible ? visible + " of " + list.length + " " + noun : "No matching " + noun + ". Try resetting the filters.";
  updateLink();
}

function setView(events, restore = false) {
  viewingEvents = events;
  get("files").hidden = events;
  get("events").hidden = !events;
  get("status-filter").hidden = events;
  get("year-filter").hidden = !events;
  get("files-link").removeAttribute("aria-current");
  get("events-link").removeAttribute("aria-current");
  get(events ? "events-link" : "files-link").setAttribute("aria-current", "page");
  term.placeholder = events ? "Eclipse, perigee, M6…" : defaultPlaceholder;
  for (const [control, key] of [[topic, "topic"], [kind, "kind"]]) {
    const values = [...new Set((events ? series : files).map(row => row[key]))].sort();
    const previous = restore ? params.get(key) : control.value;
    control.replaceChildren(control.options[0], ...values.map(value => new Option(value, value)));
    control.value = values.includes(previous) ? previous : "";
  }
  filter();
}

function clearFilters() {
  for (const control of [term, topic, kind, year, status]) control.value = "";
  filter();
}

function renderSelection() {
  const rows = selected();
  const controls = rows.map(({ event, input }) => {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = event;
    remove.setAttribute("aria-label", "Remove " + event);
    remove.addEventListener("click", () => {
      choices.delete(event);
      input.checked = false;
      renderSelection();
      (get("chosen-series").firstElementChild ?? get("comparison-title")).focus();
    });
    return remove;
  });
  get("chosen-series").replaceChildren(...controls);
  get("selection-hint").hidden = choices.size >= 2;
  get("clear-series").disabled = !choices.size && !missingSelection;
  get("jump-choices").textContent = "Review selection (" + choices.size + ") ↓";
  get("jump-choices").hidden = choices.size === 0;
  const common = sharedYears(rows);
  const duplicates = Object.entries(counterparts).filter(([event, others]) =>
    choices.has(event) && others.some(other => choices.has(other)));
  get("duplicate-warning").textContent = duplicates.length
    ? "Two sources can describe the same event (" + duplicates.map(([name]) => name).join(", ") +
      "). Use this as a date check. It cannot establish independent recurrence."
    : "";
  const count = common.reduce((sum, [start, end]) => sum + end - start + 1, 0);
  get("shared-years").textContent = choices.size < 2 ? "" : !count
    ? "No shared calendar year. A match would need to cross a year boundary."
    : count.toLocaleString("en-US") + (count === 1 ? " year has" : " years have") +
      " records in every selection across the full archives. Check the exact dates below.";
  validate();
}

function validate() {
  const message = missingSelection ? "A linked series is unavailable. Clear the selection and choose again."
    : validateWindow(settings());
  get("selection-status").textContent = message;
  get("coverage-warning").textContent = message ? "" : coverageWarning(selected(), settings());
  get("compare-open").disabled = Boolean(message) || choices.size < 2;
  updateLink();
}

function choose(names) {
  choices.clear();
  missingSelection = names.some(name => !byName.has(name));
  for (const name of names) if (byName.has(name)) choices.add(name);
  for (const row of series) row.input.checked = choices.has(row.event);
  renderSelection();
}

function loadExample(name) {
  const example = examples[name];
  after.value = example.after;
  before.value = example.before;
  days.value = example.days;
  certainty.value = "possible";
  choose(example.series);
}

const defaultPlaceholder = term.placeholder;
term.value = params.get("q") ?? "";
year.value = params.get("year") ?? "";
if (Array.from(status.options).some(option => option.value === params.get("status"))) status.value = params.get("status");
for (const control of [after, before, days, certainty]) {
  const key = control.id.slice("series-".length);
  if (params.has(key) && (control !== certainty || params.get(key) === "guaranteed")) control.value = params.get(key);
}
for (const row of series) {
  row.input.disabled = false;
  row.input.addEventListener("change", () => {
    if (row.input.checked) choices.add(row.event);
    else choices.delete(row.event);
    renderSelection();
  });
}
for (const [id, view] of [["files-link", false], ["events-link", true]]) {
  get(id).addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    setView(view);
  });
}
for (const input of [term, year]) input.addEventListener("input", filter);
for (const input of [kind, topic, status]) input.addEventListener("change", filter);
for (const input of [before, after, days, certainty]) input.addEventListener("input", validate);
get("clear-series").addEventListener("click", () => choose([]));
get("reset-filters").addEventListener("click", () => {
  clearFilters();
  term.focus();
});
get("jump-choices").addEventListener("click", () => get("comparison-title").focus({ preventScroll: true }));
for (const button of get("examples").querySelectorAll("button")) {
  button.addEventListener("click", () => {
    clearFilters();
    loadExample(button.dataset.example);
    get("comparison-title").focus();
  });
}
get("compare-series").addEventListener("submit", event => {
  event.preventDefault();
  validate();
  if (get("compare-open").disabled) return;
  const query = comparisonQuery(selected(), settings(), snapshot);
  location.assign("../overlap.html?" + query + "#event-result-title");
});

for (const id of ["filters", "comparison", "examples"]) get(id).hidden = false;
get("catalog-change").hidden = !params.has("catalog") || params.get("catalog") === snapshot;
setView(viewingEvents, true);
restoring = false;
if (Object.hasOwn(examples, params.get("example"))) loadExample(params.get("example"));
else choose(params.getAll("event"));
if (viewingEvents && ["#calendar-checks", "#source-clocks"].includes(location.hash)) {
  get(location.hash.slice(1)).open = true;
}
if (!viewingEvents && location.hash.startsWith("#credit-")) {
  const detail = get(location.hash.slice(1))?.closest("details");
  if (detail) detail.open = true;
}
