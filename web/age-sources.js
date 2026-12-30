import { ageQuery, ageWarnings, defaults, presets, presetSelection, validateOptions } from "./deep-time-data.js";
import { isModel, tick, validAge } from "./deep-time-search.js";
import { galacticEventLabels } from "./galactic-events.js";

const get = id => document.getElementById(id);
const incoming = new URLSearchParams(location.search);
if (!incoming.has("event") && Object.hasOwn(presets, incoming.get("example"))) {
  const { ids, options } = presetSelection(incoming.get("example"), incoming);
  for (const id of ids) incoming.append("event", id);
  for (const key of Object.keys(options)) if (!incoming.has(key)) incoming.set(key, options[key]);
}
const snapshot = get("catalog").dataset.snapshot;
const normalize = text => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const filters = { q: get("source-query"), topic: get("source-topic"), kind: get("source-kind"), at: get("source-age") };
const records = Array.from(get("series-list").children, element => {
  const input = element.querySelector("input");
  return { element, input, id: input.value, label: input.getAttribute("aria-label"),
    text: normalize(element.textContent + " " + input.value), spans: JSON.parse(element.dataset.spans) };
});
const models = Object.entries(galacticEventLabels).map(([id, label]) => {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = id;
  const row = document.createElement("label");
  row.append(input, " " + label);
  get("model-options").append(row);
  return { id, label, input };
});
const byId = new Map([...records, ...models].map(row => [row.id, row]));
const picks = new Set(incoming.getAll("event").filter(Boolean));
const fields = ["younger", "older", "width", "rule"];
const values = () => Object.fromEntries(fields.map(name => {
  const input = get("age-" + name);
  return [name, name === "rule" ? input.value : input.valueAsNumber];
}));

function validate() {
  const chosen = [...picks];
  const settings = values();
  const link = new URL("ages.html", location.href);
  const params = link.searchParams;
  for (const [key, control] of Object.entries(filters)) if (control.value) params.set(key, control.value);
  for (const name of fields) params.set(name, get("age-" + name).value);
  for (const id of picks) params.append("event", id);
  params.set("catalog", snapshot);
  link.hash = location.hash;
  get("share-view").href = link.href;
  history.replaceState(null, "", link);
  get("duplicate-warning").textContent = ageWarnings(chosen).join(" ");
  get("selection-status").textContent = get("coverage-warning").textContent = get("age-scale").textContent = "";
  get("compare-open").disabled = true;
  try {
    if (chosen.some(id => !byId.has(id))) throw new Error("A linked age series is unavailable. Remove it to continue.");
    validateOptions({ ...defaults, ...settings });
    const years = Math.abs(tick(settings.width));
    get("age-scale").textContent = "Maximum span of " + years.toLocaleString("en-US") + (years === 1 ? " year." : " years.");
    const empty = chosen.filter(id => !isModel(id)).map(id => byId.get(id)).filter(row =>
      !row.spans.some(([a, b]) => settings.rule === "guaranteed"
        ? a >= settings.younger && b <= settings.older : a <= settings.older && b >= settings.younger));
    if (empty.length) get("coverage-warning").textContent = "No usable records in this age span for " +
      empty.map(row => row.label).join(", ") + ".";
    get("compare-open").disabled = picks.size < 2;
  } catch (error) {
    get("selection-status").textContent = error.message;
  }
}

function select() {
  for (const item of byId.values()) item.input.checked = picks.has(item.id);
  get("chosen-series").replaceChildren(...Array.from(picks, id => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = byId.get(id)?.label ?? id;
    button.setAttribute("aria-label", "Remove " + button.textContent);
    button.addEventListener("click", () => {
      picks.delete(id);
      select();
      (get("chosen-series").firstElementChild ?? get("comparison-title")).focus();
    });
    return button;
  }));
  get("jump-choices").hidden = get("clear-series").disabled = !picks.size;
  get("jump-choices").textContent = "Review selection (" + picks.size + ") ↓";
  get("selection-hint").hidden = picks.size >= 2;
  validate();
}

function filter() {
  const words = normalize(filters.q.value.trim()).split(/\s+/);
  const age = filters.at.valueAsNumber;
  const hasAge = filters.at.value !== "" || filters.at.validity.badInput;
  const invalid = hasAge && !validAge(age);
  filters.at.setAttribute("aria-invalid", String(invalid));
  let count = 0;
  for (const { element, text, spans } of records) {
    const { topic, kind } = element.dataset;
    element.hidden = invalid || (filters.topic.value && filters.topic.value !== topic) ||
      (filters.kind.value && filters.kind.value !== kind) || !words.every(word => text.includes(word)) ||
      (hasAge && !spans.some(([a, b]) => a <= age && age <= b));
    if (!element.hidden) count++;
  }
  get("source-count").textContent = invalid ? "Enter an age from 0 to 550 Ma in whole years." :
    count + " of " + records.length + " age series";
  validate();
}

for (const key of ["topic", "kind"]) {
  const values = new Set(records.map(row => row.element.dataset[key]));
  for (const value of [...values].sort()) filters[key].add(new Option(value, value));
}
for (const [key, control] of Object.entries(filters)) {
  if (incoming.has(key)) control.value = incoming.get(key);
  control.addEventListener("input", filter);
}
for (const name of fields) {
  const control = get("age-" + name);
  if (incoming.has(name)) control.value = incoming.get(name);
  control.addEventListener("input", validate);
}
for (const { id, input } of byId.values()) {
  input.disabled = false;
  input.addEventListener("change", () => {
    if (input.checked) picks.add(id);
    else picks.delete(id);
    select();
  });
}
get("reset-filters").addEventListener("click", () => {
  for (const control of Object.values(filters)) control.value = "";
  filter();
});
get("clear-series").addEventListener("click", () => {
  picks.clear();
  select();
});
for (const button of document.querySelectorAll("[data-example]")) {
  button.addEventListener("click", () => {
    const { ids, options } = presetSelection(button.dataset.example);
    picks.clear();
    for (const id of ids) picks.add(id);
    for (const key of fields) get("age-" + key).value = options[key];
    select();
    get("comparison-title").focus();
  });
}
get("compare-series").addEventListener("submit", event => {
  event.preventDefault();
  if (!get("compare-open").disabled) location.href = "../deep-time.html?" +
    ageQuery([...picks], values(), snapshot) + "#deep-findings";
});
for (const id of ["filters", "examples", "comparison"]) get(id).hidden = false;
get("catalog-change").hidden = !incoming.has("catalog") || incoming.get("catalog") === snapshot;
filter();
select();
if (location.hash === "#comparison") requestAnimationFrame(() => get("comparison").scrollIntoView({ block: "start" }));
