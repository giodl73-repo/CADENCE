import { dayNames, monthNames, dayToIso, roundDays, roundPattern } from "./maya-calendar.js";

const get = id => document.getElementById(id);
const dayInput = get("maya-day");
const status = get("maya-status");
const overlap = get("maya-overlap");
const fields = ["number", "name", "month", "day", "correlation"];
let model;

for (const [key, labels, initial] of [["name", dayNames, 19], ["month", monthNames, 13]]) {
  const select = get("maya-" + key);
  for (const [index, text] of labels.entries()) {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = text;
    select.append(option);
  }
  select.value = initial;
}

function renderCalendar() {
  const month = Number(get("maya-month").value);
  const values = Object.fromEntries(fields.map(key => {
    const control = get("maya-" + key);
    return [key, control.value === "" ? NaN : Number(control.value)];
  }));
  dayInput.max = month === 18 ? 4 : 19;
  get("maya-returns").replaceChildren();
  overlap.hidden = true;
  try {
    const cutoff = get("maya-cutoff").value.trim();
    const cutoffTime = Date.parse(cutoff + "T00:00:00Z");
    if (!Number.isFinite(cutoffTime) || new Date(cutoffTime).toISOString().split("T")[0] !== cutoff) {
      throw new Error("Enter a valid ISO cutoff date.");
    }
    const year = new Date(cutoffTime).getUTCFullYear();
    if (year < -2500 || year > 3000) throw new Error("Choose a cutoff between astronomical years −2500 and 3000.");
    const { origin, label } = roundPattern(model, values);
    const latest = origin + roundDays * Math.floor((cutoffTime / 86400000 - origin) / roundDays);
    const items = Array.from({ length: 5 }, (_, i) => {
      const item = document.createElement("li");
      item.textContent = dayToIso(latest - i * roundDays);
      return item;
    });
    get("maya-returns").replaceChildren(...items);
    status.textContent = label + " · five latest calendar returns";
    overlap.href = "overlap.html?" + new URLSearchParams({ maya: "round", ...values, cutoff });
    overlap.hidden = false;
  } catch (error) {
    status.textContent = error.message;
  }
}

function renderVenus() {
  const count = get("venus-rounds").valueAsNumber;
  const days = count * 584;
  get("venus-round-count").textContent = count + " periods";
  const calendar = days % 365 === 0 ? ` · ${days / 365} Haab years` : "";
  const round = days % roundDays === 0 ? ` · ${days / roundDays} Calendar Rounds` : "";
  get("venus-round-summary").textContent = `${days.toLocaleString("en-US")} canonical days${calendar}${round}. The 584-day count runs ${(count * (584 - 583.92)).toFixed(2)} days longer than the modern mean over this interval.`;
}

try {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error();
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  for (const key of [...fields, "cutoff"]) get("maya-" + key).addEventListener("input", renderCalendar);
  renderCalendar();
} catch {
  status.textContent = "The Rust calculator could not load. See the guide for the calendar rules.";
}
get("venus-rounds").addEventListener("input", renderVenus);
renderVenus();
