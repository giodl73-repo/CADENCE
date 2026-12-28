// Regenerate the optional overlap archive with the pinned browser ephemeris.
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const astronomy = require("../web/vendor/astronomy-engine-2.1.19.js");

const start = new Date("1900-01-01T00:00:00Z");
const stop = new Date("2101-01-01T00:00:00Z");
const source = "https://www.npmjs.com/package/astronomy-engine/v/2.1.19";
const records = [];

function add(name, time) {
  if (time.date >= start && time.date < stop) {
    records.push([name + " (ephemeris)", time.date.toISOString().slice(0, 10), source]);
  }
}

function series(first, next, nameOf, timeOf = event => event.time) {
  let previous = -Infinity;
  for (let event = first(); timeOf(event).date < stop; event = next(event)) {
    const time = timeOf(event);
    if (time.date.getTime() <= previous) throw new Error("Event search did not advance.");
    previous = time.date.getTime();
    add(nameOf(event), time);
  }
}

const lunarPhases = ["New Moon", "First Quarter", "Full Moon", "Last Quarter"];
series(() => astronomy.SearchMoonQuarter(start), astronomy.NextMoonQuarter, event => lunarPhases[event.quarter]);
series(() => astronomy.SearchMoonNode(start), astronomy.NextMoonNode,
  event => event.kind === astronomy.NodeEventKind.Ascending ? "Moon ascending node" : "Moon descending node");
series(() => astronomy.SearchLunarApsis(start), astronomy.NextLunarApsis,
  event => event.kind === astronomy.ApsisKind.Pericenter ? "Moon perigee" : "Moon apogee");
series(() => astronomy.SearchPlanetApsis("Earth", start), event => astronomy.NextPlanetApsis("Earth", event),
  event => event.kind === astronomy.ApsisKind.Pericenter ? "Earth perihelion" : "Earth aphelion");

for (let year = 1900; year <= 2100; year++) {
  const seasons = astronomy.Seasons(year);
  for (const [event, time] of Object.entries(seasons)) {
    add({ mar_equinox: "March equinox", jun_solstice: "June solstice",
      sep_equinox: "September equinox", dec_solstice: "December solstice" }[event], time);
  }
}

for (const [body, inner] of [["Mercury", true], ["Venus", true], ["Mars", false],
  ["Jupiter", false], ["Saturn", false], ["Uranus", false], ["Neptune", false]]) {
  for (const [angle, kind] of [[0, inner ? "inferior conjunction" : "opposition"],
    [180, inner ? "superior conjunction" : "solar conjunction"]]) {
    series(() => astronomy.SearchRelativeLongitude(body, angle, start),
      event => astronomy.SearchRelativeLongitude(body, angle, event.AddDays(1)),
      () => body + " " + kind, event => event);
  }
  if (inner) {
    series(() => astronomy.SearchMaxElongation(body, start),
      event => astronomy.SearchMaxElongation(body, event.time.AddDays(1)),
      event => body + (event.visibility === "evening" ? " greatest eastern elongation" : " greatest western elongation"));
    series(() => astronomy.SearchTransit(body, start), event => astronomy.NextTransit(body, event.finish),
      () => body + " solar transit maximum", event => event.peak);
  }
}

for (const [name, date] of [["Jupiter opposition", "2026-01-10"],
  ["Venus solar transit maximum", "2012-06-06"], ["Earth perihelion", "2026-01-03"],
  ["March equinox", "2024-03-20"], ["New Moon", "2026-02-17"]]) {
  if (!records.some(record => record[0] === name + " (ephemeris)" && record[1] === date)) {
    throw new Error("Missing reference event " + name + " on " + date);
  }
}
const rows = records.sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
const output = "event\tdate\tsource\n" + rows.map(row => row.join("\t")).join("\n") + "\n";
writeFileSync(join(__dirname, "../web/data/modeled-events.tsv"), output);
console.log(`Wrote ${rows.length} dates in ${new Set(rows.map(row => row[0])).size} modeled series.`);
