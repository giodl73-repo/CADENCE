import { setAngularTrace } from "./conjunction-trace.js";

const get = id => document.getElementById(id);
const names = ["Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const search = get("sky-search");
const cancel = get("sky-cancel");
const status = get("sky-status");
let worker;
const share = get("sky-share");
const transfer = get("sky-transfer");
const fieldIds = ["sky-first", "sky-second", "sky-third", "sky-start", "sky-end", "sky-limit",
  "sky-lat", "sky-lon", "sky-alt"];

for (const [id, initial] of [["sky-first", "Moon"], ["sky-second", "Venus"], ["sky-third", "Jupiter"]]) {
  const field = get(id);
  const choices = id === "sky-third" ? ["", ...names] : names;
  for (const name of choices) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name || "None";
    field.append(option);
  }
  field.value = initial;
}

function readDate(value) {
  const date = value.trim();
  if (!/^(?:\d{4}|[+-]\d{6})-\d{2}-\d{2}$/.test(date)) return NaN;
  const time = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(time) || new Date(time).toISOString().split("T")[0] !== date) return NaN;
  const year = new Date(time).getUTCFullYear();
  return year >= -2000 && year <= 2200 ? time : NaN;
}

function request() {
  const bodies = ["sky-first", "sky-second", "sky-third"].map(id => get(id).value).filter(Boolean);
  if (new Set(bodies).size !== bodies.length) throw new Error("Choose distinct bodies.");
  const start = readDate(get("sky-start").value);
  const endDate = readDate(get("sky-end").value);
  if (!Number.isFinite(start) || !Number.isFinite(endDate) || endDate < start) {
    throw new Error("Enter valid ISO dates from astronomical year −2000 through 2200.");
  }
  const day = 86400000;
  if (endDate - start >= 4384 * day) throw new Error("Limit each search to 12 years.");
  return { bodies, start, end: endDate + day - 1,
    latitude: get("sky-lat").valueAsNumber, longitude: get("sky-lon").valueAsNumber,
    minAltitude: get("sky-alt").valueAsNumber, limit: get("sky-limit").valueAsNumber,
    visibleOnly: get("sky-visible").checked };
}

function finish() {
  worker?.terminate();
  worker = undefined;
  search.disabled = false;
  cancel.disabled = true;
}

function show(matches) {
  const rows = matches.map(match => {
    const row = document.createElement("tr");
    const instant = match.time.slice(0, -8).replace("T", " ") + " UT";
    const pairs = match.pairs.map(pair => `${pair.first}–${pair.second}: ${pair.degrees.toFixed(2)}°`);
    const altitudes = match.positions.map(body => `${body.name}: ${body.altitude.toFixed(1)}° / ${body.azimuth.toFixed(1)}°`);
    const opportunity = match.opportunity;
    const observingTime = opportunity
      ? opportunity.time.slice(0, -8).replace("T", " ") + " UT · " + opportunity.widest.toFixed(2) + "°"
      : "None found within cutoffs";
    for (const entry of [
      instant, match.widest.toFixed(2) + "°", pairs.join("\n"), altitudes.join("\n"),
      match.sun.toFixed(1) + "°", observingTime,
    ]) row.insertCell().textContent = entry;
    return row;
  });
  get("sky-rows").replaceChildren(...rows);
  get("sky-results").hidden = !rows.length;
  status.textContent = rows.length
    ? `Showing ${rows.length} matching approaches, up to 12.`
    : "No matching closest approach found. Try a wider angle, another date range, or fewer visibility constraints.";
}

function run() {
  get("sky-results").hidden = true;
  transfer.hidden = true;
  share.hidden = true;
  setAngularTrace();
  try {
    if (!get("sky-query").checkValidity()) throw new Error("Check the angle, location and altitude inputs.");
    const query = request();
    const saved = new URL(location.pathname, location.origin);
    for (const id of fieldIds) saved.searchParams.set(id, get(id).value);
    if (query.visibleOnly) saved.searchParams.set("visible", "1");
    share.href = saved.href;
    share.hidden = false;
    search.disabled = true;
    cancel.disabled = false;
    status.textContent = "Searching the ephemeris…";
    const running = new Worker(new URL("conjunction-worker.js", import.meta.url));
    worker = running;
    running.onmessage = ({ data }) => {
      if (worker !== running) return;
      finish();
      if (data.error) status.textContent = data.error;
      else {
        show(data.matches);
        if (data.matches.length) {
          setAngularTrace(query, data.matches);
          const target = new URL("overlap.html", import.meta.url);
          target.searchParams.set("sky", query.bodies.join("–") + " close approach");
          target.searchParams.set("skySource", saved.search);
          for (const date of new Set(data.matches.map(match => match.time.split("T")[0]))) {
            target.searchParams.append("skyDate", date);
          }
          transfer.href = target.href;
          transfer.hidden = false;
        }
      }
    };
    running.onerror = () => {
      if (worker !== running) return;
      finish();
      status.textContent = "The sky calculation could not start. Reload and try again.";
    };
    running.postMessage(query);
  } catch (error) {
    finish();
    status.textContent = error.message;
  }
}

get("sky-query").addEventListener("submit", event => {
  event.preventDefault();
  run();
});
cancel.addEventListener("click", () => {
  finish();
  status.textContent = "Search canceled.";
});
function example(settings) {
  finish();
  for (const [id, value] of Object.entries(settings)) get(id).value = value;
  get("sky-visible").checked = false;
  run();
}
get("sky-example").addEventListener("click", () => {
  example({
    "sky-first": "Jupiter", "sky-second": "Saturn", "sky-third": "",
    "sky-start": "2020-12-17", "sky-end": "2020-12-25", "sky-limit": "0.25",
  });
});
get("sky-triple-example").addEventListener("click", () => {
  example({
    "sky-first": "Moon", "sky-second": "Mercury", "sky-third": "Venus",
    "sky-start": "2020-05-22", "sky-end": "2020-05-25", "sky-limit": "6",
    "sky-lat": "37.77", "sky-lon": "-122.42", "sky-alt": "5",
  });
});
const saved = new URLSearchParams(location.search);
for (const id of fieldIds) if (saved.has(id)) get(id).value = saved.get(id);
get("sky-visible").checked = saved.get("visible") === "1";
run();
