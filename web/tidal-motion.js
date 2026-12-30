import { bindComparison, bindCursor, bindData, loadData, plot, tableRows } from "./field-tools.js";
import { byId, tell, lines, csv, playback, tint } from "./observatory.js";
import { channel, galwayAudit } from "./tidal-motion-model.js";

const map = byId("crest"), clock = byId("hour"), form = byId("channel-form");
let state, pick;
const nx = 164, ny = 80;
const colors = Array.from({ length: 49 }, (_, i) => {
  const target = i < 24 ? [56, 145, 232] : [247, 187, 89];
  return "rgb(" + [31, 60, 70].map((n, j) => Math.round(n + (target[j] - n) * Math.abs(i - 24) / 24)) + ")";
});
function draw() {
  if (!state) return;
  const { model, v, at, series } = state;
  const hour = clock.valueAsNumber;
  const rows = at(hour);
  const spin = model.spinSpeed * 3.6;
  tell("station", hour.toFixed(2) + " h · Surface rotation at this latitude " + spin.toFixed(0) +
    " km/h · Combined phase " + (rows[2].speed == null ? "undefined." :
      (rows[2].speed * 3.6 / spin).toFixed(2) + " × that speed."));
  tableRows(byId("motions"), rows.map(({ height, current, speed, heading }, i) => [
    ["M2", "S2", "Combined"][i], height.toFixed(3), current.toFixed(3), speed == null ? "Undefined" :
      (speed * 3.6).toFixed(1), heading == null ? "—" : heading.toFixed(1) + "° from N"]));
  lines("series", [{ points: series }], { marks: [{ at: hour, color: tint[1] }], formatY: n => n.toFixed(2), xlabel: "Elapsed hours" });
  plot(map, (ctx, { left, right, top, bottom, x, y }) => {
    const grid = model.grid(nx, ny, hour);
    const dx = (right - left) / nx, dy = (bottom - top) / ny;
    pick = (mx, my) => [(mx - left) / (right - left), (bottom - my) / (bottom - top)];
    const curves = [new Path2D(), new Path2D()];
    for (let i = 0; i < ny; i++) for (let j = 0; j < nx; j++) {
      const cell = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]];
      const h = (cell[0][0] + cell[1][0] + cell[2][0] + cell[3][0]) / 4;
      ctx.fillStyle = colors[24 + Math.round(24 * h / ((1 + v.solar) * (1 + v.west)))];
      ctx.fillRect(x(j / nx), y((i + 1) / ny), dx + .6, dy + .6);
      // Linear edge intersections of Im(z)=0. Split by sign of Re(z).
      let first;
      for (let k = 0; k < 4; k++) {
        const a = cell[k][1], b = cell[(k + 1) % 4][1];
        if ((a < 0) === (b < 0)) continue;
        const p = a / (a - b);
        const X = x((j + [p, 1, 1 - p, 0][k]) / nx), Y = y((i + [0, p, 1, 1 - p][k]) / ny);
        if (first) {
          const curve = curves[Number(h > 0)];
          curve.moveTo(...first); curve.lineTo(X, Y);
          first = null;
        } else first = [X, Y];
      }
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#001018"; ctx.stroke(curves[0]);
    ctx.strokeStyle = "#ffffff"; ctx.stroke(curves[1]);
    ctx.beginPath(); ctx.arc(x(v.along / 100), y(v.across / 100), 6, 0, 2 * Math.PI);
    ctx.fillStyle = "#162831"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c4d7e2"; ctx.textAlign = "right";
    ctx.fillText(String(v.width), left - 5, top + 9, left - 7);
    ctx.fillText("0", left - 5, bottom);
    ctx.textAlign = "left"; ctx.fillText("North · km", left, top - 6);
    ctx.fillText("0", left, bottom + 18);
    ctx.textAlign = "right"; ctx.fillText((model.length / 1000).toFixed(0), right, bottom + 18);
    ctx.textAlign = "center"; ctx.fillText("East · km", x(.5), bottom + 36);
  });
}
const stop = playback(byId("hour-play"), clock, draw);
bindCursor(clock, "elapsed", draw);
for (const [id, value] of [["spring", 0], ["neap", 177.25]]) {
  byId(id).onclick = () => { clock.value = value; clock.dispatchEvent(new Event("input")); };
}
map.addEventListener("click", event => {
  if (!pick) return;
  const coords = pick(event.offsetX, event.offsetY);
  if (coords.some(x => x < 0 || x > 1)) return;
  [form.elements.along.value, form.elements.across.value] = coords.map(x => (x * 100).toFixed(2));
  form.requestSubmit();
});
form.addEventListener("input", stop);
bindComparison(form, v => {
  stop();
  const model = channel(v);
  const at = t => model.site(model.length * v.along / 100, model.breadth * v.across / 100, t);
  const data = Array.from({ length: 1421 }, (_, j) => {
    const { height, current, speed, heading } = at(j / 4)[2];
    return [j / 4, height, current, speed, heading, ...Object.values(v)];
  });
  csv("tide-export", "ideal-channel", ["elapsed_h", "height_m", "current_east_m_s", "normal_phase_m_s",
    "bearing_deg", "depth_m", "latitude_deg", "width_km", "west_ratio", "solar_ratio", "east_pct", "north_pct"], data);
  state = { model, v, at, series: data.map(([t, h]) => [t, h]) };
  tell("channel-summary", "One M2 wavelength · " + (model.length / 1000).toFixed(0) +
    " km. A single traveling wave moves at " + (model.speed * 3.6).toFixed(1) +
    " km/h. M2 and S2 realign every " + model.beatHours.toFixed(2) + " h at the origin.");
  draw();
});

const utc = minute => new Date(minute * 60000).toISOString().slice(0, 19);
bindData(byId("galway-form"), loadData("galway-highs.json"), (data, v) => {
  const r = galwayAudit(data, v);
  const label = t => utc(t).replace("T", " ").slice(0, 16) + " UTC";
  tell("galway-summary", "Starting high " + label(r.base) + ". " + r.hit + " of " + r.count +
    " later peaks (" + r.percent.toFixed(2) + "%) land within ±" + v.tolerance + " min. Median absolute error " +
    r.typical.toFixed(1) + " min · 95th percentile " + r.p95.toFixed(1) + " min.");
  const rates = r.sweep.map(s => s.percent);
  tell("galway-extreme", "Largest miss " + Math.abs(r.worst.error).toFixed(1) + " min at " + label(r.worst.measured) +
    ". With testing from February, all 56 references span " + Math.min(...rates).toFixed(1) + "% to " +
    Math.max(...rates).toFixed(1) + "% within tolerance. The M2 clock repeats every " +
    (data.period / 60).toFixed(5) + " hours.");
  lines("tide-errors", [{ points: r.rows.map(t => [t.measured, t.error]), dots: true, size: 1.1 }], {
    formatX: m => utc(m).slice(0, 4), xlabel: "Year · measured minus predicted (min)",
    marks: [{ level: v.tolerance, color: tint[1] }, { level: -v.tolerance, color: tint[1] }, { level: 0 }],
  });
  tableRows(byId("tide-stats"), r.years.map(y => [y.year, y.count, y.hit, y.median.toFixed(1),
    y.typical.toFixed(1), Math.abs(y.worst.error).toFixed(1)]));
  csv("galway-csv", "galway-m2", ["measured_utc", "predicted_utc", "cycle", "error_min", "within_limit",
    "tolerance_min", "anchor_utc", "half_window_min", "source"], r.rows.map(x => [utc(x.measured), utc(x.predicted),
    x.n, x.error, x.pass, v.tolerance, utc(r.base), r.width, "Marine Institute Ireland · Galway Port · CC BY 4.0"]));
  csv("galway-sweep", "galway-anchors", ["anchor_utc", "test_start_utc", "count", "hits", "percent",
    "tolerance_min", "half_window_min", "source"], r.sweep.map(x => [utc(x.base), "2009-02-01", x.count,
    x.hit, x.percent, v.tolerance, r.width, "Marine Institute Ireland · Galway Port · CC BY 4.0"]));
});
