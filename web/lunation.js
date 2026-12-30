import { monthGrid, gridCsv } from "./lunation-model.js";

const el = id => document.getElementById("pair-" + id);
const minutes = v => Math.abs(v).toFixed(1) + " min";
const label = v => Math.abs(v) < .05 ? "No change at this precision" :
  minutes(v) + (v > 0 ? " longer" : " shorter");
const integer = n => n.toLocaleString("en-US");

// Keep zero the same color and negative/positive magnitudes on one scale.
// When the Moon starts on a circle the initial perigee angle is redundant.
function paint(grid, selected, pick) {
  const canvas = el("chart"), ctx = canvas.getContext("2d");
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const pixel = devicePixelRatio || 1;
  canvas.width = w * pixel;
  canvas.height = h * pixel;
  ctx.scale(pixel, pixel);
  const { rows, highest, lowest } = grid;
  const n = rows.length;
  const bound = Math.ceil(Math.max(1, highest.minutes, -lowest.minutes));
  const x = n === 1 ? 12 : 43, y = n === 1 ? 10 : 30;
  const dx = (w - x - 12) / 72, dy = (h - y - 48) / n;
  for (const [j, row] of rows.entries()) {
    for (const [i, { minutes }] of row.entries()) {
      const weight = Math.abs(minutes) / bound;
      const color = minutes < 0 ? [106, 175, 255] : [255, 193, 103];
      const rgb = color.map((v, k) => Math.round([22, 39, 54][k] * (1 - weight) + v * weight));
      ctx.fillStyle = "rgb(" + rgb.join(",") + ")";
      ctx.fillRect(x + i * dx, y + j * dy, dx + .5, dy + .5);
    }
  }
  ctx.fillStyle = "#d6e4e6";
  ctx.font = "12px system-ui";
  if (n > 1) {
    ctx.fillText("Moon from perigee (°)", 8, 17);
    ctx.textAlign = "right";
    for (let i = 0; i < 24; i += 6) ctx.fillText(i * 15, x - 7, y + (i + .5) * dy + 4);
  }
  ctx.textAlign = "center";
  for (let i = 0; i < 72; i += w < 470 ? 18 : 9) ctx.fillText(i * 5, x + (i + .5) * dx, h - 29);
  ctx.fillText("Earth from perihelion (°)", w / 2, h - 9);
  const cx = x + (selected.f / 5 + .5) * dx, cy = y + (selected.g / 15 + .5) * dy;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
  ctx.strokeStyle = "#071522";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;
  ctx.stroke();
  canvas.onclick = event => {
    const i = Math.floor((event.offsetX - x) / dx), j = Math.floor((event.offsetY - y) / dy);
    if (rows[j]?.[i]) pick(rows[j][i]);
  };
}

export function showPairs(wasm) {
  const params = new URLSearchParams(location.search);
  const earth = el("earth"), moon = el("moon"), mode = el("mode"), f = el("f"), g = el("g");
  for (const field of [earth, moon, mode]) {
    const choice = params.get(field.id);
    if (Array.from(field.options).some(o => o.value === choice)) field.value = choice;
  }
  for (const slider of [f, g]) {
    const value = Number(params.get(slider.id));
    if (value >= 0 && value <= Number(slider.max) && value % slider.step === 0) slider.value = value;
  }
  const cache = new Map();
  let grid;
  function pick(row) {
    f.value = row.f;
    g.value = row.g;
    show();
  }
  function show() {
    const current = grid.rows[g.valueAsNumber / 15][f.valueAsNumber / 5];
    el("f-out").textContent = current.f + "°";
    el("g-out").textContent = grid.lunar ? current.g + "°" : "circular";
    el("result").textContent = label(current.minutes) + (Math.abs(current.minutes) < .05 ? "" : " than the circular Earth reference");
    el("times").textContent = "Selected orbit " + current.trial.toFixed(5) + " days · circular reference " +
      current.base.toFixed(5) + " days. These values measure elapsed time between alignments.";
    const link = new URLSearchParams();
    for (const field of [earth, moon, mode, f, g]) link.set(field.id, field.value);
    el("share").href = "lunar.html?" + link + "#month-orbit";
    paint(grid, current, pick);
  }

  function calculate() {
    const key = [earth.value, moon.value, mode.value].join("/");
    if (!cache.has(key)) {
      cache.set(key, monthGrid(wasm, Number(earth.value), Number(moon.value), mode.value === "coupled"));
    }
    grid = cache.get(key);
    const { rows, e, lowest, highest, coupled } = grid;
    g.disabled = grid.lunar === 0;
    if (g.disabled) g.value = "0";
    const limit = Math.ceil(Math.max(highest.minutes, -lowest.minutes));
    el("chart").classList.toggle("single-row", g.disabled);
    el("early").textContent = "−" + limit + " min";
    el("late").textContent = "+" + limit + " min";
    el("key").hidden = !limit;
    el("size").textContent = "Across " + integer(rows.length * 72) + " paired starts, " + (e === 0 ?
      "both runs use the same orbit and give the same length." :
      "the largest decrease is " + minutes(lowest.minutes) + " and the largest increase is " + minutes(highest.minutes) + ".");
    el("model").textContent = coupled ?
      "All three bodies attract one another. Changing Earth’s orbit changes both the Sun’s angular motion and its pull on the Moon relative to Earth." :
      "The Earth–Moon center orbits the Sun and the Moon orbits Earth on separate ellipses. This isolates the effect of the changing solar direction.";
    for (const key of ["peri", "aphe", "low", "high"]) el(key).disabled = e === 0;
    show();
  }

  for (const field of [earth, moon, mode]) field.addEventListener("change", calculate);
  f.addEventListener("input", show);
  g.addEventListener("input", show);
  el("low").addEventListener("click", () => pick(grid.lowest));
  el("high").addEventListener("click", () => pick(grid.highest));
  el("peri").addEventListener("click", () => { f.value = 0; show(); });
  el("aphe").addEventListener("click", () => { f.value = 180; show(); });
  el("download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([gridCsv(grid)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cadence-lunations.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  window.addEventListener("resize", show);
  el("demo").hidden = false;
  calculate();
  el("error").hidden = true;
  // This panel sits above the two ancient-month sections. Keep links to
  // those sections positioned after the table has acquired its height.
  if (["#month-orbit", "#ancient-month", "#lunar-history"].includes(location.hash)) {
    document.querySelector(location.hash).scrollIntoView();
  }
}
