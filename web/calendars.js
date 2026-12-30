import { calendarEvents } from "./calendar-series.js";
import { calendarMonths } from "./history-model.js";
import { tableRows } from "./field-tools.js";

const year = document.getElementById("calendar-year");
const table = document.getElementById("calendar-rows");
const status = document.getElementById("calendar-status");
const requested = new URLSearchParams(location.search).get("year");
if (requested) year.value = requested;

function render() {
  table.replaceChildren();
  const drift = document.getElementById("calendar-drift");
  const civil = document.getElementById("civil-rows");
  drift.textContent = "";
  civil.replaceChildren();
  try {
    const events = calendarEvents(year.valueAsNumber);
    const months = calendarMonths(year.valueAsNumber);
    drift.textContent = year.value + " has " + months.days + " days, " + months.excess.toFixed(3) +
      " days more than twelve mean lunations.";
    tableRows(civil, "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").map((name, i) =>
      [name, months.lengths[i], months.differences[i].toFixed(3)]));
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
if (location.hash === "#lunations") document.getElementById("lunations").open = true;
render();
