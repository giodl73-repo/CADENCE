import { bindComparison, bindData, loadData, loadModel, tableRows } from "./field-tools.js";
import { angles, axisError, basis, epochMap, galacticMotion, observerShift } from "./star-lab-model.js";

const get = id => document.getElementById(id);
const source = Promise.all([loadModel(), loadData("stellar-frames.json")]);
const format = point => point.ra.toFixed(5) + ", " + point.dec.toFixed(5);
const teal = "#93e4d2", gold = "#f5cc91", muted = "#9db9c9";
const dot = (v, w) => v.reduce((s, x, i) => s + x * w[i], 0);
const arcsec = 3600 * 180 / Math.PI;

function board(id) {
  const ctx = get(id).getContext("2d");
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.font = "18px system-ui";
  ctx.lineWidth = 1.5;
  ctx.textAlign = "left";
  return ctx;
}

function line(ctx, color, points) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

function point(ctx, x, y, color, radius = 4) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fill();
}

function drawStars(group) {
  const ctx = board("orion");
  const { east, north, n } = basis(84, -1);
  const coords = group.map(({ n: v }) => [
    275 - 1250 * dot(v, east) / dot(n, v), 250 - 1250 * dot(v, north) / dot(n, v),
  ]);
  for (const [i, j] of [[0, 1], [1, 2], [2, 5], [5, 6], [4, 6], [4, 0], [2, 3], [3, 4]]) {
    line(ctx, "#628298", [coords[i], coords[j]]);
  }
  const offsets = [[-97, -15], [10, -10], [16, -6], [38, 20], [-78, 20], [12, 8], [-62, 7]];
  coords.forEach(([x, y], i) => {
    const color = i >= 2 && i <= 4 ? gold : teal;
    point(ctx, x, y, color, 5);
    ctx.fillText(group[i].name, x + offsets[i][0], y + offsets[i][1]);
  });
  ctx.fillStyle = muted;
  ctx.fillText("← East", 15, 474);
  ctx.fillText("North ↑", 442, 40);
  line(ctx, muted, [[405, 470], [514, 470]]);
  ctx.fillText("5°", 446, 460);

  const arrows = board("arrows");
  const max = Math.max(...group.map(r => r.shift));
  const projected = group.map((r, i) => {
    const { ra, dec } = angles(r.ref);
    const frame = basis(ra, dec);
    return {
      x: 222 - 190 * dot(r.n, frame.east) * arcsec / max,
      y: 240 - 190 * dot(r.n, frame.north) * arcsec / max,
      color: i >= 2 && i <= 4 ? gold : teal, name: r.name, shift: r.shift,
    };
  }).sort((a, b) => a.y - b.y);
  line(arrows, "#628298", [[20, 240], [422, 240]]);
  line(arrows, "#628298", [[222, 38], [222, 442]]);
  projected.forEach((p, i) => {
    const y = 50 + i * 61;
    line(arrows, p.color, [[222, 240], [p.x, p.y]]);
    line(arrows, p.color + "55", [[p.x, p.y], [431, y]]);
    point(arrows, p.x, p.y, p.color);
    arrows.fillText(p.name, 441, y + 3);
    arrows.fillText(p.shift.toFixed(2) + "″", 441, y + 25);
  });
  arrows.fillStyle = muted;
  arrows.fillText("← East     North ↑     Longest shift " + max.toFixed(2) + "″", 18, 477);
}

bindData(get("epoch"), source, ([wasm, data], { epoch }) => {
  const map = epochMap(wasm, data, epoch);
  const ends = map.pairs[2];
  get("epoch-change").textContent = "At Julian epoch " + epoch + ", the angle from Mintaka to Alnitak changes by " +
    ends.delta.toFixed(2) + " arcseconds from J1991.25.";
  drawStars(map.group);
  tableRows(get("pair-rows"), map.pairs.map(r => [r.label, r.before.toFixed(6) + "°",
    r.after.toFixed(6) + "°", r.delta.toFixed(3)]));
  tableRows(get("sky-rows"), map.rows.map(r => [r.name + " · " + r.hip, format(r.icrs), format(r.dated),
    r.shift.toFixed(2), r.pmScale.toFixed(2)]));
});

function parallax(path) {
  const ctx = board("parallax-chart");
  const chosen = path[Number(get("sample").value)];
  const max = Math.max(...path.map(p => Math.hypot(p.east, p.north)));
  const scale = 192 / max;
  const xy = p => [270 - p.east * scale, 228 - p.north * scale];
  line(ctx, "#58778c", [[25, 228], [515, 228]]);
  line(ctx, "#58778c", [[270, 21], [270, 430]]);
  line(ctx, teal, path.map(xy));
  for (let i = 0; i < 360; i += 30) point(ctx, ...xy(path[i]), teal, 3);
  point(ctx, ...xy(path[0]), gold, 7);
  point(ctx, ...xy(chosen), "#fff", 4);
  ctx.fillStyle = muted;
  ctx.fillText("← East", 15, 217);
  ctx.fillText("North ↑", 284, 29);
  ctx.fillText("Largest offset " + max.toFixed(2) + " mas", 18, 446);
  get("sample-label").textContent = chosen.time.toISOString().slice(0, 10) + " · East " +
    chosen.east.toFixed(2) + " mas, north " + chosen.north.toFixed(2) + " mas.";
}

const viewSource = source.then(([wasm, data]) => {
  for (const name of Object.keys(data.stars)) if (name !== "Sirius") get("star").add(new Option(name, name));
  return [wasm, data];
});

bindData(get("view"), viewSource, ([wasm, data], values) => {
  const result = observerShift(wasm, Astronomy, data, values);
  get("star-gap").textContent = values.body + " is " + result.baseline.toFixed(3) + " AU from Earth. " +
    values.star + " shifts by " + result.chosen.mas.toFixed(2) + " mas. The angle between Mintaka and Alnitak changes by " +
    result.change.toFixed(3) + " mas.";
  tableRows(get("offset-rows"), result.rows.map(r => [r.name, r.mas.toFixed(3)]));
  get("sample").value = "0";
  get("sample").oninput = () => parallax(result.path);
  parallax(result.path);
});

bindComparison(get("rotate"), values => {
  const g = galacticMotion(values);
  get("rotated").textContent = "Longitude " + g.l.toFixed(5) + "°, latitude " + g.b.toFixed(5) +
    "°. Proper motion μℓ* " + g.pml.toFixed(3) + ", μb " + g.pmb.toFixed(3) +
    " mas/yr. Total " + Math.hypot(g.pml, g.pmb).toFixed(3) + " mas/yr in both frames.";
});

bindComparison(get("errors"), values => {
  get("sigma").textContent = "Propagated σ " + axisError(values).toFixed(4) +
    " mas. With zero correlation it would be " + axisError({ ...values, correlation: 0 }).toFixed(4) + " mas.";
});
