import { historyFields, readHistory } from "./lunar-history-model.js";

const node = id => document.getElementById("history-" + id);
const count = x => x.toLocaleString("en-US");
const left = 66, right = 16;

function plot(canvas, rows, key, index, log) {
  const scale = devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w <= left + right || !h) return;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const max = Math.max(...rows.map(r => r[key][2]));
  const x = i => left + i / (rows.length - 1) * (w - left - right);
  // The rate rises by more than three orders of magnitude. Give it a
  // logarithmic option so the last few rows don't hide the early changes.
  const start = log ? Math.floor(Math.log10(Math.min(...rows.map(r => r[key][1])))) : 0;
  const end = log ? Math.ceil(Math.log10(max)) : max;
  const y = v => h - 44 - ((log ? Math.log10(v) : v) - start) / (end - start) * (h - 64);
  ctx.font = "12px system-ui";
  ctx.fillStyle = "#c4d1dc";
  ctx.strokeStyle = "#344857";
  ctx.textAlign = "right";
  for (let j = 0; j <= (log ? end - start : 4); j++) {
    const v = log ? 10 ** (start + j) : max * j / 4;
    ctx.beginPath();
    ctx.moveTo(left, y(v));
    ctx.lineTo(w - right, y(v));
    ctx.stroke();
    ctx.fillText(count(Number(v.toFixed(max < 100 ? 1 : 0))), left - 8, y(v) + 4);
  }
  ctx.textAlign = "center";
  for (let i = 0; i <= 4000; i += w < 490 ? 2000 : 1000) ctx.fillText(count(i), x(i), h - 24);
  ctx.fillText("Million years before J2000", w / 2, h - 5);
  ctx.beginPath();
  for (let i = 0; i < rows.length; i++) ctx.lineTo(x(i), y(rows[i][key][1]));
  for (let i = rows.length - 1; i >= 0; i--) ctx.lineTo(x(i), y(rows[i][key][2]));
  ctx.closePath();
  ctx.fillStyle = "rgba(130,170,255,.36)";
  ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < rows.length; i++) ctx.lineTo(x(i), y(rows[i][key][0]));
  ctx.strokeStyle = "#a1ded7";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(index), 10);
  ctx.lineTo(x(index), h - 44);
  ctx.strokeStyle = "#f5cc91";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x(index), y(rows[index][key][0]), 5, 0, 2 * Math.PI);
  ctx.fillStyle = "#f5cc91";
  ctx.fill();
}

export function installLunarHistory(wasm) {
  const file = node("file"), field = node("field"), age = node("age"), chart = node("chart");
  let loaded, request = 0;
  file.disabled = false;
  for (const [id, [name]] of Object.entries(historyFields)) {
    field.add(new Option(name, id));
  }
  field.value = "period";
  function render() {
    if (!loaded) return;
    const i = age.valueAsNumber;
    const r = loaded[i];
    const key = field.value;
    const [label, unit, digits] = historyFields[key];
    node("unit").textContent = unit;
    const [center, low, high] = r[key].map(v => v.toLocaleString("en-US", { maximumFractionDigits: digits }));
    node("date").textContent = count(i) + " Ma";
    node("point").textContent = label + " · " + center + " " + unit + " at " + count(i) +
      " Ma. Model limits " + low + "–" + high + " " + unit + ".";
    node("months").textContent = "Day length " + r.spin[0].toFixed(2) + " h. Phase cycle " + r.phase[0].toFixed(2) +
      " modern days or " + r.localPhase.toFixed(2) + " local days. Sidereal orbit " +
      r.sidereal[0].toFixed(2) + " modern days or " + r.localOrbit.toFixed(2) + " local days.";
    node("scale").hidden = key !== "rate";
    const log = key === "rate" && node("log").checked;
    chart.setAttribute("aria-label", label + " in " + unit + " with model limits by age, " +
      (log ? "logarithmic" : "linear") + " vertical scale");
    plot(chart, loaded, key, i, log);
  }
  file.addEventListener("change", async () => {
    if (!file.files.length) return;
    const version = ++request;
    const selected = file.files[0];
    node("status").textContent = "Verifying the AstroGeo22 file…";
    try {
      if (selected.size > 1024 * 1024) throw Error("Expected the original text file under 1 MB.");
      const samples = await readHistory(await selected.text(), wasm);
      if (version !== request) return;
      loaded = samples;
      node("view").hidden = false;
      node("status").textContent = "Verified 4,430 AstroGeo22 samples from J2000 to 4,429 Ma.";
      render();
    } catch (error) {
      if (version !== request) return;
      node("status").textContent = error.message + (loaded ? " The last verified file remains active." : "");
    }
  });
  for (const button of document.querySelectorAll("#lunar-history [data-ma]")) {
    button.addEventListener("click", () => { age.value = button.dataset.ma; render(); });
  }
  chart.addEventListener("click", e => {
    age.value = Math.round((loaded.length - 1) * (e.offsetX - left) / (chart.clientWidth - left - right));
    render();
  });
  age.addEventListener("input", render);
  field.addEventListener("change", render);
  node("log").addEventListener("change", render);
  window.addEventListener("resize", render);
}
