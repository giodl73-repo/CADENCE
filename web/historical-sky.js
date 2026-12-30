import { bindComparison, bindCursor, bindData, loadData, loadModel, tableRows } from "./field-tools.js";
import { minute, byId, tell, lines, search, csv, download, tint, playback } from "./observatory.js";
import { delta, dayMs } from "./site-time.js";
import { alignments, reform, record, decode, fromJdn, skyInstant } from "./historical-sky-model.js";

const degrees = v => v == null ? "no crossing" : v.toFixed(2) + "°";
const world = byId("world"), orbit = byId("orbit");
let paths, survey;
function trace() {
  if (!paths) return;
  const current = paths.find(p => p.world === world.value);
    const sample = current.points[Math.round(orbit.valueAsNumber * (current.points.length - 1) / Number(orbit.max))];;
  tell("solar-location", current.world + " · " + minute(sample.ms) + " UT · " + sample.name +
    ". Longitude " + degrees(sample.lon) + ", latitude " + degrees(sample.lat) + ".");
  const curve = (track, color) => ({
    points: track.points.map(p => [p.lon, p.lat]).sort((a, b) => a[0] - b[0]), color,
  });
  lines("solar-belt", [curve(paths[2], tint[0]), curve(current, tint[1])], {
    marks: [{ at: sample.lon }], bounds: [-8, 8], range: [0, 360], xlabel: "J2000 longitude · latitude (°)" });
}
function showPath() {
  if (!paths) return;
  const current = paths.find(p => p.world === world.value);
  tell("path-notes", current.world + " · " + current.runs.length + " intervals in " + current.names.length + " named regions.");
  tableRows(byId("boundary-rows"), current.runs.map(r => [r.name, minute(r.ms), minute(r.end),
    ((r.end - r.ms) / dayMs).toFixed(3)]));
  trace();
}
bindCursor(world, "world", showPath);
bindCursor(orbit, "orbit", trace);
const pause = playback(byId("orbit-play"), orbit, trace, 60, 3);
byId("paths-form").addEventListener("input", pause);
bindComparison(byId("paths-form"), async (values, signal) => {
  const tracks = await search("constellationTracks", values, signal);
  return () => {
    paths = tracks;
    const earth = tracks[2].names;
    const diff = (a, b) => a.filter(name => !b.includes(name)).join(", ") || "—";
    tableRows(byId("path-rows"), tracks.map(r => [r.world, r.days.toFixed(2), r.names.length,
      diff(r.names, earth), diff(earth, r.names)]));
    showPath();
    csv("path-csv", "solar-regions", ["Planet", "Constellation", "Start_UT", "End_UT", "Earth_days"],
      tracks.flatMap(t => t.runs.map(r => [t.world, r.name, minute(r.ms), minute(r.end), (r.end - r.ms) / dayMs])));
  };
});

const era = byId("era");
function bearing() {
  if (!survey) return;
  const { rows, values } = survey;
  const { star, width, azimuth, season } = values;
  const r = rows.find(item => item.epoch === era.valueAsNumber);
  tell("sight-position", "J" + r.epoch + " · " + star + " at the nominal horizon · " + degrees(r.rise) +
    ". At lower and higher horizons · " + r.variants.map(degrees).join(", ") + ".");
  const curve = (fn, color) => ({ points: rows.map(item => [item.epoch, fn(item)]), color });
  const range = rows.flatMap(item => [item.rise, ...item.variants]).filter(Number.isFinite);
  const lo = Math.min(azimuth - width, ...range), hi = Math.max(azimuth + width, ...range);
  const margin = Math.max(1, (hi - lo) * 0.09);
  lines("sight", [curve(r => r.variants[0], tint[1]), curve(r => r.variants[1], tint[2]), curve(r => r.rise, tint[0])],
    { marks: [{ at: r.epoch }, { level: azimuth - width }, { level: azimuth + width }],
      bounds: [lo - margin, hi + margin], xlabel: "Julian epoch · rising azimuth (°)" });
  tell("solstice-check", r.sunAz == null ? "No geometric sunrise at this solstice." :
    "At " + season + " solstice sunrise the Sun is at azimuth " + degrees(r.sunAz) + " and " + star +
    " at azimuth " + degrees(r.atAz) + ", altitude " + degrees(r.atSun) + ". " +
    (r.atSun < values.horizon ? "The star is below the entered horizon." : "Brightness and twilight still matter."));
}
bindCursor(era, "era", bearing);
const stop = playback(byId("era-play"), era, bearing);
byId("survey-form").addEventListener("input", stop);
bindData(byId("survey-form"), Promise.all([loadModel(), loadData("orientation.json"), loadData("stellar-frames.json")]),
  ([model, o, stars], values) => {
    stop();
    const rows = alignments(model, o, stars, values);
    survey = { rows, values };
    bearing();
    tell("sight-count", "At the entered horizon, " + rows.filter(r => r.match).length + " of " + rows.length +
      " sampled epochs match the opening. Trying all three heights gives " + rows.filter(r => r.possible).length +
      " epochs with at least one match. These are samples every 25 years.");
    csv("sight-csv", "sight-lines", ["Epoch", "Nominal_az", "Lower_az", "Higher_az", "Nominal_match", "Any_match",
      "Solstice_sun_az", "Star_az_at_sunrise", "Star_alt_at_sunrise"],
      rows.map(r => [r.epoch, r.rise, ...r.variants, r.match, r.possible, r.sunAz, r.atAz, r.atSun]));
  });

const pad = v => String(v).padStart(2, "0");
const dateLabel = d => (d.year < 0 ? "−" : "") + String(Math.abs(d.year)).padStart(4, "0") + "-" + pad(d.month) + "-" + pad(d.day);
bindComparison(byId("reform-form"), values => {
  const rows = reform(Astronomy, values);
  const [a, b, c, g, h] = rows;
  const change = (a, b) => a.az == null || b.az == null ? "undefined" : degrees(delta(b.az, a.az));
  const labels = ["Reform start", "Same label next year", "Elapsed time", "Gregorian start", "Gregorian next year"];
  tell("jump-result", "Same label · " + b.days + " days later, east crossing change " + change(a, b) +
    ". After " + c.days + " days · " + change(a, c) + ". Local sidereal angle shifts " +
    (delta(b.lst, a.lst) * 4).toFixed(1) + " sidereal minutes in the same-label comparison.");
  tableRows(byId("jump-rows"), rows.map((r, i) => [labels[i], dateLabel(r.label),
    r.jd.toFixed(6), r.days, r.lst.toFixed(2), r.az?.toFixed(2) ?? "—"]));
  tell("jump-check", "Use the Gregorian calendar for both input labels · " + (h.days - g.days) +
    " days and " + change(g, h) + " change. Plot markers show the reform start, same label next year and elapsed-day comparison.");
  const points = [];
  let previous;
  for (let t = -12; t <= Math.max(b.days, c.days) + 12; t++) {
    const { az } = skyInstant(Astronomy, a.jd + t, values.lat, values.lon);
    // East and west intersections exchange at the meridian.
    if (previous != null && az != null && Math.abs(az - previous) > 90) points.push([t - .5, null]);
    points.push([t, az]);
    previous = az;
  }
  lines("jump-plot", [{ points }, { points: [a, b, c].map(r => [r.days, r.az]), dots: true, color: tint[1], size: 4 }],
    { marks: [a, b, c].map(r => ({ at: r.days })), bounds: [0, 180], xlabel: "Days since start · azimuth (°)" });
});

bindComparison(byId("dates-form"), ({ calendar, y, m, d, h, min, east }) => {
  const r = record({ rule: calendar, year: y, month: m, day: d, hour: h, minute: min, zone: east });
  const json = JSON.stringify(r, null, 2);
  const check = decode(JSON.parse(json));
  const localDay = Math.floor(r.julianDate + east / 24 + 0.5 + 1e-9);
  tell("round-trip", "Round trip verified · " + dateLabel(check) + " " + pad(check.hour) + ":" + pad(check.minute) +
    ". At that local clock time · Julian " + dateLabel(fromJdn(localDay, "Julian")) + ", Gregorian " +
    dateLabel(fromJdn(localDay, "Gregorian")) + ". JD " + r.julianDate.toFixed(6) + " UT1.");
  tell("date-json", json);
  download("date-file", "calendar-date.json", json + "\n", "application/json");
});
