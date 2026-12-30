import { bindData, bindCursor, loadData, plot, tableRows } from "./field-tools.js";
import { byId, tell, lines, tint, csv, playback } from "./observatory.js";
import { inclinations, angularMomentum, rotationPeriods, translate, camera } from "./galactic-frames-model.js";

const data = Promise.all(["orientation", "stellar-frames", "neighborhood"].map(name => loadData(name + ".json")))
  .then(([orientation, stars, tracks]) => ({ tracks, angles: inclinations(orientation, stars, tracks) }));
const colors = [tint[1], tint[2], tint[0], tint[3], tint[4]];
const position = byId("position"), center = byId("center"), highlight = byId("highlight");
const az = byId("azimuth"), el = byId("elevation");
let orbits, segment;

function drawOrbit() {
  if (!orbits) return;
  const { names, track, local, near, normal } = orbits;
  const onSun = center.value === "sun", paths = onSun ? local : track.positions;
  const idx = (paths.length - 1) / 2 + position.valueAsNumber;
  const dt = track.step * position.valueAsNumber;
  const selected = names.indexOf(highlight.value);
  const view = camera(az.valueAsNumber, el.valueAsNumber);
  const radius = onSun ? (near ? 34 : 6000) : (near ? 9000 : 12000);
  const spacing = onSun ? (near ? 10 : 2000) : 3000;
  const epoch = dt ? (near ? Math.round(1000 * Math.abs(dt)) + " kyr" : Math.abs(dt).toFixed(1) + " Myr") +
    (dt < 0 ? " before" : " after") : "At";
  tell("track-time", epoch + " J1991.25 · " + highlight.value + " · " +
    (onSun ? "Sun-centered axes" : "Galactic center at origin") +
    " · view " + el.value + "° above the disk, rotated " + az.value + "°.");
  position.setAttribute("aria-valuetext", epoch + " J1991.25");
  tell("track-scale", "Grid every " + (spacing >= 1000 ? spacing / 1000 + " kpc" : spacing + " pc") +
    ". Bright trail leads up to the selected time. The faint line shows the remaining path." +
    (!onSun && near ? " These stars overlap on this scale. Switch to the Sun to resolve their separation." : ""));
  const distances = names.map((name, i) => {
    const p = track.positions[idx][i];
    return [(selected === i ? "◆ " : "") + name, Math.hypot(...local[idx][i]).toFixed(2),
      (Math.hypot(...p) / 1000).toFixed(3), p[2].toFixed(1)];
  });
  tableRows(byId("track-rows"), distances);
  [...byId("track-rows").rows].forEach((tr, i) => { tr.cells[0].style.color = colors[i]; });
  plot(byId("neighborhood"), (ctx, { width, height }) => {
    const scale = (Math.min(width, height) - 26) / (2 * radius);
    const project = p => {
      const [x, y, z] = view(p);
      return [width / 2 + x * scale, height / 2 - y * scale, z];
    };
    const path = (points, color, stroke = 1) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = stroke;
      ctx.beginPath();
      points.forEach((p, i) => {
        const [x, y] = project(p);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    const ring = (r, a = [1, 0, 0], b = [0, 1, 0]) => Array.from({ length: 145 }, (_, j) => {
      const t = Math.PI * j / 72;
      return a.map((v, k) => r * (v * Math.cos(t) + b[k] * Math.sin(t)));
    });
    const grid = "#35485b";
    for (let r = spacing; r <= radius; r += spacing) path(ring(r), grid);
    for (let k = 0; k < 3; k++) {
      const a = [0, 0, 0];
      a[k] = radius;
      path([a.map(x => -x), a], grid);
      const [x, y] = project(a);
      ctx.fillStyle = "#99a9bc";
      ctx.fillText("XYZ"[k], x + 1, y + 4);
    }
    if (onSun) {
      const [x, y, z] = normal, h = Math.hypot(x, y);
      path(ring(radius * 0.22, [-y / h, x / h, 0], [-z * x / h, -z * y / h, h]), "#e2e6f599", 1.3);
    } else {
      ctx.fillStyle = "#e4f0ff";
      ctx.fillRect(width / 2 - 2, height / 2 - 2, 4, 4);
    }
    // Render full curves with signed time. Always draw the selected trace last.
    const order = names.map((_, i) => i).sort((a, b) => Number(a === selected) - Number(b === selected));
    for (const i of order) {
      const points = paths.map(p => p[i]);
      path(points.slice(idx), colors[i] + (i === selected ? "77" : "27"), i === selected ? 1.8 : 1);
      path(points.slice(0, idx + 1), colors[i] + (i === selected ? "f0" : "71"), i === selected ? 2.5 : 1.3);
    }
    const markers = paths[idx].map((p, i) => ({ p: project(p), i })).sort((a, b) => a.p[2] - b.p[2]);
    for (const { p: [x, y, z], i } of markers) {
      const size = (i === selected ? 5 : 3) + z / radius;
      ctx.fillStyle = colors[i];
      ctx.strokeStyle = "#101d2b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    const [x, y] = project(paths[idx][selected]);
    ctx.strokeStyle = colors[selected];
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
    const label = names[selected];
    const lx = Math.max(4, Math.min(width - ctx.measureText(label).width - 4, x + 10));
    const ly = y > 30 ? y - 10 : y + 23;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#0c1925";
    ctx.strokeText(label, lx, ly);
    ctx.fillStyle = colors[selected];
    ctx.fillText(label, lx, ly);
    // On wide screens keep the legend and readout visible during playback.
    // The table below exposes the same values at all widths.
    if (width - height >= 510) {
      const middle = height / 2;
      ctx.fillStyle = "#c2d3da";
      ctx.fillText("Trajectories", 22, middle - 96);
      for (const [i, row] of distances.entries()) {
        ctx.fillStyle = colors[i];
        ctx.fillText(row[0], 22, middle - 55 + i * 36);
      }
      const right = width - 190;
      ctx.fillStyle = colors[selected];
      ctx.fillText(label, right, middle - 96);
      const labels = ["From Sun", "From Galactic center", "Height above disk"];
      const units = [" pc", " kpc", " pc"];
      for (const [i, title] of labels.entries()) {
        ctx.fillStyle = "#b9cedc";
        ctx.fillText(title, right, middle - 60 + i * 61);
        ctx.fillStyle = "#eef5f9";
        ctx.fillText(distances[selected][i + 1] + units[i], right, middle - 36 + i * 61);
      }
    }
  });
}

for (const field of [center, highlight, az, el, position]) bindCursor(field, field.id, drawOrbit);
const pause = playback(byId("position-play"), position, drawOrbit, 52, 2);
byId("orbits-form").addEventListener("input", pause);
byId("present").addEventListener("click", () => {
  position.value = 0;
  position.dispatchEvent(new Event("input"));
});
bindData(byId("orbits-form"), data, ({ tracks, angles }, { span }) => {
  pause();
  const track = tracks[span], max = (track.positions.length - 1) / 2;
  const { names } = tracks;
  const local = translate(track, "sun");
  orbits = { track, names, local, near: span === "near", normal: angles.find(r => r.epoch === 2000).normal };
  position.min = -max;
  position.max = max;
  drawOrbit();
  csv("track-csv", "galactic-" + span,
    ["Myr_from_J1991.25", "Object", "X_pc", "Y_pc", "Z_pc", "X_sun_pc", "Y_sun_pc", "Z_sun_pc"],
    track.positions.flatMap((row, i) => row.map((p, j) =>
      [((i - max) * track.step).toFixed(3), names[j], ...p, ...local[i][j].map(v => v.toFixed(5))])));
});

const cursor = byId("epoch");
function drawAngles() {
  if (!segment) return;
  const r = segment.find(row => row.epoch === cursor.valueAsNumber);
  const opts = { marks: [{ at: r.epoch }] };
  const points = field => segment.map(s => [s.epoch, s[field]]);
  lines("gal-angle", [{ points: points("plane") }], { ...opts, xlabel: "Julian epoch · angle of planes (°)" });
  lines("gal-spin", [{ points: points("north") }, { points: points("south"), color: tint[1] }],
    { marks: [...opts.marks, { level: 90 }], bounds: [0, 180], xlabel: "Julian epoch · angle to velocity (°)" });
  tell("pole-result", "J" + r.epoch + " · planes " + r.plane.toFixed(3) + "° apart. North pole " +
    r.north.toFixed(2) + "°, south " + r.south.toFixed(2) + "° from the direction of travel. Velocity projected " +
    "on the north axis " + r.projection.toFixed(2) + " km/s.");
}
bindCursor(cursor, "epoch", drawAngles);
const stop = playback(byId("epoch-play"), cursor, drawAngles);
byId("directions-form").addEventListener("input", stop);
bindData(byId("directions-form"), data, ({ angles }, { begin, end }) => {
  stop();
  if (end <= begin) throw new Error("Choose an end after the first epoch.");
  segment = angles.filter(r => r.epoch >= begin && r.epoch <= end);
  cursor.min = begin;
  cursor.max = end;
  const plane = segment.map(s => s.plane);
  tell("plane-range", "Ecliptic tilt to the Galactic coordinate plane ranges from " + Math.min(...plane).toFixed(3) +
    "° to " + Math.max(...plane).toFixed(3) + "° on this grid.");
  tell("spin-range", "Teal is north, gold is south. The north pole points more nearly along the velocity at " +
    segment.filter(s => s.projection > 0).length + " of " + segment.length + " samples.");
  drawAngles();
  csv("angle-csv", "galactic-orientation", ["Julian_epoch", "Plane_deg", "North_deg", "South_deg", "North_km_s"],
    segment.map(s => [s.epoch, s.plane, s.north, s.south, s.projection]));
});
bindData(byId("turns-form"), data, ({ tracks }, { speed, elapsed }) => {
  tell("momentum", "In the adopted axes the Sun’s specific angular momentum about Z at the catalog epoch is " +
    angularMomentum(tracks).toFixed(1) + " kpc km/s. The disk rotates in the negative sense in this frame.");
  tableRows(byId("turn-rows"), rotationPeriods(speed, elapsed).map(r => [r.radius, r.period.toFixed(2), r.turns.toFixed(3)]));
});
