import { bindCursor, bindData, loadModel, plot, tableRows } from "./field-tools.js";
import { byId, tell, csv, lines, playback, tint } from "./observatory.js";
import { armHistory, nearestArm, nodeHistory } from "./spiral-patterns-model.js";

const model = loadModel();
const rad = Math.PI / 180;
const fmt = n => Number(n.toPrecision(5)).toString();
const signed = n => (n > 0 ? "+" : "") + n.toFixed(2);
const orbitTime = byId("disk-time"), nodeTime = byId("node-time");
let spiral, node;

function dot(ctx, [x, y], r, color) {
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}
function ring(ctx, x, y, r, color, dash = []) {
  ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);
}
function trace(ctx, points, color, weight) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  for (let i = 0; i < points.length; i++) {
    if (!i) ctx.moveTo(...points[i]);
    else ctx.lineTo(...points[i]);
  }
  ctx.stroke();
}
function center(ctx, x, y, r) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, "#ffe4ac");
  halo.addColorStop(.12, "#ffc27d83");
  halo.addColorStop(.5, "#f5a96012");
  halo.addColorStop(1, "#f4b17300");
  dot(ctx, [x, y], r, halo);
}

function disk(id, t, material) {
  const { v, wasm, m } = spiral;
  plot(byId(id), (ctx, { width, height }) => {
    const cx = width / 2, cy = height / 2, scale = Math.min(width, height) / 30;
    const project = (r, a) => [cx + scale * r * Math.cos(a), cy - scale * r * Math.sin(a)];
    const color = material ? tint[0] : tint[3];
    for (const r of [4, 8, 12]) ring(ctx, cx, cy, r * scale, "#243846", [1, 4]);
    // Every arm is a rotation of the same logarithmic locus.
    const arm = Array.from({ length: 550 }, (_, j) => {
      const r = 2.5 * Math.pow(14 / 2.5, j / 549);
      const angle = wasm.spiral_angle(r, v.radius, v.speed, v.pattern, v.pitch, t, material);
      return [r, angle + v.phase * rad];
    });
    for (let i = 0; i < v.arms; i++) {
      const points = arm.map(([r, a]) => project(r, a + i * m.width * rad));
      trace(ctx, points, color + "16", 8);
      trace(ctx, points, color + "50", 3.6);
      trace(ctx, points, color, 1.3);
    }
    if (!material && m.corotation && m.corotation <= 14)
      ring(ctx, cx, cy, m.corotation * scale, tint[2], [4, 4]);
    ring(ctx, cx, cy, v.radius * scale, "#eed6a780");
    center(ctx, cx, cy, 4 * scale);
    const p = project(v.radius, 2 * Math.PI * t / m.year);
    dot(ctx, p, 7, "#111d28");
    dot(ctx, p, 5.3, tint[1]);
    dot(ctx, p, 2.5, "#fff7d8");
    ctx.fillStyle = "#d1e5ef";
    ctx.fillText("14 kpc", 8, height - 10);
  });
}

function drawDisks() {
  if (!spiral) return;
  const { v, m } = spiral;
  const t = orbitTime.valueAsNumber;
  tell("disk-state", signed(t) + " Myr · angular distance to nearest arm center at the star’s radius · " +
    "material " + nearestArm(m, v.phase, 0).toFixed(2) + "° · rigid " + nearestArm(m, v.phase, t).toFixed(2) + "°.");
  disk("material", t, true);
  disk("rigid", t, false);
  const rows = m.crossings.map(c => [Math.abs(c.time - t) < 1e-9 ? "Here" : c.time < t ? "Earlier" : "Later",
    signed(c.time), c.angle.toFixed(2), c.arm]);
  tableRows(byId("crossings"), rows.length ? rows : [[m.stationary ?
    "No separate crossings at corotation." : "No center crossing within ±500 Myr."]]);
}

const stopDisk = playback(byId("disk-time-play"), orbitTime, drawDisks, 70, 2);
bindCursor(orbitTime, "diskMyr", drawDisks);
byId("arms-form").addEventListener("input", stopDisk);
bindData(byId("arms-form"), model, (wasm, v) => {
  stopDisk();
  const m = armHistory(wasm, v);
  spiral = { wasm, v, m };
  const clock = m.stationary ? "At corotation the separation stays fixed." :
    (m.relative > 0 ? "The star overtakes the pattern" : "The pattern overtakes the star") +
      " · one arm center every " + fmt(m.period) + " Myr.";
  tell("arms-summary", "Star rate " + fmt(m.omega) + " km/s/kpc · one orbit in " + fmt(m.year) +
    " Myr. " + clock);
  tell("arm-state", (m.corotation ? "Rigid corotation radius " + fmt(m.corotation) + " kpc." :
    "The pattern is fixed. No finite corotation radius.") +
    " The table uses the start as time zero. Earlier and later refer to the slider.");
  csv("arms-csv", "illustrative-arm-crossings",
    ["scenario", "relative_myr", "arm", "angle_deg", "radius_kpc", "speed_km_s", "pattern_km_s_kpc",
      "arm_count", "initial_pitch_deg", "initial_offset_deg"],
    m.crossings.map(e => ["rigid", e.time, e.arm, e.angle, v.radius, v.speed, v.pattern, v.arms, v.pitch, v.phase]));
  csv("shear-csv", "spiral-rates", ["radius_kpc", "local_km_s_kpc", "pattern_km_s_kpc", "encounters_per_myr"],
    Array.from({ length: 116 }, (_, i) => {
      const r = 2.5 + .1 * i;
      return [r, v.speed / r, v.pattern, v.arms * Math.abs(v.speed / r - v.pattern) / m.unit];
    }));
  drawDisks();
});

function drawNode() {
  if (!node) return;
  const { h } = node;
  const p = h.at(nodeTime.valueAsNumber / 100);
  nodeTime.setAttribute("aria-valuetext", p.n.toFixed(2) + " vertical cycles");
  tell("node-state", p.n.toFixed(2) + " vertical cycles · " + p.time.toFixed(2) + " Myr · star " +
    p.orbit.toFixed(1) + "° · unwrapped node phase " + signed(p.diff) + "°.");
  plot(byId("plan"), (ctx, { width, height }) => {
    const cx = width / 2, cy = height / 2, r = Math.min(width, height) * .38;
    const xy = (deg, scale = 1) => [cx + scale * r * Math.cos(deg * rad), cy - scale * r * Math.sin(deg * rad)];
    ring(ctx, cx, cy, r, "#7194aa");
    ctx.fillStyle = "#dae7f1";
    ctx.textAlign = "center";
    for (let a = 0; a < 360; a += 90) {
      const [x, y] = xy(a, 1.16);
      ctx.fillText(a + "°", x, y + 4);
    }
    trace(ctx, [[cx, cy], xy(p.orbit)], "#e9c78288", 1);
    trace(ctx, [[cx, cy], xy(p.diff)], tint[0], 2.5);
    for (const n of h.rising.filter(r => r.n <= p.n)) dot(ctx, xy(n.azimuth), 3.8, "#edf6fb");
    dot(ctx, xy(p.orbit), 7, tint[1]);
    dot(ctx, xy(p.diff), 4, tint[0]);
  });
  const points = Array.from({ length: 401 }, (_, i) => [i / 100, h.at(i / 100).height]);
  lines("height", [{ points, color: tint[3] }, { points: h.rising.map(n => [n.n, 0]), dots: true, color: tint[0], size: 4 },
    { points: [[p.n, p.height]], dots: true, color: tint[1], size: 6 }], {
    range: [0, 4], marks: [{ level: 0 }, { at: p.n }], xlabel: "Vertical cycles · height / amplitude",
  });
}
const stopNode = playback(byId("node-time-play"), nodeTime, drawNode, 56);
bindCursor(nodeTime, "nodePct", drawNode);
byId("nodes-form").addEventListener("input", stopNode);
bindData(byId("nodes-form"), model, (wasm, v) => {
  stopNode();
  const h = nodeHistory(wasm, v);
  node = { h };
  const sense = h.signedRate === 0 ? "stationary" : h.signedRate > 0 ? "prograde" : "retrograde";
  tell("nodes-summary", "Ω − ν = " + fmt(h.signedRate) + " km/s/kpc · " + sense + " · " +
    signed(h.rising[1].diff) + "° per vertical cycle. Each row marks a crossing from below.");
  tableRows(byId("node-list"), h.rising.map(n => [n.n, n.time.toFixed(3), signed(n.diff), n.azimuth.toFixed(2)]));
  csv("nodes-csv", "ascending-nodes", ["crossing", "time_myr", "unwrapped_deg", "azimuth_deg", "omega", "nu"],
    h.rising.map(n => [n.n, n.time, n.diff, n.azimuth, v.omega, v.nu]));
  drawNode();
});
