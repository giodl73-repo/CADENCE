import { bindData, loadData, plot, tableRows } from "./field-tools.js";
import { day, foldedTurns, limbSamples, seriesStats, umbralSeasons } from "./lunar-windows-model.js";

const get = id => document.getElementById(id);
const degrees = n => n.toFixed(2) + "°";
const stamp = t => new Date(Math.round(t / 60000) * 60000).toISOString().slice(0, 16).replace("T", " ");
const windowData = loadData("lunar-windows.json");

bindData(get("feature"), loadData("lunar-sites.json"), (data, values) => {
  const rows = limbSamples(data, values);
  const dates = new Set(rows.map(r => stamp(r.time).slice(0, 10)));
  get("feature-count").textContent = rows.length
    ? rows.length + " samples on " + dates.size + " UT dates from " + values.site + ". These are samples, not continuous intervals."
    : "No sampled time qualifies. Check the coordinates or try a lower minimum.";
  tableRows(get("feature-rows"), rows.map(row => [
    stamp(row.time), degrees(row.altitude), degrees(row.earth), degrees(row.sun),
    degrees(row.obsLon) + ", " + degrees(row.obsLat), row.fraction.toFixed(1) + "%",
  ]));
});

function plotTurns(rows) {
  plot(get("fold-chart"), (ctx, { width, left, right, bottom, x, y }) => {
    ctx.textAlign = "right";
    for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
      ctx.fillStyle = "#c2d5dd";
      ctx.fillText(phase.toFixed(2), left - 7, y(phase) + 5);
      ctx.fillStyle = "#385161";
      ctx.fillRect(left, y(phase), right - left, 1);
    }
    const first = rows[0].t, last = rows.at(-1).t;
    const steps = width < 510 ? 1 : width < 750 ? 2 : 4;
    for (let i = 0; i <= steps; i++) {
      ctx.textAlign = i === 0 ? "left" : i === steps ? "right" : "center";
      ctx.fillStyle = "#c2d5dd";
      ctx.fillText(stamp((first + (last - first) * i / steps) * day).slice(0, 10), x(i / steps), bottom + 27);
    }
    for (const row of rows) {
      ctx.beginPath();
      ctx.arc(x((row.t - first) / (last - first)), y(row.phase), width < 510 ? 2 : 3, 0, 2 * Math.PI);
      ctx.fillStyle = row.drift === null ? "#ffffff" : row.drift < 0 ? "#f5cc91" : "#93e4d2";
      ctx.fill();
    }
  });
}

bindData(get("fold"), windowData, (data, values) => {
  const rows = foldedTurns(data, values);
  const early = rows.filter(r => r.drift < 0).length;
  const late = rows.filter(r => r.drift > 0).length;
  get("fold-count").textContent = rows.length + " turns. " + early + " intervals shorter and " + late +
    " longer than this month. Final cumulative offset " + rows.at(-1).residual.toFixed(2) + " days.";
  plotTurns(rows);
  tableRows(get("fold-rows"), rows.map(row => [
    stamp(row.t * day), degrees(row.dec), row.phase.toFixed(4),
    row.drift === null ? "—" : row.drift.toFixed(2), row.residual.toFixed(3),
  ]));
});

bindData(get("season"), windowData, (data, values) => {
  const stats = umbralSeasons(data, values);
  get("season-count").textContent = stats.windows.length + " windows, from " + stats.low.toFixed(2) +
    " to " + stats.high.toFixed(2) + " days. Median " + stats.median.toFixed(2) + " days. " +
    stats.peaks + " contain an umbral peak.";
  get("outside").textContent = stats.exceptions.map(([t, gap]) =>
    "Grazing partial peak " + stamp(t * day) + " UT misses this model’s boundary by " +
    Math.abs(gap).toFixed(2) + " arcseconds.").join(" ");
  tableRows(get("season-rows"), stats.windows.map(w => [
    stamp(w.lo * day), stamp(w.hi * day), w.span.toFixed(2),
    w.kind ? stamp(w.peak * day) + " · " + w.kind : "—",
  ]));
});

bindData(get("pair"), loadData("saros-pairs.json"), (data, { cutoff, shift }) => {
  const groups = seriesStats(data, cutoff, shift);
  get("pair-count").textContent = groups.map(g => g.series + " · " + g.matches + " of 7").join("    /    ");
  tableRows(get("pair-stats"), groups.map(g => [
    g.series, g.matches, g.km.toFixed(1), g.gamma.toFixed(4), g.magnitude.toFixed(4), g.duration, g.ut.toFixed(1),
  ]));
  tableRows(get("pair-rows"), groups.flatMap(g => g.rows.map(r => [
    g.series, ...r.dates, r.kind === "T" ? "Total" : "Annular", r.tdDays.toFixed(4),
    r.correction, r.distance.toFixed(2),
  ])));
});
