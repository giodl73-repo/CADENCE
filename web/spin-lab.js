import { bindComparison, bindCursor, bindData, loadModel, plot, tableRows } from "./field-tools.js";
import { byId, tell, csv, playback, saveDates, tint } from "./observatory.js";
import { poleVectors, torque, seasons, seasonPoint, perihelionTerms } from "./spin-lab-model.js";

const engine = loadModel();
const rad = Math.PI / 180;
const sig = n => Number(n.toPrecision(6)).toString();
const table = (id, rows) => tableRows(byId(id), rows);
const date = t => new Date(t).toISOString().split("T")[0];
const axisNames = ["Spring", "Summer", "Autumn", "Winter"];
bindComparison(byId("vectors-form"), v => {
  const rows = poleVectors(Astronomy, v);
  const time = new Date(rows[0].ms).toISOString().replace("T", " ").slice(0, 19);
  tell("vectors-summary", time + " UT · EQJ · " + (v.poleSign === "North" ? "north poles." : "spin vectors.") +
    " Right ascension is in degrees.");
  table("axes", rows.map(p => [p.body, ...[p.x, p.y, p.z].map(n => n.toFixed(7)), p.ra.toFixed(4),
    p.dec.toFixed(4), p.retrograde ? "Retrograde" : "Prograde"]));
  csv("axis-csv", "planet-poles", ["body", "epoch_ut", "reference", "direction", "x", "y", "z",
    "ra_deg", "dec_deg", "retrograde", "source", "comparison_years"], rows.map(p => [
    p.body, time, "J2000 mean equator and equinox", v.poleSign, p.x, p.y, p.z, p.ra, p.dec,
    p.retrograde, "Astronomy Engine 2.1.19 RotationAxis", "1900 to 2100"]));
});

function path(ctx, points, color, weight = 1.6) {
  ctx.lineWidth = weight;
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    if (i) ctx.lineTo(...point);
    else ctx.moveTo(...point);
  }
  ctx.stroke();
}
function marker(ctx, p, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(...p, r, 0, 2 * Math.PI); ctx.fill();
}
const sample = fn => Array.from({ length: 241 }, (_, i) => fn(i / 240));
const cone = byId("cone"), clock = byId("orbit-time");
let spin, orbit;
function drawSpin() {
  if (!spin) return;
  const { v, r } = spin;
  const fraction = r.years ? cone.valueAsNumber / 100 : 0;
  const theta = -Math.sign(r.rate) * 2 * Math.PI * fraction;
  const tilt = v.tilt * rad;
  tell("cone-state", r.years ? sig(r.years * fraction) + " yr elapsed · " + (fraction * 360).toFixed(1) +
    "° " + (r.rate > 0 ? "westward." : "eastward.") : "This pole is stationary in the model.");
  plot(byId("precession"), (ctx, { width, height }) => {
    const scale = Math.min(width, height) * .4, cx = width / 2, cy = height / 2;
    // Orthographic view, 23 degrees above the orbital plane.
    const project = (a, b, c) => [cx + scale * a, cy - scale * (c * Math.cos(.4) + b * Math.sin(.4))];
    const tip = a => project(Math.sin(tilt) * Math.cos(a), Math.sin(tilt) * Math.sin(a), Math.cos(tilt));
    path(ctx, sample(f => project(Math.cos(f * 2 * Math.PI), Math.sin(f * 2 * Math.PI), 0)), "#557386");
    path(ctx, [project(0, 0, -1), project(0, 0, 1)], tint[1], 1.5);
    marker(ctx, project(0, 0, 1), 4, tint[1]);
    ctx.setLineDash([4, 3]);
    path(ctx, sample(f => tip(f * 2 * Math.PI)), "#6ebab4");
    ctx.setLineDash([]);
    if (r.years) path(ctx, sample(f => tip(theta * f)), tint[0], 2);
    marker(ctx, [cx, cy], 15, "#416e99");
    path(ctx, [[cx, cy], tip(theta)], tint[0], 3);
    marker(ctx, tip(theta), 6, tint[0]);
    ctx.fillStyle = "#dcebf1"; ctx.fillText(v.tilt + "° tilt", 12, height - 12);
  });
}
const stopSpin = playback(byId("cone-play"), cone, drawSpin);
bindCursor(cone, "conePct", drawSpin);
byId("torque-form").addEventListener("input", stopSpin);
bindData(byId("torque-form"), engine, (wasm, v) => {
  stopSpin();
  const r = torque(wasm, v);
  spin = { v, r };
  tell("torque-summary", "Stellar torque alone · " + sig(r.rate) + "″ per year · " +
    (r.years ? sig(r.years) + " Julian years per turn." : "No moving cone in this model."));
  tell("spin-warning", r.warnings.join(" "));
  byId("cone-play").disabled = cone.disabled = !r.years;
  table("sensitivity", [.5, 1, 2].map(m => {
    const d = v.au * m;
    let p;
    try { p = torque(wasm, v, d); }
    catch { return [sig(d), "Outside model", "—", "—", "—", "—"]; }
    return [sig(d) + (m === 1 ? " · chosen" : ""), sig(p.days), sig(p.hours), sig(p.h),
      sig(p.rate), p.years ? sig(p.years) : "—"];
  }));
  drawSpin();
});

function drawSeason() {
  if (!orbit) return;
  const { wasm, q } = orbit;
  const f = clock.valueAsNumber / 100, p = seasonPoint(wasm, q, f);
  tell("orbital-state", "Day " + p.days.toFixed(2) + " · Ls " + (Math.round(p.longitude * 100) / 100 % 360).toFixed(2) +
    "° · distance " + p.distance.toFixed(3) + " × semimajor axis.");
  plot(byId("orbit-diagram"), (ctx, { width, height }) => {
    const scale = .37 * Math.min(width, height);
    const cx = width / 2 + scale * q.ecc * Math.cos(q.peri * rad);
    const cy = height / 2 - scale * q.ecc * Math.sin(q.peri * rad);
    const xy = ({ x, y }) => [cx + scale * x, cy - scale * y];
    const point = t => xy(seasonPoint(wasm, q, t));
    const pathAt = t => {
      const a = t * 2 * Math.PI;
      const r = (1 - q.ecc ** 2) / (1 + q.ecc * Math.cos(a - q.peri * rad));
      return xy({ x: r * Math.cos(a), y: r * Math.sin(a) });
    };
    ctx.textAlign = "center";
    for (let i = 0; i < 4; i++) {
      const pos = pathAt(i / 4), a = i * Math.PI / 2;
      path(ctx, [[cx, cy], pos], "#527183");
      path(ctx, sample(t => pathAt((i + t) / 4)), tint[i], 2.8);
      ctx.fillStyle = "#e1f4ff";
      ctx.fillText((i * 90) + "°", pos[0] + 20 * Math.cos(a), pos[1] - 18 * Math.sin(a) + 5, 37);
    }
    for (let i = 0; i < 40; i++) marker(ctx, point(i / 40), 2, "#bcd1dc");
    marker(ctx, [cx, cy], 8, tint[1]);
    path(ctx, [[cx, cy], xy(p)], "#f0f8ff");
    marker(ctx, xy(p), 9, "#132938");
    marker(ctx, xy(p), 6, "#effbff");
  });
}
const stopSeason = playback(byId("orbit-time-play"), clock, drawSeason, 66);
bindCursor(clock, "yearPct", drawSeason);
byId("seasons-form").addEventListener("input", stopSeason);
bindData(byId("seasons-form"), engine, (wasm, v) => {
  stopSeason();
  const q = seasons(wasm, v);
  orbit = { wasm, q };
  tell("seasons-summary", q.period + " days per year · e = " + q.ecc + " · perihelion Ls " + q.peri.toFixed(3) +
    "° · " + (q.solarDay ? q.solarDay.toFixed(6) + " Earth days per mean solar day." :
      "Synchronous spin gives no finite mean solar day.") + " Small dots mark equal times.");
  table("quarters", q.quarters.map((s, i) => [axisNames[i], s.ls + "–" + (s.ls + 90) + "°", date(s.at),
    s.days.toFixed(2), s.sols == null ? "—" : s.sols.toFixed(2)]));
  csv("season-csv", "season-lengths", ["world", "northern_season", "start_ls", "start_date", "end_date",
    "days", "mean_solar_days", "period_days", "eccentricity", "peri_ls", "rotation_hours"],
  q.quarters.map((s, i) => [v.world, axisNames[i], s.ls, date(s.at), date(s.finish), s.days, s.sols,
    q.period, q.ecc, q.peri, q.rotation]));
  saveDates("seasons-tsv", "season-markers", q.quarters.map(s => [
    v.world + " Ls " + s.ls + "°", s.at, s.at, "Ideal Kepler orbit · scenario · spin-lab.html?" +
      new URLSearchParams(v) + "#seasons"]));
  drawSeason();
});

bindComparison(byId("apsides-form"), v => {
  const entries = perihelionTerms(v.terms), sum = entries.reduce((s, p) => s + p.value, 0);
  tell("apsides-summary", "Sum " + sum.toExponential(6) + ". Converting 3π/2 radians per unit sum gives " +
    (972000 * sum / .241).toFixed(5) + "″ per year. With the printed factor 75 the numerical result is " +
    (75 * sum / .241).toExponential(5) + ".");
  table("contributions", entries.map(r => [r.body, r.ratio.toExponential(2), r.distance,
    r.value.toExponential(4), r.arcsec.toFixed(6)]));
});
