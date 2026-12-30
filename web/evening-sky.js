import { bindComparison, tableRows } from "./field-tools.js";
import { localStamp } from "./site-time.js";
import { byId, tell, lines, csv, search, tint } from "./observatory.js";
import { brightness, twilight } from "./evening-sky-model.js";

const fixed = (n, d = 2) => n == null ? "—" : n.toFixed(d);
const degrees = n => n == null ? "—" : fixed(n) + "°";
bindComparison(byId("twilight-form"), v => {
  const { noon, months } = twilight(Astronomy, v);
  const row = months[0];
  const stamp = (t, date) => {
    if (t == null) return "—";
    const local = localStamp(t, v.sunZone);
    return local.startsWith(date) ? local.slice(11) : local.slice(5);
  };
  const summary = !row.edge ? "No " + (v.edge === "Evening" ? "sunset" : "sunrise") + " on this date." :
    "After moving " + v.wait + " minutes " + (v.edge === "Evening" ? "past sunset" : "before sunrise") +
    ", solar altitude is " + degrees(row.altitude) + ". " +
    (row.angular == null ? "No matching twilight crossing on this branch." :
      "The angle rule gives " + fixed(row.offset, 1) + " minutes from the limb event.");
  tell("twilight-summary", row.day + " · " + summary);
  tell("angle-point", (noon ? "Meridian passage " + stamp(noon.ms, row.day) + " · altitude " +
    degrees(noon.altitude) + " · azimuth " + (noon.altitude > 89.999 ? "indeterminate" : degrees(noon.azimuth)) + ". " :
    "No meridian passage on this date. ") + (row.edge ? "Limb event azimuth " + degrees(row.edge.azimuth) +
      " clockwise from north, center altitude " + degrees(row.edge.altitude) + "." : ""));
  const points = months.map((m, i) => [i, m.edge ? -m.altitude : null]);
  const values = [...points.map(p => p[1]).filter(Number.isFinite), v.angle];
  lines("angles", [{ points }, { points, dots: true, color: tint[0], size: 3 }], {
    bounds: [Math.min(...values) - 1, Math.max(...values) + 1], marks: [{ level: v.angle, color: tint[1] }],
    formatX: n => months[Math.round(n)].day.slice(5, 7), xlabel: "Month · solar depression in degrees" });
  tableRows(byId("season-table"), months.map(m => [m.day, stamp(m.center, m.day),
    m.edge ? stamp(m.edge.ms, m.day) : "No crossing", stamp(m.fixed, m.day), degrees(m.altitude),
    m.edge && m.angular == null ? "Not reached" : stamp(m.angular, m.day), fixed(m.offset, 1)]));
});

bindComparison(byId("patch-form"), v => {
  const b = brightness(v);
  tell("patch-summary", "Estimated sky " + fixed(b.total) + " V mag/arcsec² · visual limit about magnitude " +
    fixed(b.limit, 1) + ". Try stars on either side of that estimate.");
  tell("light-budget", "Sun to patch " + degrees(b.sunGap) + (v.lunar === "Include" ?
    " · Moon to patch " + degrees(b.rho) + " · approximate phase angle " + degrees(b.phase) : " · Moon excluded") +
    ". Paranal moonless reference " + fixed(b.reference) + " V mag/arcsec², fit scatter 0.18 mag.");
  tableRows(byId("photon-table"), b.trials.map((r, i) => [fixed(r.k, 3) + (i === 1 ? " · chosen" : ""),
    fixed(r.sky, 1), fixed(r.twilight, 1), fixed(r.moon, 1), fixed(r.total), fixed(r.limit)]));
  tell("residual", b.observed === null ? "Enter a measured brightness above to compare with the estimate." :
    "Measured minus model " + fixed(b.observed) + " mag/arcsec². A positive difference means a darker measurement.");
  const modes = v.lunar === "Include" ? ["Exclude", "Include"] : ["Exclude"];
  const curves = modes.map((lunar, j) => ({ color: tint[j], points: Array.from({ length: 101 }, (_, i) => {
    const depression = 5 + i / 10;
    try { return [depression, brightness({ ...v, depression, lunar }).total]; }
    catch { return [depression, null]; } // Outside the allowed lunar phase range.
  }) }));
  lines("light-chart", curves, { marks: [{ at: v.depression }], xlabel: "Solar depression (degrees)" });
});

bindComparison(byId("empty-form"), async (v, signal) => {
  const { rows, bodies } = await search("emptyNights", v, signal);
  return () => {
    const count = rows.filter(r => !r.reason).length;
    const empty = rows.filter(r => r.minutes === 0);
    tell("empty-summary", count ? empty.length + " of " + count + " complete nights have no qualifying planet (" +
      fixed(100 * empty.length / count, 1) + "%)." + (empty.length ? " First on " + empty[0].day + "." : "") +
      " Excluded dates " + (rows.length - count) + "." : "No complete dusk–dawn pair. No frequency is defined.");
    const stamp = t => t == null ? "" : localStamp(t, v.nZone);
    const pts = rows.map((r, j) => [j, r.minutes ?? null]);
    const minutes = n => n > 0 && n < .05 ? "<0.05" : fixed(n, 1);
    lines("night-chart", [{ points: pts }, { points: pts, dots: true, color: tint[1] }], {
      range: [0, Math.max(1, rows.length - 1)], bounds: [0, Math.max(10, ...rows.map(r => r.minutes || 0)) * 1.05],
      formatX: j => rows[Math.round(j)]?.day.slice(5) ?? "", xlabel: "Dusk date · minutes covered" });
    const output = [];
    tableRows(byId("night-table"), rows.map(r => {
      const data = [r.day, stamp(r.dusk), stamp(r.dawn)];
      if (r.reason) { output.push([...data, r.reason, "", "", "", "", v.nZone, v.nLat, v.nLon, v.dark, v.floor]); return [...data, "—", r.reason]; }
      const info = [];
      for (const { body, times } of r.parts) {
        if (times.length) info.push(body + " " + minutes(times.reduce((sum, [a, b]) => sum + (b - a) / 60000, 0)));
        for (const [a, b] of times.length ? times : [[null, null]]) output.push([...data,
          r.minutes ? "Covered" : "Empty", r.minutes, body, stamp(a), stamp(b), v.nZone, v.nLat, v.nLon, v.dark, v.floor]);
      }
      return [...data, minutes(r.minutes), info.join(" · ") || "Empty"];
    }));
    csv("night-csv", "planet-nights", ["evening", "dusk_local", "dawn_local", "status", "union_minutes",
      "planet", "start_local", "end_local", "utc_offset_h", "latitude", "longitude", "sun_depression", "min_alt"], output);
  };
});
