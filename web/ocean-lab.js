import { bindData, loadData, plot, tableRows } from "./field-tools.js";
import { currentSpectrum, spectralBand } from "./current-spectrum.js";
import { phaseName, persistence, pressureFit, seasonAt } from "./enso-model.js";

const get = id => document.getElementById(id);
const indices = loadData("enso-seasons.json");

bindData(get("enso"), indices, (data, { year, season, index }) => {
  const other = index === "ONI" ? "RONI" : "ONI";
  const chosen = seasonAt(data, index, year, season);
  const describe = (key, s) => key + " " + s.value.toFixed(1) + " °C · " + phaseName(s.phase) +
    " · " + s.episode + ".";
  get("season-title").textContent = chosen.start + " through " + chosen.end + " · " + describe(index, chosen);
  get("season-alternative").textContent = describe(other, seasonAt(data, other, year, season));
  tableRows(get("season-rows"), [index, other].map(key => [key, ...data.seasons.map(tag => {
    const s = seasonAt(data, key, year, tag);
    return s.value.toFixed(1) + (s.phase === 0 ? "" : " " + phaseName(s.phase)[0]);
  })]));
  for (const row of get("season-rows").rows) row.cells[1 + data.seasons.indexOf(season)].classList.add("lunar-gold");
  get("persistence-caption").textContent = "Carry the earlier " + index + " anomaly forward unchanged and compare it with " +
    season + " in each of the 45 years from 1981 through 2025. The two three-month windows never overlap.";
  tableRows(get("skill-rows"), [0, 3, 6, 9, 12].map(gap => {
    const p = persistence(data, index, season, gap);
    return [gap, p.source, p.r.toFixed(2), p.error.toFixed(2), p.zero.toFixed(2)];
  }));
});

function chart(spectrum, low, high) {
  const log = spectrum.bins.map(b => Math.log10(b.ke));
  const lo = Math.floor(Math.min(...log)), hi = Math.ceil(Math.max(...log));
  plot(get("power-chart"), (ctx, { width, left, right, top, bottom, x, y }) => {
    const frequency = f => x(f / spectrum.nyquist);
    const height = n => y((n - lo) / (hi - lo));
    ctx.textAlign = "right";
    for (let n = lo; n <= hi; n++) {
      ctx.fillStyle = "#c2d5dd";
      ctx.fillText("1e" + n, left - 8, height(n) + 5);
      ctx.fillStyle = "#385161";
      ctx.fillRect(left, height(n), right - left, 1);
    }
    ctx.fillStyle = "#f5cc9138";
    ctx.fillRect(frequency(low), top, Math.max(frequency(high) - frequency(low), 2), bottom - top);
    ctx.textAlign = "center";
    ctx.fillStyle = "#c2d5dd";
    for (let f = 0; f <= spectrum.nyquist; f++) ctx.fillText(f, frequency(f), bottom + 20);
    ctx.fillText("Cycles per day", x(0.5), bottom + 41);
    ctx.beginPath();
    ctx.lineWidth = width < 500 ? 1.3 : 2;
    spectrum.bins.forEach((b, i) => ctx.lineTo(frequency(b.f), height(log[i])));
    ctx.strokeStyle = "#93e4d2";
    ctx.stroke();
  });
}

bindData(get("spectral"), loadData("m6-velocity.json"), (data, { size, low, high }) => {
  const spectrum = currentSpectrum(data, Number(size));
  const b = spectralBand(spectrum, low, high);
  get("band-result").textContent = b.bins.length + " bins · " + b.energy.toPrecision(4) + " m²/s² · " +
    (100 * b.energy / b.total).toFixed(2) + "% of the total mean-removed estimate. Strongest bin at " +
    b.peak.f.toFixed(5) + " cycles/day" + (b.peak.f ? " (" + (24 / b.peak.f).toFixed(2) + " hours)." : " (zero frequency).");
  get("band-detail").textContent = spectrum.count + " overlapping segments · " +
    spectrum.df.toFixed(6) + " cycles/day per bin · Nyquist frequency " + spectrum.nyquist + " cycles/day.";
  chart(spectrum, low, high);
  tableRows(get("band-rows"), b.bins.map(row => [
    row.f.toFixed(6), row.f ? (24 / row.f).toFixed(2) : "—",
    ...[row.u, row.v, row.ke].map(x => x.toPrecision(5)),
  ]));
});

let download;
bindData(get("adjust"), indices, (data, { predictor, lag }) => {
  const input = get("record").value.trim();
  const fit = pressureFit(data, input, predictor, lag);
  get("fit-result").textContent = (input ? "Your pressure series" : "Synthetic pressure") + " · " +
    fit.n + " fit months · " + predictor + " coefficient " + fit.coefficient.toFixed(3) + " hPa/°C.";
  get("fit-check").textContent = (fit.rows.length - fit.n - 2) +
    " check months. Baseline RMSE " + fit.baseline.toFixed(3) + " hPa. With " + predictor +
    " at lag " + lag + " · " + fit.error.toFixed(3) + " hPa. " +
    (fit.error < fit.baseline ? "The error fell on these months." : "No improvement on these months.");
  const values = fit.rows.map(r => [r.month, r.part, r.hPa, r.x, r.correction, r.adjusted]);
  tableRows(get("fit-rows"), values.map(r => r.map(v => typeof v === "number" ? v.toFixed(3) : v)));
  const header = "month,subset," + (input ? "input" : "synthetic") + "_hPa," + predictor + "_lag" + lag +
    "_degC,subtract_hPa,adjusted_hPa";
  if (download) URL.revokeObjectURL(download);
  download = URL.createObjectURL(new Blob([[header, ...values.map(row => row.join(","))].join("\n") + "\n"],
    { type: "text/csv" }));
  get("fit-download").href = download;
});
