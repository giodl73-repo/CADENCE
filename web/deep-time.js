import { ageQuery, alternativeBounds, alternativeChronology, defaults, loadAgeSources, presetSelection, presets, readAges, sunlightMeasures, validateOptions } from "./deep-time-data.js";
import { ageCredits, makeBundle, restoreBundle } from "./deep-time-bundle.js";
import { compareAges, matchingRecords, minimumSpan, shiftedBaseline } from "./deep-time-search.js";
import { clearResults, showDirections, showGlacialStudy, showOffsets, showResults, sourceList } from "./deep-time-view.js";
import { glacialCsv, glacialStudy, isOnset, lagCsv } from "./glacial-chronology.js";
import { directionCsv, directionFields, directionStudy } from "./deep-time-directions.js";
import { trialPanel } from "./glacial-trials-view.js";
import { omissionPanel } from "./deep-time-omission-view.js";

const get = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const showOmissions = omissionPanel(params, download, ids => {
  if (!ids.includes(movingSeries)) movingSeries = undefined;
  setSelected(ids);
  get("deep-result").focus();
});
const live = await loadAgeSources();
const { catalog } = live;
const fields = Object.keys(defaults);
const example = params.get("example");
const initial = presetSelection(Object.hasOwn(presets, example) ? example : "earth", params);
const selected = new Set(params.has("event") ? params.getAll("event").filter(Boolean) :
  example && !Object.hasOwn(presets, example) ? [] : initial.ids);
let comparison;
let credits;
let baseline;
let offsets;
let movingSeries = params.get("move");
let savedMovingSeries;
let replay;
let savedLive;
let previousSources;
const directions = get("deep-directions");
let study;
let glacial;
function inspectOffset(kyr) {
  const slider = get("deep-lag");
  if (!Number.isInteger(kyr) || kyr < Number(slider.min) || kyr > Number(slider.max) ||
      get("deep-onsets").hidden || get("deep-lag-controls").hidden) return;
  get("deep-lags").open = true;
  slider.value = kyr;
  slider.dispatchEvent(new Event("input"));
}

const updateTrials = trialPanel(live, (ids, stay, lag) => {
  movingSeries = ids.at(-1);
  setSelected(ids);
  if (!stay) inspectOffset(lag);
  const target = get(stay ? "deep-trials" : "deep-lags");
  target.scrollIntoView({ block: "start" });
  if (stay) get("deep-trials").querySelector("summary").focus({ preventScroll: true });
  else get("deep-lag").focus({ preventScroll: true });
}, download);

function inputValues() {
  return Object.fromEntries(fields.map(key => [key, get("deep-" + key).value]));
}

function setFields(values) {
  for (const key of fields) get("deep-" + key).value = values[key] ?? defaults[key];
}

function selection() {
  return replay ? replay.comparison.series : Array.from(selected, id => live.groups.get(id)).filter(Boolean);
}

function setSelected(ids) {
  selected.clear();
  for (const id of ids) selected.add(id);
  renderOptions();
  render();
}

function switchSeries(ids) {
  const index = [...selected].indexOf(movingSeries);
  if (index !== -1) movingSeries = ids[index];
  setSelected(ids);
  get("deep-result").focus();
}

function solarChoices(onset) {
  const choices = get("deep-solar-choices");
  const select = get("deep-solar-measure");
  choices.hidden = true;
  if (replay) return;
  const measures = [
    ["Precession low and tilt high", presets.terminations[0].slice(0, 2)],
    ...sunlightMeasures.map(([id, label]) => [label + " · high", [id + "High"]]),
    ...sunlightMeasures.map(([id, label]) => [label + " · low", [id + "Low"]]),
  ].filter(([, ids]) => ids.every(id => live.groups.has(id)));
  const active = measures.findIndex(([, ids]) => ids.length + 1 === selected.size && ids.every(id => selected.has(id)));
  if (active === -1) return;
  select.replaceChildren(...measures.map(([label, ids]) => new Option(label, ids[0])));
  select.selectedIndex = active;
  select.onchange = () => {
    const ids = measures[select.selectedIndex][1];
    if (movingSeries !== onset) movingSeries = ids[0];
    setSelected([...ids, onset]);
    select.focus();
  };
  choices.hidden = false;
}

function renderOptions() {
  const sections = new Map();
  const list = get("deep-options");
  list.replaceChildren();
  for (const { id, label, topic } of live.groups.values()) {
    if (!sections.has(topic)) {
      const heading = document.createElement("h3");
      heading.textContent = topic;
      const controls = document.createElement("div");
      controls.className = "event-options";
      list.append(heading, controls);
      sections.set(topic, controls);
    }
    const row = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = id;
    input.checked = selected.has(id);
    input.addEventListener("change", () => {
      if (input.checked) selected.add(id);
      else selected.delete(id);
      render();
    });
    row.append(input, " " + label);
    sections.get(topic).append(row);
  }
}

function renderSources(groups) {
  const ids = replay ? groups.map(row => row.id) : [...selected];
  const summary = get("deep-selected");
  summary.replaceChildren(...ids.map(id => {
    const control = document.createElement(replay ? "span" : "button");
    const label = groups.find(row => row.id === id)?.label ?? id;
    control.textContent = label;
    if (!replay) {
      control.type = "button";
      control.textContent += " ×";
      control.setAttribute("aria-label", "Remove " + label);
      control.addEventListener("click", () => {
        setSelected(ids.filter(item => item !== id));
        (summary.firstElementChild ?? get("deep-picker").querySelector("summary")).focus();
      });
    }
    return control;
  }));
  credits = replay ? replay.credits : ageCredits(catalog, groups);
  if (!previousSources || previousSources.length !== groups.length || groups.some((row, i) => row !== previousSources[i])) {
    sourceList(groups, credits, Boolean(replay));
    previousSources = groups;
  }
  const share = get("deep-share");
  share.hidden = Boolean(replay) || ids.some(id => id.startsWith("custom:"));
  if (share.hidden) share.removeAttribute("href");
  else {
    const query = ageQuery(ids, inputValues(), catalog?.snapshot);
    if (movingSeries && ids.includes(movingSeries)) query.set("move", movingSeries);
    share.href = "deep-time.html?" + query + "#deep-findings";
  }
}

function showAlternative(other, nevada) {
  if (!other || other.some(id => !live.groups.has(id))) return;
  const alternate = compareAges(other.map(id => live.groups.get(id)), comparison.options, comparison.variants);
  const target = nevada ?
    (other.some(id => id.startsWith("dh2") && id.endsWith("Bounds")) ? "2σ dating bounds" : "sample brackets") :
    (other.some(id => id.startsWith("lr04") && id.endsWith("Untuned")) ? "sedimentation ages" : "orbitally tuned ages");
  const minimum = minimumSpan(alternate);
  const counts = matchingRecords(alternate, alternate.settings.width)
    .filter(row => row.id.startsWith(nevada ? "dh2" : "lr04"))
    .map(row => row.matched + " of " + row.eligible + " " + (row.id.includes("High") ? "highs" : "lows"));
  get(nevada ? "deep-other-bounds" : "deep-alternate").textContent = "Using the " + target + " gives a match for " + counts.join(" and ") +
    ". " + (minimum === null ? "No complete comparison fits these bounds." :
      "Smallest span · " + minimum.toLocaleString("en-US") + (minimum === 1 ? " year." : " years."));
  const swap = get(nevada ? "deep-swap-bounds" : "deep-swap-ages");
  swap.textContent = "Use " + target;
  swap.onclick = () => switchSeries(other);
  get(nevada ? "deep-dating" : "deep-chronology").hidden = false;
}

function renderDirections() {
  if (directions.hidden || !directions.open || study) return;
  study = directionStudy(comparison, live.groups);
  showDirections(study, ids => {
    directions.open = false;
    switchSeries(ids);
  });
}

directions.addEventListener("toggle", renderDirections);
get("deep-lag-download").addEventListener("click", () => {
  if (glacial?.scanSize) download(
    new Blob([lagCsv(comparison, glacial, credits?.snapshot)], { type: "text/csv;charset=utf-8" }),
    "cadence-glacial-lags.csv");
});
get("deep-onset-download").addEventListener("click", () => {
  if (comparison && !get("deep-onsets").hidden) download(
    new Blob([glacialCsv(comparison)], { type: "text/csv;charset=utf-8" }), "cadence-glacial-histories.csv");
});
get("deep-direction-download").addEventListener("click", () => {
  if (study) download(new Blob([directionCsv(study, catalog?.snapshot)], { type: "text/csv;charset=utf-8" }),
    "cadence-highs-and-lows.csv");
});

function render() {
  study = undefined;
  glacial = undefined;
  directions.hidden = true;
  get("deep-onsets").hidden = true;
  baseline = comparison = offsets = undefined;
  get("deep-shift").disabled = get("download-deep-bundle").disabled = true;
  get("deep-baseline").textContent = "";
  get("deep-chronology").hidden = get("deep-dating").hidden = true;
  const groups = selection();
  renderSources(groups);
  try {
    if (!replay && groups.length !== selected.size) throw new Error("A selected series is missing. Import the source TSV or remove the selection.");
    if (groups.length < 2) throw new Error("Choose at least two series.");
    const values = Object.fromEntries(fields.map(key => {
      const field = get("deep-" + key);
      return [key, key === "rule" ? field.value : field.valueAsNumber];
    }));
    const options = validateOptions(values);
    comparison = compareAges(groups, options, replay?.comparison.variants);
  } catch (error) {
    updateTrials();
    showOmissions();
    clearResults();
    get("deep-result").textContent = error.message;
    return;
  }
  showResults(comparison);
  showOmissions(comparison, credits?.snapshot, Boolean(replay));
  glacial = glacialStudy(comparison);
  updateTrials(comparison, replay ? undefined : glacial);
  if (glacial) {
    const other = glacial.id === "terminationFull" ? "terminationAll" : "terminationFull";
    const swap = !replay && live.groups.has(other) ?
      () => switchSeries([...selected].map(id => isOnset(id) ? other : id)) : null;
    showGlacialStudy(comparison, glacial, swap);
    solarChoices(glacial.id);
  }
  if (!replay) {
    showAlternative(alternativeChronology([...selected]), false);
    showAlternative(alternativeBounds([...selected]), true);
    const fields = directionFields([...selected], live.groups);
    if (fields.length) {
      directions.hidden = false;
      get("deep-direction-title").textContent = "Compare all " + 2 ** fields.length + " choices of highs and lows";
      renderDirections();
    }
  }
  get("deep-bounds-link").hidden = get("deep-dating").hidden;
  get("deep-clock-link").hidden = get("deep-chronology").hidden;
  offsets = showOffsets(comparison, movingSeries);
  get("download-deep-bundle").disabled = false;
  const { scenarios, settings } = comparison;
  get("deep-shift").disabled = settings.last - settings.first < 2 || !scenarios.some(groups => groups.every(rows => rows.length));
}

function runBaseline() {
  if (!comparison) return;
  const { scenarios, settings } = comparison;
  baseline = shiftedBaseline(scenarios, settings);
  const { observed, accepted, atLeast } = baseline;
  let text = observed + " of " + scenarios.length + " unshifted scenarios produce a joint match. ";
  text += accepted ? atLeast + " of " + accepted + " accepted shifts match or exceed that support." :
    "No shifts could preserve the complete ranges. Try broader age bounds.";
  text += " Shifts that split an age range at the timeline boundary were skipped.";
  if (replay?.baseline && JSON.stringify(comparison.options) === JSON.stringify(replay.comparison.options)) {
    text += Object.keys(baseline).every(key => baseline[key] === replay.baseline[key])
      ? " The saved timing-shift result agrees." : " The saved timing-shift result differs.";
  }
  get("deep-baseline").textContent = text;
}

function showSnapshot() {
  const snapshot = catalog?.snapshot;
  const changed = params.has("catalog") && params.get("catalog") !== snapshot;
  const status = !snapshot ? "Catalog unavailable. Individual source labels remain available." :
    (changed ? "This link used another snapshot. " : "") + "Live dataset snapshot " + snapshot.slice(0, 12) + ".";
  get("deep-snapshot").textContent = [status, ...live.errors].join(" ");
  get("deep-snapshot").hidden = Boolean(replay);
}

function switchMode(saved) {
  if (!replay && saved) {
    savedLive = inputValues();
    savedMovingSeries = movingSeries;
  }
  replay = saved;
  const active = Boolean(saved);
  get("deep-presets").hidden = get("deep-picker").hidden = active;
  get("deep-live").hidden = get("deep-replay-note").hidden = !active;
  for (const key of ["import", "radial", "vertical", "phase"]) get("deep-" + key).disabled = active;
  const note = get("deep-replay-note");
  const status = get("deep-bundle-status");
  if (active) {
    const { credits, comparison, resultChanged, variantsChanged } = saved;
    const messages = ["Replaying saved records. Adjust the age window or rule to test these same inputs."];
    messages.push(resultChanged ? "The recomputed result differs from the saved result." :
      "The original settings reproduce the saved windows.");
    if (variantsChanged) messages.push("The current teaching model differs. Replay uses the saved variant ages.");
    if (!credits) messages.push("This bundle has no archive credits.");
    else if (credits.snapshot !== catalog?.snapshot) messages.push("This file uses a different or unavailable snapshot.");
    if (saved.baseline) messages.push("Run timing shifts to compare the saved baseline.");
    if (saved.offsetsChanged) messages.push("The saved offset counts differ from the recomputed counts.");
    movingSeries = saved.offsets?.id;
    note.textContent = status.textContent = messages.join(" ");
    setFields(comparison.options);
  } else {
    setFields(savedLive);
    movingSeries = savedMovingSeries;
    note.textContent = "";
    status.textContent = "Live selection restored.";
  }
  showSnapshot();
  previousSources = undefined;
  render();
}

function download(file, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

get("download-deep-bundle").addEventListener("click", () => {
  if (!comparison) return;
  const payload = makeBundle(comparison, credits, baseline, offsets);
  download(new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json" }), "cadence-deep-time.json");
});

get("open-deep-bundle").addEventListener("change", async event => {
  const input = event.currentTarget;
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  try {
    const saved = restoreBundle(JSON.parse(await file.text()));
    switchMode(saved);
  } catch (error) {
    get("deep-bundle-status").textContent = error instanceof SyntaxError ? "This file is not valid JSON." : error.message;
  }
});

get("deep-import").addEventListener("change", async event => {
  const input = event.currentTarget;
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  const status = get("deep-import-status");
  try {
    const groups = readAges(await file.text());
    if (replay) return;
    for (const [id, group] of groups) live.groups.set(id, group);
    const count = [...groups.values()].reduce((n, group) => n + group.entries.length, 0);
    status.textContent = "Loaded " + count + " age records. Choose them under Your records. Save a bundle to include selected rows.";
    get("deep-picker").open = true;
    renderOptions();
    render();
  } catch (error) {
    status.textContent = error.message;
  }
});

for (const name of Object.keys(presets)) {
  const button = get("deep-" + name);
  const { ids, options } = presetSelection(name);
  button.disabled = ids.some(id => !live.groups.has(id));
  button.addEventListener("click", () => {
    movingSeries = undefined;
    setFields(options);
    setSelected(ids);
  });
}
get("deep-clear").addEventListener("click", () => setSelected([]));
get("deep-shift").addEventListener("click", runBaseline);
get("deep-offset-series").addEventListener("change", event => {
  if (!comparison) return;
  movingSeries = event.target.value;
  offsets = showOffsets(comparison, movingSeries);
  renderSources(selection());
});
get("deep-live").addEventListener("click", () => switchMode(undefined));
for (const name of fields) get("deep-" + name).addEventListener("input", render);
setFields({ ...initial.options, ...Object.fromEntries(params) });
showSnapshot();
renderOptions();
render();
if (params.has("lag")) inspectOffset(Number(params.get("lag")));
// The browser can resolve a fragment before the age files arrive. Scroll
// only after the chosen panel and chart have acquired their final height.
if (location.hash.startsWith("#deep-")) {
  const target = get(location.hash.slice(1));
  if (target) {
    for (let el = target; el; el = el.parentElement) if (el.tagName === "DETAILS") el.open = true;
    renderDirections();
    requestAnimationFrame(() => {
      if (target.matches(":target") && !target.hidden) target.scrollIntoView({ block: "start" });
    });
  }
}
