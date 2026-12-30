import { tableRows } from "./field-tools.js";
import { localStamp, dayMs, midnight } from "./site-time.js";
import { bindSearch, saveDates, byId, tell, lines, csv } from "./observatory.js";

const utc = t => localStamp(t, 0);
const show = (id, rows) => tableRows(byId(id), rows);
const angle = (v, n = 2) => v.toFixed(n) + "°";
const lon = v => angle(Math.round(v * 1e4) / 1e4 % 360, 4);

bindSearch("eclipse", "totality", (events, v) => {
  const first = events.find(e => e.minutes > 0);
  const local = t => localStamp(t, v.eclZone);
  tell("eclipse-summary", (first ? "First qualifying totality begins above the cutoff at " +
    local(first.intervals[0][0]) + " (UTC" + (v.eclZone >= 0 ? "+" : "") + v.eclZone + ")." :
    "No totality above the cutoff in this interval.") + " Checked " + events.length + " total lunar eclipses.");
  show("totals", events.map(e => [utc(e.peak), e.total.toFixed(1), e.minutes.toFixed(1),
    e.intervals.map(([a, b]) => local(a) + " to " + local(b)).join(", ") || "None"]));
  const row = c => [c.name, utc(c.ms), local(c.ms), angle(c.alt), angle(c.az), angle(c.sun)];
  show("contact-table", first ? first.contacts.map(row) : []);
  saveDates("total-tsv", "visible-totality", events.flatMap(e => e.intervals.map(([a, b]) =>
    ["Lunar totality above cutoff", a, b, "Astronomy Engine 2.1.19 · " + utc(a) + " to " + utc(b) +
      " UTC · lunar-paths.html?" + new URLSearchParams(v) + "#eclipse"])));
  byId("contacts-csv").hidden = !events.length;
  csv("contacts-csv", "lunar-contacts", ["stage", "utc", "local", "moon_alt_deg", "moon_az_deg", "sun_alt_deg",
    "utc_offset_h", "latitude", "longitude", "cutoff_deg", "total_minutes_above"], events.flatMap(e =>
    e.contacts.map(c => [c.name, utc(c.ms), local(c.ms), c.alt, c.az, c.sun, v.eclZone, v.eclLat, v.eclLon,
      v.eclFloor, e.minutes])));
});

bindSearch("pair", "lunarDays", ({ matches, missing, days }, v) => {
  const local = t => localStamp(t, v.pairZone);
  tell("pair-summary", new Set(matches.map(m => m.day)).size + " qualifying dates out of " + v.pairDays +
    ". " + missing + " dates lack at least one event.");
  show("pair-table", matches.map(r => [r.day, ...r.times.map(t => local(t).slice(11)),
    r.lead.toFixed(1) + " / " + r.lag.toFixed(1), (100 * r.fraction).toFixed(2) + "%"]));
  saveDates("pairs-tsv", "four-crossings", matches.map(r =>
    ["Moon brackets daylight · local date", Date.parse(r.day), Date.parse(r.day),
      "Local civil date at UTC offset " + v.pairZone + " h · lunar-paths.html?" + new URLSearchParams(v) + "#pair"]));
  csv("days-csv", "moon-sun-days", ["date", "body", "rise_local", "set_local", "utc_offset_h", "latitude", "longitude"],
    days.flatMap(row => ["Sun", "Moon"].map(body => [row.day, body, ...[1, -1].map(dir =>
      row[body].filter(e => e.direction === dir).map(e => local(e.ms)).join(" | ")), v.pairZone, v.pairLat, v.pairLon])));
});

bindSearch("rim", "meridianRises", ({ rises, grazes }, v) => {
  const start = midnight(v.rimDate, 0);
  const closest = rises[0];
  tell("rim-summary", rises.length + " passages with a rise and " + grazes.length + " separate tangent solutions. " +
    (closest ? "The lowest absolute latitude sampled for a qualifying rise is " + angle(closest.lat, 5) +
      ", " + angle(Math.abs(Math.abs(closest.lat) - 66.56)) + " from a nominal polar circle at 66.56°." :
      "No matching rise in this sample. Try a longer interval or wider tolerance."));
  const curves = [rises, grazes].map(list => ({ dots: true, size: 3,
    points: list.map(p => [(p.ms - start) / dayMs, Math.abs(p.lat)]) }));
  const lowest = Math.min(85, ...curves.flatMap(c => c.points.map(p => p[1])));
  lines("rim-plot", curves, { range: [0, v.rimDays], bounds: [Math.max(0, Math.floor((lowest - 1) / 5) * 5), 90],
    formatY: n => n + "°", xlabel: "Days since first UTC midnight · |latitude|" });
  show("rises", rises.map(p => [utc(p.ms), angle(p.lat, 5), lon(p.az), p.rate.toFixed(4)]));
  show("grazes", grazes.map(p => [utc(p.ms), angle(p.lat, 5), lon(p.az)]));
});

bindSearch("month", "lunarMonth", (r, v) => {
  tell("month-summary", utc(r.start) + " to " + utc(r.end) + " UTC · " + r.local.length + " at this site · " +
    r.geo.length + " at Earth’s center. Equality in longitude alone does not imply an eclipse.");
  show("joins", [r.local, r.geo].flatMap((events, i) => events.map(e => [
    i === 0 ? "Site" : "Geocenter", utc(e.ms), localStamp(e.ms, v.joinZone), e.kind, lon(e.moon),
    lon(e.sun), angle(e.altitude)])));
  lines("joining", r.tracks.map(points => ({ points })), { marks: [{ level: 0 }, { at: 0 }],
    xlabel: "Hours from geocentric crossing · difference in °" });
});

bindSearch("longitude", "lunarLongitudes", (events, v) => {
  tell("longitude-summary", events.length + " crossings of " + lon(v.target) + " over " + v.lonDays +
    " days · " + (v.origin === "Local" ? "site" : "geocenter") + " · " + (v.frame === "Date" ? "of date." : "J2000."));
  show("passes", events.map(e => [utc(e.ms), localStamp(e.ms, v.lonZone), e.kind, lon(e.local), lon(e.earth)]));
  saveDates("pass-tsv", "longitude-dates", events.map(e =>
    ["Moon longitude " + v.target + "° · " + v.origin + " · " + v.frame, e.ms, e.ms,
      "Astronomy Engine 2.1.19 · " + utc(e.ms) + " UTC · lunar-paths.html?" + new URLSearchParams(v) + "#longitude"]));
  csv("passes-csv", "moon-longitudes", ["utc", "local", "direction", "site_deg", "geocentric_deg", "frame",
    "origin", "target_deg", "utc_offset_h", "latitude", "longitude"], events.map(e => [
    utc(e.ms), localStamp(e.ms, v.lonZone), e.kind, e.local, e.earth, v.frame, v.origin,
    v.target, v.lonZone, v.lonLat, v.lonLon]));
});
