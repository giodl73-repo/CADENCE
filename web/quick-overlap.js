import { findLatest, parseDay, readEvents } from "./overlap-events.js";
import { matchingEnds } from "./overlap-windows.js";

const get = id => document.getElementById(id);
const selects = [get("quick-first"), get("quick-second"), get("quick-third")];
const firstDate = get("quick-from");
const lastDate = get("quick-through");
const days = get("quick-days");
const status = get("quick-result");
const list = get("quick-witnesses");
const constraint = get("quick-constraint");
const link = get("quick-open");
const displayName = name => name.replace(/ \(ephemeris\)$/, "");

async function start() {
  const response = await fetch(new URL("data/modeled-events.tsv", import.meta.url));
  if (!response.ok) throw new Error("Could not load modeled dates. Try the full explorer.");
  const events = readEvents(await response.text());
  const byName = new Map();
  for (const event of events) {
    if (!byName.has(event.event)) byName.set(event.event, []);
    byName.get(event.event).push(event);
  }
  for (const name of [...byName.keys()].sort()) {
    for (const select of selects) select.add(new Option(displayName(name), name));
  }
  selects[0].value = "Earth perihelion (ephemeris)";
  selects[1].value = "December solstice (ephemeris)";

  function search() {
    list.replaceChildren();
    list.hidden = true;
    constraint.hidden = true;
    link.href = "overlap.html";
    link.textContent = "Open the full overlap explorer";
    const names = selects.map(select => select.value).filter(Boolean);
    const picks = new Set(names);
    const first = parseDay(firstDate.value), last = parseDay(lastDate.value);
    const width = days.valueAsNumber;
    if (picks.size !== names.length) {
      status.textContent = "Choose a different event in each field.";
      return;
    }
    if (!(first <= last) || !Number.isSafeInteger(width) || width < 0) {
      status.textContent = "Enter a date range in order and a nonnegative whole number of days.";
      return;
    }
    const series = names.map(name => byName.get(name).filter(event => event.day >= first && event.day <= last));
    const group = findLatest(series.flat(), picks, last, width);
    if (group.length) {
      const span = group.at(-1).day - group[0].day;
      status.textContent = `Latest match: ${group[0].date} to ${group.at(-1).date} · ${span} calendar days.`;
      for (const event of group) {
        const item = document.createElement("li");
        item.textContent = `${event.date} · ${displayName(event.event)}`;
        list.append(item);
      }
      list.hidden = false;
    } else {
      status.textContent = "No match in this date range at the selected tolerance.";
    }
    if (names.length === 3) {
      const count = records => matchingEnds(records, width, true, first, last, false)
        .reduce((sum, [from, to]) => sum + to - from + 1, 0);
      const pairCount = count(series.slice(0, 2));
      const tripleCount = count(series);
      constraint.textContent = `${tripleCount.toLocaleString()} of ${pairCount.toLocaleString()} eligible window end dates also include ${displayName(names[2])}.`;
      constraint.hidden = false;
    }
    const params = new URLSearchParams({ modeled: "1", after: firstDate.value, before: lastDate.value, days: width });
    for (const name of names) params.append("event", name);
    link.href = `overlap.html?${params}#event-result-title`;
    link.textContent = "Open this search in the full explorer";
  }

  const form = get("quick-overlap");
  const inputs = get("quick-inputs");
  inputs.disabled = false;
  form.addEventListener("change", search);
  form.addEventListener("submit", event => {
    event.preventDefault();
    search();
  });
  search();
}

start().catch(error => { status.textContent = error.message; });
