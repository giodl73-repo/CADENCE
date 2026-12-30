import { bindCursor, bindData, loadData, loadModel, plot, tableRows } from "./field-tools.js";
import { byId, tell, day, lines, tint, csv, playback } from "./observatory.js";
import { dot, times, poles, trail, nutation, longitudeRates } from "./orientation-model.js";
import { separation } from "./star-lab-model.js";

const orientation = loadData("orientation.json");
const stars = loadData("stellar-frames.json");
const degree = x => x.toFixed(3) + "°";

function poleDisplay([data, catalog]) {
  const slider = byId("epoch");
  const paths = times(data).map(year => poles(data, catalog, year));
  const center = data.eclipticICRS[2000], north = catalog.rotations[2000][0];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const horizontal = cross(north, center);
  function draw() {
    const current = poles(data, catalog, slider.valueAsNumber);
    const { epoch, tilt, spin, ecliptic } = current;
    tell("pole-current", "Epoch " + epoch + " · tilt " + degree(tilt) + " · orbital pole " +
      degree(separation(center, ecliptic)) + " from its J2000 direction.");
    const e1 = catalog.rotations[epoch][0], e2 = cross(ecliptic, e1);
    const angle = tilt * Math.PI / 180;
    const cone = Array.from({ length: 181 }, (_, j) => ecliptic.map((v, i) => v * Math.cos(angle) +
      Math.sin(angle) * (e1[i] * Math.cos(j * Math.PI / 90) + e2[i] * Math.sin(j * Math.PI / 90))));
    plot(byId("paths"), (ctx, { width, height }) => {
      const R = Math.min(width / 4 - 13, height / 2 - 35);
      ctx.textAlign = "center";
      for (const [x, radius, label] of [[width / 4, 30, "Both · 30°"], [width * 0.75, 2, "Orbit · 2°"]]) {
        const y = height / 2 - 7, scale = R / Math.sin(radius * Math.PI / 180);
        const point = p => [x + scale * dot(p, horizontal), y - scale * dot(p, north)];
        ctx.fillStyle = "#d4e5ec";
        ctx.fillText(label, x, y + R + 23);
        ctx.strokeStyle = "#375266";
        ctx.beginPath();
        ctx.arc(x, y, R, 0, Math.PI * 2);
        ctx.moveTo(x - R, y);
        ctx.lineTo(x + R, y);
        ctx.moveTo(x, y - R);
        ctx.lineTo(x, y + R);
        ctx.stroke();
        function curve(path, color, dashed = false) {
          ctx.beginPath();
          ctx.setLineDash(dashed ? [3, 4] : []);
          ctx.lineWidth = dashed ? 1.2 : 2;
          ctx.strokeStyle = color;
          path.forEach((p, i) => i ? ctx.lineTo(...point(p)) : ctx.moveTo(...point(p)));
          ctx.stroke();
          ctx.setLineDash([]);
        }
        function dotAt(p, color) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(...point(p), 5, 0, 2 * Math.PI);
          ctx.fill();
        }
        if (radius === 30) {
          curve(paths.map(p => p.spin), tint[0]);
          curve(cone, "#eee5d3", true);
          curve([spin, ecliptic], tint[1], true);
          dotAt(spin, tint[0]);
        }
        curve(paths.map(p => p.ecliptic), tint[1]);
        dotAt(ecliptic, tint[1]);
      }
    });
  }
  bindCursor(slider, "epoch", draw);
  playback(byId("epoch-play"), slider, draw, 70, 100);
  draw();
}
Promise.all([orientation, stars]).then(poleDisplay).catch(() => tell("pole-current", "Pole data unavailable. Reload to try again."));

bindData(byId("torque-form"), loadModel(), (model, values) => {
  const { points, mean } = longitudeRates(model, values);
  tell("torque-summary", "Solar mean " + mean.toFixed(3) + " arcseconds per year westward. June solstice " +
    points[90][1].toFixed(2) + ", December " + points[270][1].toFixed(2) + ".");
  lines("rate", [{ points }], { marks: [{ level: mean, color: tint[1] }], bounds: [0, Math.max(...points.map(p => p[1])) * 1.1],
    xlabel: "Solar longitude (°) · rate (″/yr)" });
  tableRows(byId("rate-rows"), points.filter(([x]) => x % 45 === 0 && x < 360)
    .map(([x, v]) => [x + "°", v.toFixed(3), (v / mean).toFixed(2) + "×"]));
});

bindData(byId("trail-form"), stars, (catalog, values) => {
  const rows = trail(catalog, values);
  const first = rows[0], last = rows.at(-1);
  tell("trail-summary", values.star + " · RA " + degree(first.ra) + " to " + degree(last.ra) +
    ", declination " + degree(first.dec) + " to " + degree(last.dec) + ". Position angle changes by " +
    degree(last.pa - first.pa) + ". Gold marks the last direction.");
  lines("ra-dec", [{ points: rows.map(r => [r.ra, r.dec]) },
    { points: [[last.ra, last.dec]], color: tint[1], dots: true, size: 4 }], { xlabel: "Right ascension (°)" });
  lines("pa-trace", [{ points: rows.map(r => [r.year, r.pa]) }], { xlabel: "Julian epoch · angle (°)" });
  const cells = rows.map(r => [r.year, r.ra.toFixed(5), r.dec.toFixed(5), r.pa.toFixed(5)]);
  tableRows(byId("trail-rows"), cells);
  csv("trail-csv", "fixed-star-trail", ["Fixed_target", "Epoch", "RA_deg", "Dec_deg", "Position_angle_deg"],
    cells.map(r => [values.star, ...r]));
});

bindData(byId("nutation-form"), orientation, (data, values) => {
  const { rows, largest, largestPole, rms } = nutation(data, values);
  tell("nutation-summary", rows.length + " daily samples. Largest absolute component difference " +
    Math.abs(largest.diff).toFixed(3) + " mas on " + day(largest.ms) + " TT. Root mean square " + rms.toFixed(3) + " mas.");
  const date = t => rows.length > 720 ? day(t).slice(0, 4) : day(t).slice(5);
  const curve = (key, color, dash = []) => ({ points: rows.map(r => [r.ms, r[key]]), color, dash });
  const range = rows.length === 1 ? [rows[0].ms - 43200000, rows[0].ms + 43200000] : undefined;
  lines("series", [curve("a", tint[0]), curve("b", tint[1], [4, 4])],
    { range, formatX: date, xlabel: "TT date · arcseconds" });
  lines("residual", [curve("diff", tint[0]), curve("pole", tint[1])],
    { range, formatX: date, marks: [{ level: 0 }], xlabel: "TT date · milliarcseconds" });
  tell("pole-diff", "Largest estimated pole separation " + largestPole.pole.toFixed(3) +
    " mas on " + day(largestPole.ms) + " TT. The longitude difference projects with the sine of obliquity.");
  csv("nutation-csv", "nutation-" + values.component, ["Date_TT", "Component", "A_arcsec", "B_arcsec", "B_minus_A_mas", "Pole_gap_mas"],
    rows.map(r => [day(r.ms), values.component, r.a, r.b, r.diff, r.pole]));
});
