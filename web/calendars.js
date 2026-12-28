import { calendarEvents } from "./calendar-series.js";

const year = document.getElementById("calendar-year");
const table = document.getElementById("calendar-rows");
const status = document.getElementById("calendar-status");
const requested = new URLSearchParams(location.search).get("year");
if (requested) year.value = requested;

function render() {
  table.replaceChildren();
  try {
    const events = calendarEvents(year.valueAsNumber);
    for (const { date, event, detail, source } of events) {
      const row = table.insertRow();
      row.insertCell().textContent = date;
      const citation = document.createElement("a");
      citation.href = source;
      citation.textContent = event;
      row.insertCell().append(citation);
      row.insertCell().textContent = detail;
      const link = document.createElement("a");
      const settings = new URLSearchParams({ calendar: year.value, before: date, days: "3" });
      settings.append("event", event);
      settings.append("event", "New Moon");
      link.href = "overlap.html?" + settings;
      link.textContent = "Find overlaps";
      link.setAttribute("aria-label", "Compare " + event + " with New Moon");
      row.insertCell().append(link);
    }
    status.textContent = events.length + " dates in " + year.value + ".";
  } catch (error) {
    status.textContent = error.message;
  }
}
year.addEventListener("input", render);
render();
