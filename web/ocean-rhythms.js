import { bindCursor, bindData, loadData, loadModel, plot, tableRows } from "./field-tools.js";
import { byId, tell, minute, day, lines, tint, csv } from "./observatory.js";
import { perigeePairs, harborCheck, rmm, currentRose, compass } from "./ocean-rhythms-model.js";

bindData(byId("perigee-form"), loadData("harbor-tides-2025.json"), (data, { first, last, station, hours }) => {
  const all = perigeePairs(Astronomy, first, last, hours);
  const pairs = all.filter(p => p.match);
  const cells = p => [p.name, minute(p.time), minute(p.perigee.time), p.offset.toFixed(2), Math.round(p.perigee.km)];
  tableRows(byId("pairs"), pairs.map(cells));
  csv("perigee-csv", "perigee-phases", ["Phase", "Phase_UT", "Perigee_UT", "Signed_hours", "Perigee_km", "Limit_h", "Qualifies"],
    all.map(p => [...cells(p), hours, p.match]));
  tell("perigee-summary", pairs.length + " of " + all.length + " phases qualify in " + first + "–" + last +
    ". That averages " + (pairs.length / (last - first + 1)).toFixed(2) + " per year.");
  const local = harborCheck(Astronomy, data, station, hours);
  tell("gauge-summary", data.stations[station].name + " · " + local.filter(r => r.match).length +
    " of " + local.length + " phases in 2025 meet the timing rule.");
  const summary = [true, false].map(match => {
    const group = local.filter(p => p.match === match && p.complete);
    const mean = key => group.length ? (group.reduce((s, p) => s + p[key], 0) / group.length).toFixed(3) + " m" : "—";
    return [match ? "Within limit" : "Outside limit", group.length, mean("observed"), mean("predicted")];
  });
  tableRows(byId("gauge-groups"), summary);
  tableRows(byId("gauge"), local.map(p => [p.name + " " + minute(p.time).slice(5) + (p.complete ? "" : " *"),
    p.match ? "Yes" : "No", p.offset.toFixed(1), p.observed?.toFixed(3) ?? "—", p.predicted?.toFixed(3) ?? "—"]));
});

loadModel().then(model => {
  const inputs = ["latitude", "declination", "distance"].map(byId);
  function render() {
    const [lat, dec, km] = inputs.map(f => f.valueAsNumber);
    const points = Array.from({ length: 361 }, (_, h) => [h, 100 * model.equilibrium_tide(lat, dec, h, km)]);
    const heights = points.map(r => r[1]);
    tell("equilibrium-summary", "Latitude " + lat + "°, declination " + dec + "°, distance " + km +
      " km. Peak-to-trough range " + (Math.max(...heights) - Math.min(...heights)).toFixed(2) + " cm.");
    lines("equilibrium-plot", [{ points }], { bounds: [-30, 50], marks: [{ level: 0, color: tint[1] }],
      xlabel: "Hour angle (°) · height (cm)" });
  }
  for (const field of inputs) bindCursor(field, field.id, render);
  render();
}).catch(() => tell("equilibrium-summary", "Could not load the model. Reload to try again."));

bindData(byId("rmm-form"), loadData("rmm-checks.json"), (data, { x, y }) => {
  const { phase, amplitude } = rmm(x, y);
  tell("rmm-summary", phase ? "Phase " + phase + ", amplitude " + amplitude.toFixed(4) +
    (amplitude < 1 ? ". Inside the weak-signal circle." : ". At or outside the unit circle.") : "Amplitude zero. Direction and phase are undefined.");
  plot(byId("rmm-plot"), (ctx, { width, height }) => {
    const mid = width / 2, center = height / 2;
    const R = Math.min(mid, center) - 24, scale = R / Math.max(2, amplitude * 1.1);
    ctx.textAlign = "center";
    for (let i = 0; i < 8; i++) {
      const angle = Math.PI + i * Math.PI / 4;
      const xy = (a, r) => [mid + r * Math.cos(a), center - r * Math.sin(a)];
      ctx.beginPath();
      ctx.moveTo(mid, center);
      ctx.lineTo(...xy(angle, R));
      ctx.strokeStyle = "#53697b";
      ctx.stroke();
      ctx.fillStyle = i + 1 === phase ? tint[1] : "#d3e4ea";
      const [tx, ty] = xy(angle + Math.PI / 8, R + 12);
      ctx.fillText(String(i + 1), tx, ty + 5);
    }
    ctx.fillStyle = tint[0] + "20";
    ctx.strokeStyle = tint[0];
    ctx.beginPath();
    ctx.arc(mid, center, scale, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tint[1];
    ctx.beginPath();
    ctx.arc(mid + scale * x, center - scale * y, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#d3e4ea";
    ctx.fillText("+RMM2", mid, 14);
    ctx.fillText("+RMM1", mid + R + 20, center - 4);
  });
  tell("rmm-check", "The calculation matched " + data.tested.toLocaleString("en") +
    " valid daily labels through " + data.last + ". These eight checks use dates close to sector boundaries.");
  tableRows(byId("checks"), data.examples.map(([date, a, b, expected]) => {
    const result = rmm(a, b);
    return [date, a, b, expected, result.phase, result.amplitude.toFixed(4)];
  }));
});

bindData(byId("rose-form"), loadData("m6-velocity.json"), (data, { month, year, speed }) => {
  const { bins, selected, used, available, monthly, daily } = currentRose(data, +month, +year, speed);
  const counts = bins.map(b => b.reduce((a, v) => a + v, 0));
  const most = Math.max(...counts);
  const directions = compass.filter((_, i) => counts[i] === most);
  tell("rose-summary", !available ? "No observations in that selection. Change the month or year." :
    !used ? "None of the " + available + " measurements meet this speed cut." :
    used + " of " + available + " observations retained. Most frequent toward " + directions.join(" and ") +
      " (" + most + " per leading sector).");
  plot(byId("current-rose"), (ctx, { width, height }) => {
    const x = width / 2, y = height / 2, radius = Math.min(x, y) - 24;
    const limit = Math.max(10, Math.ceil(10 * most / (used || 1)) * 10);
    ctx.strokeStyle = "#3f5c6d";
    ctx.fillStyle = "#d5e5ea";
    ctx.textAlign = "center";
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(x, y, radius * i / 4, 0, 2 * Math.PI);
      ctx.stroke();
    }
    bins.forEach((bin, i) => {
      const a = Math.PI * i / 8 - Math.PI / 2;
      if (i % 2 === 0) ctx.fillText(compass[i], x + Math.cos(a) * (radius + 13), y + Math.sin(a) * (radius + 13) + 5);
      let prev = 0;
      for (let j = 0; j < 4; j++) {
        if (!bin[j]) continue;
        const r = prev + radius * bin[j] * 100 / (used * limit);
        ctx.beginPath();
        ctx.arc(x, y, r, a - 0.17, a + 0.17);
        ctx.arc(x, y, prev, a + 0.17, a - 0.17, true);
        ctx.closePath();
        ctx.fillStyle = tint[j];
        ctx.fill();
        prev = r;
      }
      ctx.fillStyle = "#d5e5ea";
    });
    ctx.textAlign = "left";
    ctx.fillText("Rim " + limit + "%", 7, 17);
  });
  const row = r => [day(r.ms).slice(0, 7), r.count, r.expected, r.u.toFixed(2), r.v.toFixed(2)];
  tableRows(byId("month-support"), selected.map(row));
  const rows = bins.map((bin, i) => [compass[i], ...bin, used ? (100 * counts[i] / used).toFixed(2) + "%" : "—"]);
  tableRows(byId("sectors"), rows);
  csv("rose-csv", "m6-rose", ["Month", "Year_or_all", "Minimum_cm_s", "Toward", "Under10", "10to20", "20to30", "30plus", "Share"],
    rows.map(r => [month, +year || "All", speed, ...r]));
  lines("mean-flow", [{ points: daily.map(r => [r.ms, r.u]) },
    { points: monthly.map(r => [r.mid, r.u]), color: tint[1] }],
    { formatX: t => day(t).slice(0, 7), marks: selected.map(r => ({ at: r.mid })), xlabel: "Source month · east (cm/s)" });
  csv("months-csv", "m6-means", ["Month", "Count", "Slots", "East_cm_s", "North_cm_s"], monthly.map(row));
});
