const get = id => document.getElementById(id);
const modes = {
  seasonal: ["Perihelion relative to the seasons. The trace shows e × sin(phase).", "precession_index", 0.04],
  axial: ["The spin axis sweeps around the orbit normal.", "axial", Math.PI],
  apsidal: ["The long axis of the orbit rotates against the reference frame.", "apsidal", Math.PI],
  tilt: ["Obliquity is the angle between the spin axis and the orbit normal.", "tilt", 0.04],
  eccentricity: ["Eccentricity measures the departure from a circular orbit.", "eccentricity", 0.02],
};
const turn = 2 * Math.PI;
const age = get("age");
const play = get("play");
const mode = get("mode");
const markers = ["March equinox", "June solstice", "September equinox", "December solstice"];
let model;
let frame;
let previous;

function plot(canvas, draw) {
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineWidth = 2;
  context.font = "16px system-ui";
  draw(context);
}

function line(ctx, color, x1, y1, x2, y2) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function dot(ctx, color, x, y, radius) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, turn);
  ctx.fill();
}

function geometry(kind, t) {
  plot(get("orbit"), ctx => {
    const x = 220, y = 145;
    if (kind === "axial" || kind === "tilt") {
      const azimuth = kind === "axial" ? model.axial(t) : 0;
      const tilt = kind === "axial" ? model.tilt(0) : model.tilt(t);
      const radius = 92 * Math.tan(tilt);
      ctx.strokeStyle = "#506476";
      ctx.beginPath();
      ctx.ellipse(x, y - 86, radius, radius * .36, 0, 0, turn);
      ctx.stroke();
      line(ctx, "#a0aec0", x, y + 62, x, y - 116);
      const tipX = x + radius * Math.cos(azimuth);
      const tipY = y - 86 + radius * .36 * Math.sin(azimuth);
      dot(ctx, "#476f88", x, y, 34);
      line(ctx, "#f5cc91", x, y, tipX, tipY);
      dot(ctx, "#f5cc91", tipX, tipY, 6);
      ctx.fillStyle = "#e7edee";
      ctx.fillText(kind === "tilt" ? (tilt * 180 / Math.PI).toFixed(2) + "° tilt" : "Spin axis and orbit normal", 25, 255);
      return;
    }
    const theta = kind === "seasonal" ? model.seasonal(t) : kind === "apsidal" ? model.apsidal(t) : 0;
    const e = kind === "eccentricity" ? model.eccentricity(t) : model.eccentricity(0);
    const a = 93, exaggerated = e * 18;
    const b = a * Math.sqrt(1 - exaggerated ** 2);
    if (kind === "seasonal") {
      ctx.fillStyle = "#b8c7d5";
      ctx.fillText("March", 338, 150);
      ctx.fillText("June", 202, 26);
      ctx.fillText("September", 12, 150);
      ctx.fillText("December", 180, 273);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-theta);
    ctx.strokeStyle = "#a1ded7";
    ctx.beginPath();
    ctx.ellipse(-a * exaggerated, 0, a, b, 0, 0, turn);
    ctx.stroke();
    line(ctx, "#506476", -a * (1 + exaggerated), 0, a * (1 - exaggerated), 0);
    dot(ctx, "#f5cc91", 0, 0, 9);
    dot(ctx, "#a1ded7", a * (1 - exaggerated), 0, 6);
    ctx.restore();
    if (kind !== "seasonal") {
      ctx.fillStyle = "#e7edee";
      ctx.fillText("Sun and perihelion · eccentricity exaggerated", 25, 262);
    }
  });
}

function trace(kind, t) {
  plot(get("trace"), ctx => {
    const [, key, scale] = modes[kind];
    const x = value => 34 + 532 * value / 130;
    const y = value => 128 - 92 * value / scale;
    const value = a => {
      const raw = model[key](a);
      if (kind === "tilt") return raw - 23.3 * Math.PI / 180;
      if (kind === "eccentricity") return raw - 0.025;
      if (kind === "axial" || kind === "apsidal") return Math.atan2(Math.sin(raw), Math.cos(raw));
      return raw;
    };
    if (get("ice").checked) {
      ctx.fillStyle = "#82aaff44";
      ctx.fillRect(x(19), 24, x(26.5) - x(19), 211);
    }
    line(ctx, "#506476", x(0), y(0), x(130), y(0));
    for (let i = 1; i <= 520; i++) {
      const before = (i - 1) / 4, after = i / 4;
      const v1 = value(before), v2 = value(after);
      if (Math.abs(v1 - v2) < scale) line(ctx, "#a1ded7", x(before), y(v1), x(after), y(v2));
    }
    line(ctx, "#f5cc91", x(t), 24, x(t), 235);
    dot(ctx, "#f5cc91", x(t), y(value(t)), 5);
    ctx.fillStyle = "#e7edee";
    ctx.fillText("0", 32, 263);
    ctx.fillText("65", x(65) - 8, 263);
    ctx.fillText("130 ka", 525, 263);
    const labels = { seasonal: "Precession index", axial: "Wrapped angle", apsidal: "Wrapped angle", tilt: "Tilt relative to 23.3°", eccentricity: "Eccentricity relative to 0.025" };
    ctx.fillText(labels[kind], 34, 21);
  });
}

function renderAlignments(t) {
  const panel = get("alignments");
  panel.hidden = mode.value !== "seasonal";
  if (panel.hidden) return;

  const offsets = markers.map((_, quarter) => model.marker_offset_degrees(t, quarter));
  const nearest = offsets.reduce((best, offset, index) =>
    Math.abs(offset) < Math.abs(offsets[best]) ? index : best, 0);
  const describe = offset => Math.abs(offset) < 0.05
    ? "Aligned to 0.1°" : Math.abs(offset).toFixed(1) + "° " + (offset < 0 ? "before" : "after");
  get("nearest").textContent = "Nearest marker at this age: " + markers[nearest] + " · " + describe(offsets[nearest]);
  const rows = markers.map((marker, quarter) => {
    const row = document.createElement("tr");
    const alignment = model.alignment_age_kyr(quarter, 0);
    for (const value of [marker, describe(offsets[quarter]), alignment.toFixed(2) + " ka"]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  get("marker-rows").replaceChildren(...rows);
}

function render() {
  const t = Number(age.value);
  const kind = mode.value;
  get("date").textContent = t.toFixed(1) + " ka";
  get("geometry").textContent = modes[kind][0];
  geometry(kind, t);
  trace(kind, t);
  renderAlignments(t);
}

function stop() {
  cancelAnimationFrame(frame);
  frame = undefined;
  previous = undefined;
  play.textContent = "Play backward";
}

function animate(now) {
  const elapsed = previous === undefined ? 0 : Math.min(now - previous, 100);
  previous = now;
  // Keep the fractional animation position independently of the range step.
  position += elapsed * 0.008;
  age.value = Math.min(130, position);
  render();
  if (position >= 130) stop();
  else frame = requestAnimationFrame(animate);
}

let position = 0;
try {
  const response = await fetch(new URL("cadence.wasm", import.meta.url));
  if (!response.ok) throw new Error("WASM download failed");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  age.disabled = play.disabled = false;
  get("status").textContent = "Rust model loaded. Drag the age slider to explore.";
  age.addEventListener("input", () => { stop(); render(); });
  mode.addEventListener("change", render);
  get("ice").addEventListener("change", render);
  play.addEventListener("click", () => {
    if (frame !== undefined) { stop(); return; }
    position = Number(age.value) >= 130 ? 0 : Number(age.value);
    play.textContent = "Pause";
    frame = requestAnimationFrame(animate);
  });
  render();
} catch (error) {
  get("status").textContent = "The Rust model could not load. The field guides are available above.";
  console.error(error);
}
