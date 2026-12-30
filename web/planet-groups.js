import { bindComparison, bindData, loadData, tableRows } from "./field-tools.js";
import { byId, tell, minute, day, search, lines, tint, csv } from "./observatory.js";
import { pleiades, retrograde } from "./planet-groups-model.js";

bindComparison(byId("lineup-form"), async (values, signal) => {
  const { runs, closest, curve } = await search("lineup", values, signal);
  return () => {
    tell("lineup-summary", "From " + values.observer + " there were " + runs.length +
      " qualifying runs in " + values.years + " years. The tightest sample was " +
      closest.diameter.toFixed(2) + "° on " + minute(closest.ms) + " UT (" + closest.members.join(", ") + ").");
    lines("diameter", [{ points: curve }], { marks: [{ level: values.span, color: tint[1] }],
      bounds: [0, 180], range: [values.from, values.from + values.years],
      formatX: v => Number(v.toFixed(1)), xlabel: "Year · smallest span (°)" });
    const rows = runs.map(({ first, last, best }) =>
      [minute(first), minute(last), minute(best.ms), best.diameter.toFixed(3), best.members.join(", ")]);
    tableRows(byId("lineup-rows"), rows);
    csv("lineup-csv", "five-planets", ["Observer", "Step_h", "Limit_deg", "First_UT", "Last_UT", "Best_UT", "Span_deg", "Group"],
      rows.map(r => [values.observer, values.step, values.span, ...r]));
  };
});

bindData(byId("pleiades-form"), loadData("pleiades.json"), (data, values) => {
  const { day, separation, rows, best } = pleiades(data, values);
  tell("claim", day[1] + " Gregorian = " + day[2] + " Julian. At " + values.hour +
    ":00 TDB Venus was " + separation.toFixed(2) + "° from Alcyone. Hourly samples through the next midnight span " +
    Math.min(...day.slice(3)).toFixed(2) + "° to " + Math.max(...day.slice(3)).toFixed(2) + "°.");
  tell("pleiades-summary", rows.length + " minima within " + values.limit + "° in the selected years. " +
    (best ? "Closest on " + best[1] + " Gregorian (" + best[3].toFixed(3) + "°)." : "No minimum falls in those years."));
  tableRows(byId("pleiades-rows"), rows.map(([jd, greg, jul, a]) => [greg, jul, jd.toFixed(2), a.toFixed(3) + "°"]));
});

const { points, zeros, turns } = retrograde(Astronomy);
lines("retrograde", [{ points }, { points: zeros.map(r => [r.time, 0]), color: tint[1], dots: true, size: 5 }],
  { marks: [{ level: 0 }, ...turns.map(at => ({ at }))], formatX: t => day(t).slice(5),
    xlabel: "Oct 2024 – Apr 2025 · offset (°)" });
tableRows(byId("crossings"), zeros.map(r => [day(r.time), r.direction, r.angle.toFixed(1) + "°"]));

bindComparison(byId("contacts-form"), async (values, signal) => {
  const events = await search("contacts", values, signal);
  return () => {
    tell("contacts-summary", events.length + " events overlap this interval. Each row includes both contacts even if one falls outside it.");
    const rows = events.map(e => [e.name, e.type, minute(e.enter), minute(e.exit), Math.round((e.exit - e.enter) / 60000)]);
    tableRows(byId("contacts-rows"), rows);
    csv("contacts-csv", "jupiter-contacts", ["Satellite", "Event", "First_UT", "Last_UT", "Duration_min"], rows);
  };
});
