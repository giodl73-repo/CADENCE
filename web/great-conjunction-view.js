import { latestGreatConjunctionMatch } from "./great-conjunction.js";

const form = document.getElementById("great-conjunction-form");
const status = document.getElementById("great-conjunction-status");
const results = document.getElementById("great-conjunction-results");
const link = document.getElementById("great-conjunction-link");
const names = ["firstYear", "lastYear", "hours"];
const query = new URLSearchParams(location.search);
const submit = form.querySelector("button");
let cache;

function calculate(firstYear, lastYear) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./great-conjunction-worker.js", import.meta.url));
    worker.onmessage = ({ data }) => {
      worker.terminate();
      if (data.error) reject(new Error(data.error));
      else resolve(data.events);
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new Error("The conjunction search could not load."));
    };
    worker.postMessage({ firstYear, lastYear });
  });
}

for (const name of names) {
  if (query.has(name)) form.elements.namedItem(name).value = query.get(name);
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const [firstYear, lastYear, hours] = names.map(name => form.elements.namedItem(name).valueAsNumber);
  const params = new URLSearchParams({ firstYear, lastYear, hours });
  results.replaceChildren();
  link.hidden = true;
  submit.disabled = true;
  try {
    if (cache?.firstYear !== firstYear || cache?.lastYear !== lastYear) {
      status.textContent = "Searching " + firstYear + "–" + lastYear + "…";
      cache = { firstYear, lastYear, events: await calculate(firstYear, lastYear) };
    }
    const matches = latestGreatConjunctionMatch(cache.events, hours);
    const span = matches.length ? (matches[1].time - matches[0].time) / 3600000 : 0;
    status.textContent = matches.length ? "Latest match spans " + span.toFixed(2) + " hours."
      : "No match within " + hours + " hours in " + firstYear + "–" + lastYear + ".";
    for (const match of matches) {
      const item = document.createElement("li");
      item.textContent = match.label + " · " + new Date(match.time).toISOString().slice(0, 16).replace("T", " ") + " UTC";
      results.append(item);
    }
    link.href = "conjunctions.html?" + params + "#great-conjunction-search";
    link.hidden = false;
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});
if (names.every(name => query.has(name))) form.requestSubmit();
