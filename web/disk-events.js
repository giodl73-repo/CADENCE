import { bindComparison, bindCursor, bindData, loadData, plot, tableRows } from "./field-tools.js";
import { dayMs } from "./site-time.js";
import { byId, tell, csv, saveDates, lines, tint, bindSearch, minute, playback } from "./observatory.js";
import { centralTransit, comet, globeState } from "./disk-events-model.js";

const table = (id, rows) => tableRows(byId(id), rows);
const format = (ms, digits = 2) => Number.isFinite(ms) ? ms.toFixed(digits) : "—";
const stamp = t => Number.isFinite(t) ? minute(t) : "";
const bounds = window => [stamp(window?.[0]), stamp(window?.[1])];
const span = window => window ? bounds(window).join(" to ") : "—";
const minutes = segment => segment ? (segment[1] - segment[0]) / 60000 : 0;
const localMinutes = p => p.local?.reduce((s, x) => s + minutes(x), 0) ?? 0;
bindSearch("overlap", "transitOverlap", (report, v) => {
  const { pairs, count, shared, visible } = report;
  pairs.sort((a, b) => (a.gap ?? Infinity) - (b.gap ?? Infinity) || b.peak - a.peak);
  const latest = pairs.filter(p => p.overlap).at(0);
  tell("overlap-summary", v.crossFrom + "–" + v.crossTo + " · " + pairs.length + " Mercury transits · " +
    count + " solar eclipses with modeled totality · " + shared + " overlapping pairs · " + visible +
    " at your site." + (latest ? " Latest overlap " + span(latest.overlap) + " UT." :
      pairs[0]?.gap != null ? " Smallest gap " + format(pairs[0].gap / dayMs, 3) + " days." : ""));
  table("crossings", pairs.map(p => [...bounds(p.span), span(p.eclipse?.span), format(p.gap / dayMs, 3),
    format(minutes(p.overlap)), format(localMinutes(p))]));
  const seen = new Set();
  const dates = pairs.flatMap(p => {
    const row = [["Mercury transit anywhere", ...p.span, "CADENCE · spherical Earth · UT · disk-events.html?" +
      new URLSearchParams(v) + "#overlap"]];
    if (p.eclipse && !seen.has(p.eclipse.peak)) {
      seen.add(p.eclipse.peak);
      row.push(["Nearest total phase to Mercury transit", ...p.eclipse.span, "CADENCE · UT · nearest to sampled transits only"]);
    }
    return row;
  });
  saveDates("cross-tsv", "transits-and-nearest-totality", dates);
  csv("overlap-csv", "mercury-totality", ["transit_start_ut", "transit_end_ut", "geocentric_start_ut",
    "geocentric_end_ut", "total_start_ut", "total_end_ut", "gap_days", "overlap_min", "site_min", "lat", "lon"],
  pairs.map(p => [...bounds(p.span), ...bounds(p.geocenter), ...bounds(p.eclipse?.span),
    p.gap == null ? "" : p.gap / dayMs, minutes(p.overlap), localMinutes(p), v.crossLat, v.crossLon]));
});

bindSearch("solar", "behindSun", ({ events, checked, nearest }) => {
  const count = events.filter(e => e.innerWindow).length;
  tell("solar-summary", checked + " far-side conjunctions · " + count + " full occultations · " +
    (events.length - count) + " partial only. All times are geocentric estimates.");
  table("hidden-disks", events.map(e => [e.body, e.kind, minute(e.outerWindow[0]), span(e.innerWindow),
    minute(e.outerWindow[1]), format(e.outer * 3600, 1)]));
  table("nearest-disks", nearest.map(e => [e.body, minute(e.peak), format(e.separation * 60), format(e.outer * 3600, 1)]));
  saveDates("solar-tsv", "behind-sun-dates", events.map(e =>
    [e.body + " behind Sun · " + e.kind, ...e.outerWindow, "Astronomy Engine 2.1.19 · " + span(e.outerWindow) +
      " UT · geocentric, disk-events.html#solar"]));
  csv("hide-csv", "behind-the-sun", ["body", "coverage", "first_ut", "last_ut", "full_start_ut", "full_end_ut",
    "closest_ut", "gap_arcsec", "planet_radius_arcsec", "solar_radius_arcsec"], events.map(e => [
    e.body, e.kind, ...bounds(e.outerWindow), ...bounds(e.innerWindow), minute(e.peak), e.outer * 3600,
    e.planetRadius * 3600, e.sunRadius * 3600]));
});

bindSearch("star", "redStar", ({ events, results }, v) => {
  const last = events.at(-1), best = results[0];
  tell("star-summary", v.starFrom + "–" + v.starTo + " · " + (last ?
    "Latest candidate " + last.body + " on " + minute(last.peak) + " UT, altitude " + format(last.altitude) +
    "°. Confirm the disk and star positions independently." :
    "No disk crossing found. Closest limb " + best.body + " at " + format(best.margin / 3600, 3) +
    "° from the star.") + " A below-horizon alignment is invisible at this site.");
  table("star-gaps", results.map(p => [p.body, minute(p.peak), format(p.margin, 1), format(p.geocentric, 1),
    format(p.altitude, 1) + "°", format(p.sun, 1) + "°"]));
  csv("star-csv", "aldebaran", ["planet", "closest_ut", "site_gap_arcsec", "earth_gap_arcsec",
    "planet_altitude", "sun_altitude", "latitude", "longitude", "first_year", "last_year"], results.map(p => [
    p.body, minute(p.peak), p.margin, p.geocentric, p.altitude, p.sun, v.starLat, v.starLon, v.starFrom, v.starTo]));
});

bindData(byId("comet-form"), loadData("halley-passes.json"), (data, v) => {
  const result = comet(data, v);
  tell("comet-summary", "4–14 April 1986 UTC · " + data.stars.toLocaleString("en-US") + " catalog stars · " +
    data.rows.length + " passes within 150,000 km · " + result.bright + " meet the brightness limit · " +
    result.rows.length + " pass the sky cuts. At least " + v.seconds + " s inside each boundary gives " +
    result.solid + " nucleus and " + result.coma + " coma crossings.");
  lines("halley", [{ dots: true, size: 3, points: result.rows.map(r =>
    [4 + (Date.parse(r.date) - Date.parse(data.start)) / dayMs, r.km / 1000]) }], {
    range: [4, 14], bounds: [0, 150], marks: [{ level: v.coma / 1000, color: tint[1] }],
    xlabel: "April day UTC · distance in 1,000 km" });
  table("comet-count", result.groups.map(g => [g.labels, g.count, g.solid, g.coma]));
  table("comet-rows", result.rows.map(r => [r.hip, r.mag, r.date.slice(0, 19).replace("T", " "),
    Math.round(r.km), format(r.nucleus, 1), format(r.coma, 1), format(r.altitude, 1) + " / " + format(r.sun, 1)]));
  saveDates("coma-tsv", "halley-crossings", result.rows
    .filter(r => r.coma > 0 && r.coma >= v.seconds).map(r => {
      const t = Date.parse(r.date), half = r.coma * 500;
      return ["Halley trial coma chord", t - half, t + half, "HIP " + r.hip + " · closest " + r.date +
        " · geometric UTC span · disk-events.html?" + new URLSearchParams(v) + "#comet"];
    }));
  csv("comet-csv", "halley-stellar-passes", [...data.columns, "nucleus_s", "coma_s", "nucleus_km", "coma_km",
    "threshold_s", "min_alt", "sun_below", "faintest_v"], result.rows.map(r =>
    [r.hip, r.mag, r.date, r.km, r.speed, r.altitude, r.sun, r.nucleus, r.coma, v.nucleus, v.coma, v.seconds,
      v.cometAlt, v.sunBelow, v.mag]));
});

bindComparison(byId("energy-form"), v => {
  const tracks = ["Venus", "Mercury"].map(body => centralTransit(Astronomy, body, v.area, v.baseline));
  tell("energy-summary", "Peak loss for central Venus " + format(1e6 * tracks[0].ratio ** 2, 1) +
    " ppm. At the specified baseline the shift is " + format(tracks[0].arcsec, 1) +
    "″ for Venus and " + format(tracks[1].arcsec, 1) + "″ for Mercury.");
  lines("blocked", tracks.map(r => ({ points: r.curve })), { xlabel: "Hours since first contact · ppm" });
  table("integrals", tracks.map(r => [r.body, format(r.seconds / 3600), format(r.lost), r.joules.toExponential(3),
    r.earth.toExponential(3), format(r.arcsec, 1), format(r.timeShift, 1)]));
});

const scrub = byId("giant-step");
let selectedTrack;
function drawGiants() {
  if (!selectedTrack) return;
  const t = scrub.valueAsNumber, track = selectedTrack;
  const s = globeState(track, t);
  tell("giant-state", (t > 0 ? "+" : "") + t + " min · " + s.separation.toFixed(2) +
    "″ center separation · " + s.label + ".");
  plot(byId("silhouettes"), (ctx, { width, height }) => {
    const cx = width / 2, cy = height / 2;
    const scale = (Math.min(width, height) - 45) / 108;
    const project = ([x, y]) => [cx - scale * x, cy - scale * y];
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = "#799aae";
    ctx.beginPath();
    track.offsets.forEach((p, i) => {
      if (!i) ctx.moveTo(...project(p));
      else ctx.lineTo(...project(p));
    });
    ctx.stroke();
    ctx.setLineDash([]);
    function globe([x, y], [inner, outer], color) {
      for (const [radius, shade] of [[outer, color + "64"], [inner, color]]) {
        ctx.beginPath();
        ctx.arc(x, y, radius * scale, 0, 2 * Math.PI);
        ctx.fillStyle = shade; ctx.fill();
        ctx.strokeStyle = color; ctx.stroke();
      }
    }
    globe(project([s.east, s.north]), track.saturn, tint[1]);
    globe([cx, cy], track.jupiter, tint[3]);
    ctx.fillStyle = tint[3];
    ctx.fillText("Jupiter", 10, 18);
    ctx.fillStyle = tint[1];
    ctx.fillText("Saturn", width - 61, 18);
    ctx.fillStyle = "#e3eff8";
    ctx.fillRect(10, height - 10, scale * 10, 2);
    ctx.fillText("10″", 10, height - 15);
    if (Math.abs(scale * s.east) > cx || Math.abs(scale * s.north) > cy) {
      ctx.textAlign = "right";
      ctx.fillText("Saturn’s center is off screen", width - 10, height - 12, width - 65);
    }
  });
}
const stopGiants = playback(byId("giant-step-play"), scrub, drawGiants, 100);
bindCursor(scrub, "passMinutes", drawGiants);
byId("giants-form").addEventListener("input", stopGiants);
bindData(byId("giants-form"), loadData("giant-disks.json"), (data, v) => {
  stopGiants();
  const track = data.tracks[v.passage === "February" ? 0 : 1];
  selectedTrack = track;
  tell("giants-summary", track.tt + " TT · closest modeled approach " + track.minimum.toFixed(3) +
    "″. Two globe overlaps among " + data.minima.length + " minima below 5° in 7500–7599.");
  const range = a => a.map(x => x.toFixed(2)).join("–") + "″";
  tell("giant-limits", "Angular radii at minimum · Jupiter " + range(track.jupiter) + ", Saturn " +
    range(track.saturn) + ". Sum of individual parallax bounds " + track.parallax.toFixed(2) +
    "″. This separates viewing-position sensitivity from ephemeris uncertainty.");
  table("cell-giants", data.minima.map(([tt, d, sum, label]) => [tt, d.toFixed(3), sum.toFixed(3), label]));
  csv("giants-table", "giant-minima", ["tt", "center_arcsec", "outer_sum_arcsec", "globe_check"], data.minima);
  csv("giants-csv", "giant-track", ["minimum_tt", "offset_min", "east_arcsec", "north_arcsec", "center_arcsec",
    "jupiter_inner", "jupiter_outer", "saturn_inner", "saturn_outer", "basis"],
  track.offsets.map((p, i) => [track.tt, (i - 72) * data.stepMinutes, ...p, Math.hypot(...p),
    ...track.jupiter, ...track.saturn, "JPL DE441 system barycenters"]));
  drawGiants();
});
