import { bindData, loadData, tableRows } from "./field-tools.js";
import { byId, tell, minute, lines, tint, csv, download } from "./observatory.js";
import { names, yearCounts, count, rank, eclipseCalendar, iCalendar } from "./eclipse-records-model.js";

const years = fetch(new URL("data/eclipses-five-millennia.tsv", import.meta.url))
  .then(r => { if (!r.ok) throw new Error("Catalog unavailable."); return r.text(); })
  .then(yearCounts);
bindData(byId("counts-form"), years, (archive, { from, to }) => {
  const { rows, solar, lunar } = count(archive, from, to);
  tell("count-summary", solar.toLocaleString("en") + " solar and " + lunar.toLocaleString("en") +
    " lunar eclipses over " + rows.length + " years. " + (solar === lunar ? "Equal counts." :
      (solar < lunar ? "Solar" : "Lunar") + " eclipses were less frequent by " + Math.abs(solar - lunar) + " events."));
  const size = Math.ceil(rows.length / 120);
  function series(key, color) {
    const points = [];
    for (let i = 0; i < rows.length; i += size) {
      const group = rows.slice(i, i + size);
      points.push([(group[0][0] + group.at(-1)[0]) / 2, group.reduce((sum, e) => sum + e[key], 0) / group.length]);
    }
    return { points, color, dash: key === 2 ? [5, 4] : [] };
  }
  lines("rates", [series(1, tint[0]), series(2, tint[1])], { range: [from, to],
    formatX: v => Math.round(v), xlabel: "Year · events per year" });
  tell("bins", "Teal solid for solar, gold dashed for lunar. Each point averages up to " + size +
    " calendar years. The CSV retains every year.");
  csv("counts-csv", "global-eclipses", ["Year_UT", "Solar", "Lunar"], rows);
});

const data = loadData("eclipse-records.json");
const choices = data.then(catalog => {
  const select = byId("rank-form").elements.choice;
  select.replaceChildren(...catalog.lunar.map(e =>
    new Option(e.td.slice(0, 10) + " · " + names[e.kind], e.td.slice(0, 10), false, e.td.startsWith("2018-07-27"))));
  return catalog;
});
bindData(byId("rank-form"), choices, (catalog, { interval, choice }) => {
  const { records, chosen, median, mean } = rank(catalog, interval, choice);
  tell("rank-summary", chosen ? choice + " lasted " + chosen.duration.toFixed(1) + " minutes in this interval. Rank " +
    chosen.rank + " of " + records.length + "." : choice + " did not reach this phase. " + records.length + " eclipses did.");
  const pairs = records.map((r, i) => [i + 1, r.duration]);
  const dots = chosen ? [pairs[records.indexOf(chosen)]] : [];
  lines("rank-chart", [{ points: pairs }, { points: dots, dots: true, color: tint[1], size: 5 }],
    { marks: [{ level: median }], formatX: v => Math.round(v), xlabel: "Longest to shortest · minutes" });
  tell("rank-reference", "Median " + median.toFixed(1) + " minutes (dashed), mean " +
    mean.toFixed(1) + ". The shortest was " + records.at(-1).duration.toFixed(1) +
    " minutes on " + records.at(-1).date + ".");
  const rows = records.map(e => [e.rank, e.date, e.kind, e.duration.toFixed(1)]);
  tableRows(byId("rank-rows"), rows);
  csv("rank-csv", "lunar-" + interval, ["Rank", "Date_TD", "Type", interval + "_min"], rows);
});

bindData(byId("calendar-form"), data, (catalog, values) => {
  const { rows, lunar } = eclipseCalendar(Astronomy, catalog, values);
  const site = values.mode === "Site";
  const scope = site ? "Site" : "Global";
  tell("calendar-summary", scope + " comparison for " + values.first + "–" + values.last + " · " + rows.length +
    " solar peaks and " + lunar + " lunar peaks. " + (site ? "Both counts require the respective body above the horizon at peak. " : "") +
    (rows.length ? "Only solar events go into the file." : "No solar events to export."));
  const link = byId("calendar-ics");
  link.hidden = !rows.length;
  if (rows.length) {
    link.textContent = "Download " + scope.toLowerCase() + " solar peaks (.ics)";
    download("calendar-ics", "solar-" + scope.toLowerCase() + "-" + values.first + "-" + values.last + ".ics",
      iCalendar(rows, values), "text/calendar");
  }
  tableRows(byId("calendar-rows"), rows.map(e =>
    [scope, minute(e.ms), e.kind, e.saros ?? "—", site ? e.altitude.toFixed(1) + "°" : "Varies"]));
});
