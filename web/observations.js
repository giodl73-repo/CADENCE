import { reports } from "./eclipse-observations.js";

const rows = document.getElementById("observation-rows");
const status = document.getElementById("observation-status");

function addLink(cell, label, url) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = label;
  if (cell.childNodes.length) cell.append(" · ");
  cell.append(link);
}

const solarDates = new Map();
try {
  const response = await fetch("data/eclipses-five-millennia.tsv");
  if (!response.ok) throw new Error();
  const text = await response.text();
  for (const line of text.split(/\r?\n/)) {
    const [event, date, source] = line.split("\t");
    if (event === "Solar eclipse (five-millennium model)") solarDates.set(date, source);
  }
} catch {
  status.textContent = "NASA’s archive could not load. The original reports and dates are still listed below.";
}
let matches = 0;
for (const report of reports) {
  const row = document.createElement("tr");
  for (const value of [
    report.place + " · " + report.record, report.julian + " " + report.year, report.date,
    solarDates.has(report.date) ? "Same day" : "—",
  ]) row.insertCell().textContent = value;
  const links = row.insertCell();
  addLink(links, "Report", report.source);
  if (solarDates.has(report.date)) {
    matches++;
    addLink(links, "NASA catalog", solarDates.get(report.date));
    addLink(links, "Open overlap query", "overlap.html?report=" + encodeURIComponent(report.id));
  }
  rows.append(row);
}
if (solarDates.size) status.textContent = `${matches} of ${reports.length} reports have a solar eclipse on the same normalized date in the NASA catalog.`;
