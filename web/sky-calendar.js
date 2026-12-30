import { bindComparison, bindCursor, plot, tableRows } from "./field-tools.js";
import { byId, tell, day, search, lines, tint, csv, playback } from "./observatory.js";
import { dayView, objectsNow } from "./sky-calendar-model.js";
import { dayMs, localStamp } from "./site-time.js";

const deg = v => v.toFixed(2) + "°";
const stamp = (ms, z) => localStamp(ms, z).slice(0, 16);
const onDate = (ms, z) => localStamp(ms, z).slice(0, 10);
const hhmm = (ms, z) => stamp(ms, z).slice(11);
const when = (list, zone) => list.map(e => hhmm(e.ms, zone)).join(" / ") || "—";
const bearing = (list, key) => list.map(e => deg(e[key])).join(" / ") || "—";

function dome(track, sky, locked) {
  plot(byId("dome"), (ctx, { width, height }) => {
    const mid = width / 2, center = height / 2, R = Math.min(mid, center) - 25;
    const point = ({ azimuth, altitude }) => {
      const a = azimuth * Math.PI / 180, r = R * (1 - Math.max(0, altitude) / 90);
      return [mid + r * Math.sin(a), center - r * Math.cos(a)];
    };
    const circle = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
    };
    ctx.textAlign = "center";
    ctx.fillStyle = "#c5dbe4";
    for (const [letter, x, y] of [["N", mid, center - R - 10], ["S", mid, center + R + 18],
      ["E", mid + R + 15, center + 4], ["W", mid - R - 15, center + 4]]) ctx.fillText(letter, x, y);
    ctx.strokeStyle = "#416078";
    for (const r of [R, R * 2 / 3, R / 3]) { circle(mid, center, r); ctx.stroke(); }
    ctx.lineWidth = 2;
    ctx.beginPath();
    let move = true;
    for (const p of track) {
      if (p.altitude < 0) { move = true; continue; }
      if (move) ctx.moveTo(...point(p));
      else ctx.lineTo(...point(p));
      move = false;
    }
    ctx.strokeStyle = "#ae8242";
    ctx.stroke();
    const occupied = [];
    for (const p of sky) {
      const sun = p.name === "Sun", moon = p.name === "Moon";
      if (p.altitude < 0 && !(locked && sun)) continue;
      const [x, y] = point(p);
      circle(x, y, sun ? 6 : moon ? 4 : 2.5);
      ctx.fillStyle = sun ? tint[1] : moon ? "#e7f7ff" : tint[0];
      ctx.fill();
      const tx = Math.max(32, Math.min(width - 32, x)), ty = y < center - R + 24 ? y + 19 : y - 10;
      if (!occupied.some(([a, b]) => Math.abs(a - tx) < 55 && Math.abs(b - ty) < 16)) {
        ctx.fillText(p.name, tx, ty);
        occupied.push([tx, ty]);
      }
    }
  });
}

let current, settings;
const form = byId("day-form"), slider = byId("sky-minute");
function redraw() {
  if (!current) return;
  const locked = settings.lock !== "Clock";
  const ms = locked ? current.instant : current.start + slider.valueAsNumber * 60000;
  const sky = locked ? current.sky : objectsNow(Astronomy, current.site, ms);
  dome(current.track, sky, locked);
  tableRows(byId("objects"), sky.map(p => [p.name, deg(p.azimuth), deg(p.altitude)]));
  tell("sky-position", sky.length ? stamp(ms, settings.zone) + " local · Sun " +
    deg(sky[0].azimuth) + " clockwise from north, altitude " + deg(sky[0].altitude) + "." : "No locked sky for this date.");
}
const pause = playback(byId("sky-minute-play"), slider, redraw, 80, 10);
bindCursor(slider, "minute", redraw);
form.addEventListener("input", pause);
bindComparison(form, values => {
  pause();
  settings = values;
  current = dayView(Astronomy, { ...values, minute: slider.valueAsNumber });
  byId("clock-controls").hidden = values.lock !== "Clock";
  byId("previous").disabled = values.date === form.elements.date.min;
  byId("following").disabled = values.date === form.elements.date.max;
  const info = current.events.map(e => (e.direction === 1 ? "Sunrise " : "Sunset ") + hhmm(e.ms, values.zone)).join(" · ");
  const polar = current.track[0].altitude > 0 ? "Sun above horizon all day." : "No sunrise or sunset on this date.";
  tell("sky-status", values.date + " · " + (info || polar) +
    (current.instant === undefined ? " No " + values.lock.toLowerCase() + " to lock to. Step to another date." : ""));
  redraw();
});
for (const [id, step] of [["previous", -1], ["following", 1]]) {
  byId(id).addEventListener("click", () => {
    form.elements.date.value = day(Date.parse(settings.date) + step * dayMs);
    form.requestSubmit();
  });
}

bindComparison(byId("matches-form"), async (values, signal) => {
  const { goal, rows, nearest } = await search("sunMatches", values, signal);
  return () => {
    tell("matches-summary", "Target azimuth " + deg(goal.azimuth) + ", altitude " + deg(goal.altitude) +
      ". " + rows.length + " dates fit both limits. Nearest of all tested dates is " +
      localStamp(nearest.ms, values.offset) + " local, with larger error " + deg(nearest.error) + ".");
    tableRows(byId("matches-rows"), rows.map(p => [localStamp(p.ms, values.offset), deg(p.azimuth),
      deg(p.altitude), deg(p.azGap), deg(p.altGap)]));
    csv("matches-csv", "sun-matches", ["Latitude", "Longitude", "Offset_hours", "Target", "Tolerance_deg",
      "Earlier_local", "Az_deg", "Alt_deg", "Az_error_deg", "Alt_error_deg"], rows.map(p =>
      [values.lat, values.lon, values.offset, localStamp(goal.ms, values.offset), values.tolerance,
        localStamp(p.ms, values.offset), p.azimuth, p.altitude, p.azGap, p.altGap]));
  };
});

bindComparison(byId("lunar-form"), async (values, signal) => {
  const rows = await search("moonTable", values, signal);
  return () => {
    const z = values.moonZone;
    const rises = rows.flatMap(r => r.rise);
    const missing = k => rows.filter(r => !r[k].length).length;
    tell("lunar-summary", rises.length + " rises. Dates without a rise or set respectively — " +
      missing("rise") + " and " + missing("set") + ".");
    const label = t => onDate(t, z).slice(5);
    const curve = f => rises.map(p => [p.ms, f(p)]);
    lines("moon-az", [{ points: curve(p => 90 - p.azimuth), dots: true, size: 3 },
      { points: curve(p => p.dec), color: tint[1], dots: true, size: 2.5 }],
      { marks: [{ level: 0 }], range: [rows[0].start, rows.at(-1).start + dayMs], formatX: label,
        xlabel: "Local month-day · angle (°)" });
    tableRows(byId("lunar-rows"), rows.map(r => [onDate(r.start, z), when(r.rise, z), bearing(r.rise, "azimuth"),
      bearing(r.rise, "dec"), when(r.set, z), bearing(r.set, "azimuth")]));
    const entries = (events, field) => events.map(e => field ? e[field].toFixed(4) : localStamp(e.ms, z).slice(11)).join(" / ");
    csv("lunar-csv", "moon-crossings", ["Local_date", "UTC_offset_hours", "Latitude_north", "Longitude_east",
      "Horizon_rule", "Rise_count", "Rise_local", "Rise_az_deg", "Rise_dec_deg", "Set_count", "Set_local", "Set_az_deg"],
      rows.map(r => [onDate(r.start, z), z, values.moonLat, values.moonLon, "Upper limb, 34 arcmin refraction at sea level",
        r.rise.length, entries(r.rise), entries(r.rise, "azimuth"), entries(r.rise, "dec"),
        r.set.length, entries(r.set), entries(r.set, "azimuth")]));
  };
});

bindComparison(byId("annual-form"), async (values, signal) => {
  const { rows, rise, set } = await search("skyYear", values, signal);
  return () => {
    const z = values.utc;
    tell("annual-summary", rows.length + " local dates. " + rise.missing + " without sunrise, " +
      set.missing + " without sunset. Clock minutes are truncated and all ties retained.");
    const result = (label, events) => [label, events.length ? hhmm(events[0].ms, z) : "None",
      events.map(e => onDate(e.ms, z).slice(5)).join(", ") || "—"];
    tableRows(byId("extremes"), [result("Earliest sunrise", rise.first), result("Latest sunrise", rise.last),
      result("Earliest sunset", set.first), result("Latest sunset", set.last)]);
    const nights = rows.filter(r => r.visible > 0).length;
    tell("milky-summary", nights + " of " + rows.length + " dates have at least one dark sample with Sgr A* at or above " +
      values.minimum + "°. " + rows.filter(r => r.max === null).length + " dates have no dark samples.");
    lines("gc-height", [{ points: rows.map(r => [r.start, r.max]) }],
      { marks: [{ level: values.minimum, color: tint[1] }], bounds: [-90, 90],
        formatX: t => onDate(t, z).slice(5), xlabel: "Local month-day · altitude (°)" });
    csv("annual-csv", "solar-year", ["Local_date", "Offset_hours", "Latitude_north", "Longitude_east", "Sunrise", "Sunset",
      "Dark_limit_deg", "Sgr_A_min_deg", "Sgr_A_dark_max_deg", "Qualifying_min_approx"],
      rows.map(r => [onDate(r.start, z), z, values.north, values.east, when(r.rise, z), when(r.set, z),
        values.darkness, values.minimum, r.max, r.visible]));
  };
});
