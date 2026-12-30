import { bindComparison, bindCursor, bindData, loadData, plot, tableRows } from "./field-tools.js";
import { byId, tell, minute, lines, tint, csv, playback } from "./observatory.js";
import { perseidDay, radiantSky, profile, butterfly, sections, switchDuration, virtualPole } from "./activity-model.js";

let radiant, selected;
const quarter = byId("quarter");
function showMap() {
  if (!radiant) return;
  const { land, values, rows } = radiant;
  const current = rows[quarter.valueAsNumber];
  const check = radiantSky(Astronomy, current.ms);
  tell("radiant-status", minute(current.ms) + " UT · radiant " + current.radiant.toFixed(1) + "°, Sun " +
    current.sun.toFixed(1) + "°. " + (current.ok ? "Both limits pass." :
      (current.radiant < values.minimum ? "Radiant too low. " : "") + (current.sun > +values.dark ? "Sky too light." : "")));
  plot(byId("world"), (ctx, { width, height }) => {
    const w = Math.min(width - 8, 2 * (height - 12)), h = w / 2;
    const X = lon => (width - w) / 2 + (lon + 180) * w / 360;
    const Y = lat => (height - h) / 2 + (90 - lat) * h / 180;
    ctx.save();
    ctx.beginPath();
    ctx.rect(X(-180), Y(90), w, h);
    ctx.clip();
    for (let lat = -89; lat <= 89; lat += 2) {
      for (let lon = -179; lon <= 179; lon += 2) {
        const q = check(lat, lon);
        ctx.fillStyle = q.sun > +values.dark ? "#39556c" : q.radiant < values.minimum ? "#08131f" :
          "hsl(174, 55%, " + (22 + q.radiant * 0.42) + "%)";
        ctx.fillRect(X(lon - 1), Y(lat + 1), w / 180 + 0.6, h / 90 + 0.6);
      }
    }
    ctx.strokeStyle = "#e6f6f8";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (const item of land.geometry) {
      const polygons = item.type === "Polygon" ? [item.coordinates] : item.coordinates;
      for (const polygon of polygons) for (const ring of polygon) {
        ring.forEach(([lon, lat], i) => i ? ctx.lineTo(X(lon), Y(lat)) : ctx.moveTo(X(lon), Y(lat)));
      }
    }
    ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(X(-180), Y(0));
    ctx.lineTo(X(180), Y(0));
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = tint[1];
    ctx.strokeStyle = "#15202c";
    ctx.beginPath();
    ctx.arc(X(values.longitude), Y(values.latitude), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  const curve = (key, color) => ({ points: rows.map((r, i) => [i / 4, r[key]]), color });
  lines("altitudes", [curve("radiant", tint[0]), curve("sun", tint[1])], { range: [0, 24], bounds: [-90, 90],
    marks: [{ at: quarter.valueAsNumber / 4 }, { level: values.minimum }, { level: +values.dark }],
    xlabel: "UT hour · altitude (°)" });
}
const pause = playback(byId("quarter-play"), quarter, showMap, 160);
bindCursor(quarter, "quarter", showMap);
byId("radiant-form").addEventListener("input", pause);
bindData(byId("radiant-form"), loadData("saros-land.json"), (land, values) => {
  pause();
  const { rows } = perseidDay(Astronomy, values);
  radiant = { rows, land, values };
  showMap();
  tell("radiant-count", rows.filter(r => r.ok).length +
    " of 96 quarter-hour samples pass both cuts. Teal is the radiant, gold is the Sun. Dashed lines mark the limits and selected time.");
  csv("radiant-csv", "perseids", ["UT", "Latitude", "Longitude", "Radiant_deg", "Sun_deg", "Radiant_limit", "Solar_limit", "Pass"],
    rows.map(r => [minute(r.ms), values.latitude, values.longitude, r.radiant, r.sun, values.minimum, values.dark, r.ok]));
});

bindComparison(byId("shower-form"), ({ shower, metric, minHours }) => {
  const rows = profile(shower, metric, minHours);
  const percent = r => r.fraction == null ? "—" : (100 * r.fraction).toFixed(1) + "%";
  const status = d => {
    const r = rows.find(r => r.offset === d);
    return r.fraction == null ? "unavailable" : percent(r);
  };
  tell("retained", shower + " · day +1 " + status(1) + ", day +2 " + status(2) +
    ". A ratio requires retained data on both the selected day and day zero.");
  const pairs = rows.map(r => [r.offset, r.value]);
  lines("profile", [{ points: pairs }, { points: pairs, dots: true, color: tint[1], size: 4 }], {
    bounds: [0, 1.1 * Math.max(1, ...rows.map(r => r.value ?? 0))], marks: [{ at: 0 }],
    xlabel: "Night offset · " + (metric === "zhr" ? "ZHR" : "meteors per hour") });
  tableRows(byId("profile-rows"), rows.map(r => [(shower === "Geminids" ? "Dec " : "Aug ") + r.date,
    r.offset, r.hours ?? "—", r.count ?? "—", r.raw?.toFixed(1) ?? "—",
    r.zhr ? r.zhr + " ± " + r.error : "—", percent(r)]));
});

const rotation = byId("rotation");
function showBelts() {
  if (!selected) return;
  const { rows, starts } = selected;
  const i = Math.round(rotation.valueAsNumber / Number(rotation.max) * (rows.length - 1));
  const row = rows[i];
  tell("sunspot-status", "Rotation " + row.rotation + " · around " + row.date + ". " +
    (row.total ? "Area-weighted absolute latitude " + row.average.toFixed(1) + "°." : "No recorded area."));
  plot(byId("butterfly"), (ctx, { left, right, x, y, bottom, width }) => {
    const X = ms => x(((ms - rows[0].time) / (rows.at(-1).time - rows[0].time) * (rows.length - 1) + 0.5) / rows.length);
    const Y = lat => y((lat + 65) / 130);
    ctx.fillStyle = "#cfdee6";
    ctx.textAlign = "right";
    ctx.strokeStyle = "#263e51";
    for (const lat of [-60, -30, 0, 30, 60]) {
      ctx.fillText(lat + "°", left - 4, Y(lat) + 4);
      ctx.beginPath();
      ctx.moveTo(left, Y(lat));
      ctx.lineTo(right, Y(lat));
      ctx.stroke();
    }
    // Combine rotations into a screen column by maximum area so that an
    // inactive later rotation cannot paint over an earlier one.
    const columns = Math.min(rows.length, Math.floor(right - left));
    const w = (right - left) / columns;
    for (let k = 0; k < columns; k++) {
      const a = Math.floor(k * rows.length / columns), b = Math.floor((k + 1) * rows.length / columns);
      for (let j = 0; j < 50; j++) {
        let area = 0;
        for (let r = a; r < b; r++) area = Math.max(area, rows[r].areas[j]);
        if (!area) continue;
        const lat = j => Math.asin(j / 25 - 1) * 180 / Math.PI;
        const t = Math.log1p(area) / Math.log(2581);
        ctx.fillStyle = "hsl(" + (23 + t * 27) + ",92%," + (21 + t * 60) + "%)";
        const upper = Math.min(65, lat(j + 1)), lower = Math.max(-65, lat(j));
        if (upper > lower) ctx.fillRect(left + k * w, Y(upper), w + 0.2, Y(lower) - Y(upper) + 0.25);
      }
    }
    ctx.strokeStyle = "#b4d8ee80";
    ctx.fillStyle = "#dae4ee";
    ctx.textAlign = "center";
    let last = -Infinity;
    for (const [cycle, date] of starts) {
      const pos = X(Date.parse(date + "-01"));
      if (pos < left || pos > right) continue;
      ctx.beginPath();
      ctx.moveTo(pos, Y(65));
      ctx.lineTo(pos, bottom);
      ctx.stroke();
      if (pos > last + 27) { ctx.fillText(cycle, pos, Y(65) - 5); last = pos; }
    }
    ctx.strokeStyle = tint[0];
    ctx.beginPath();
    ctx.moveTo(X(row.time), Y(65));
    ctx.lineTo(X(row.time), bottom);
    ctx.stroke();
    const ticks = width < 500 ? 2 : 4;
    for (let j = 0; j <= ticks; j++) {
      ctx.textAlign = j === 0 ? "left" : j === ticks ? "right" : "center";
      ctx.fillText(rows[Math.round((rows.length - 1) * j / ticks)].date.slice(0, 7), x(j / ticks), bottom + 22);
    }
  });
}
bindCursor(rotation, "rotation", showBelts);
bindData(byId("sunspots-form"), loadData("butterfly.json"), (data, { from, to }) => {
  selected = butterfly(data, from, to);
  showBelts();
  tell("cycle-starts", selected.starts.length ? "Minima · " + selected.starts.map(([n, date]) =>
    "Cycle " + n + " in " + date).join(", ") + "." : "No cycle minimum in this selection.");
  csv("sunspots-csv", "solar-belts", ["Carrington_rotation", "Approx_date", "Area_millionths", "Mean_abs_lat_deg"],
    selected.rows.map(r => [r.rotation, r.date, r.total, r.average]));
});

bindComparison(byId("reversal-form"), ({ section, spacing, rate }) => {
  const v = switchDuration(+section, spacing, rate);
  tell("width", v.site + " · " + v.width.toFixed(2) + " m of section represents " + v.duration.toFixed(2) +
    " kyr on the published age model. Midpoint " + v.midpoint.toFixed(2) + " ka.");
  const curves = sections.map(([, , , start, end], i) =>
    ({ points: [[-start, 4 - i], [-end, 4 - i]], color: +section === i ? tint[1] : tint[0] }));
  lines("durations", [...curves, ...curves.map(q => ({ ...q, dots: true, size: 4 }))],
    { bounds: [0, 4], formatX: x => (-x).toFixed(2), formatY: y => y ? "#" + (5 - y) : "",
      xlabel: "Age (ka) · older to younger" });
  tableRows(byId("width-rows"), sections.map(([site, start, end, older, younger], i) =>
    [(i + 1) + ". " + site, (end - start).toFixed(2), older, younger, (older - younger).toFixed(2)]));
  tell("resolution", "At the assumed constant rate the same thickness takes " + v.apparent.toFixed(2) +
    " kyr. Samples " + spacing + " cm apart are about " + v.stepYears.toFixed(1) + " years apart. The switch spans " +
    v.steps.toFixed(1) + " sampling intervals. A narrow change can fall entirely between samples.");
});

bindComparison(byId("pole-form"), ({ lat, lon, decl, incl }) => {
  const q = virtualPole(lat, lon, decl, incl);
  tell("virtual-result", "Virtual pole latitude " + q.latitude.toFixed(2) + "°, east longitude " +
    (q.longitude == null ? "undefined at the pole" : q.longitude.toFixed(2) + "°") +
    ". " + q.classification + " under the ±45° rule. One sample cannot date a rock or isolate the global dipole.");
});
