import { bindData, bindCursor, loadData, tableRows } from "./field-tools.js";
import { hourMs } from "./site-time.js";
import { bindSearch, byId, tell, lines, csv, tint, minute, saveDates } from "./observatory.js";
import { ancientDate, gulf } from "./return-search-model.js";

const deg = n => n.toFixed(3) + "°";
const table = (id, rows) => tableRows(byId(id), rows);

bindSearch("configuration", "configuration", (r, v) => {
  const { best, refined, runs, curve } = r;
  const options = new URLSearchParams(v).toString();
  tell("configuration-summary", r.names.length + " bodies · " + r.count.toLocaleString("en-US") +
    " samples · " + runs.length + " runs within tolerance. " +
    (runs.length ? "First qualifying sample " + minute(runs[0].first) + " UT." :
      best.score <= 1 ? "A refinement between samples qualifies." : "No return found at these settings."));
  tell("best-match", "Best found " + minute(best.ms) + " UT · " + best.limiting + " limits the match · " +
    "score " + best.score.toFixed(4) + ". The plot shows the lowest score in each block of " + r.block + " samples.");
  lines("scores", [{ points: curve }], { bounds: [0, 1.05 * Math.max(1, ...curve.map(p => p[1]))],
    marks: [{ level: 1, color: tint[1] }, { at: (best.ms - r.epoch) / 86400000, color: tint[2] }],
    xlabel: "Days after reference · score" });
  table("members", best.details.map(d => [d.name, deg(d.angle), d.change.toFixed(3) + "%"]));
  table("minima", refined.map(x => [minute(x.ms), deg(x.angle), x.change.toFixed(3) + "%", x.limiting,
    x.score.toFixed(4), x.score <= 1 ? "Yes" : "No"]));
  csv("minima-csv", "near-returns", ["ut", "max_angle_deg", "max_abs_distance_pct", "limiting", "score",
    "within_limits", "settings"], refined.map(x => [
    minute(x.ms), x.angle, x.change, x.limiting, x.score, x.score <= 1, options]));
  const picks = [...runs.map(run => run.best), ...refined.filter(x => x.score <= 1)]
    .sort((a, b) => a.score - b.score);
  const dates = new Set(), rows = [];
  for (const pick of picks) {
    const day = Math.floor(pick.ms / 86400000);
    if (dates.has(day)) continue;
    dates.add(day);
    rows.push([v.system + " return · " + v.moons + " moons", pick.ms, pick.ms,
      "CADENCE Astronomy Engine 2.1.19 · qualifying sample or refined minimum " + minute(pick.ms) +
      " UT · score " + pick.score.toFixed(5) + " · return-search.html?" + options + "#configuration"]);
  }
  saveDates("returns-tsv", "configuration-dates", rows);
});

let current;
const select = byId("encounter");
function drawGulf() {
  if (!current) return;
  const { arcs, v } = current;
  const arc = arcs[Number(select.value)] || arcs[0];
  const { best, points } = arc.central;
  tell("encounter-time", "Closest at " + ancientDate(best.ms, v.calendar) + " TT · " +
    deg(best.angle) + " separation. UT1 and local mean time depend on assumed Earth rotation.");
  const nearby = points.filter(p => Math.abs(p.ms - best.ms) <= 24 * hourMs);
  lines("gulf-chart", ["jupiter", "other", "sun"].map((key, i) => ({
    points: nearby.map(p => [(p.ms - best.ms) / hourMs, p[key]]), dash: i === 1 ? [5, 3] : []
  })), { range: [-24, 24], bounds: [-90, 90], marks: [{ level: v.floorG }, { level: -v.dawn }, { at: 0 }],
    xlabel: "Hours from closest pass · altitude in °" });
  const trials = [...arc.tests, arc.central].sort((a, b) => a.delay - b.delay);
  table("uncertainties", trials.map(t => {
    const p = t.best, time = p.ms - 1000 * t.delay;
    return [t.delay, ancientDate(time, v.calendar), ancientDate(time + v.gulfLon * hourMs / 15, v.calendar),
      deg(p.angle), deg(p.jupiter), deg(p.other), deg(p.sun)];
  }));
}
bindCursor(select, "pairIndex", drawGulf);
bindData(byId("gulf-form"), loadData("gulf-approaches.json"), (data, v) => {
  const arcs = gulf(data, v);
  current = { arcs, v };
  const toUt = ms => ms - v.dt * 1000;
  const label = ms => ancientDate(toUt(ms), v.calendar);
  tell("gulf-summary", v.calendar + " calendar. 4 BCE is astronomical year −3 and 2 BCE is −1. Each view must " +
    "meet both planet and Sun cuts within its eight-day window.");
  table("ancient", arcs.map(({ body, central: c, geo }) => ["Jupiter + " + body, label(c.best.ms),
    deg(c.best.angle) + " / " + deg(geo.angle), c.crossings.map(e => label(e.ms)).join(", ") || "None",
    c.view ? label(c.view.ms) : "None in window", c.view ? deg(c.view.angle) : "—"]));
  drawGulf();
  const trials = [], dates = [];
  for (const arc of arcs) {
    for (const t of [arc.central, ...arc.tests]) {
      for (const [kind, p] of [["Minimum", t.best], ["View", t.view], ...t.crossings.map(e => ["Longitude", e])]) {
        if (!p) continue;
        const time = p.ms - t.delay * 1000;
        trials.push([arc.body, kind, t.delay, ancientDate(p.ms, v.calendar), ancientDate(time, v.calendar),
          v.calendar, p.angle, p.jupiter, p.other, p.sun, v.gulfLat, v.gulfLon, v.floorG, v.dawn]);
        if (t === arc.central) dates.push(["Jupiter + " + arc.body + " · " + kind, time, time,
          "DE441 · " + ancientDate(time, "Gregorian") + " UT1 · gap " + deg(p.angle) + " · return-search.html?" +
          new URLSearchParams(v) + "#gulf"]);
      }
    }
  }
  csv("ancient-csv", "gulf-approaches", ["other", "event", "delta_t_s", "tt", "ut1", "calendar", "gap_deg",
    "jupiter_deg", "other_deg", "sun_deg", "latitude", "longitude", "min_altitude", "sun_depression"], trials);
  saveDates("gulf-tsv", "gulf-dates", dates);
});
