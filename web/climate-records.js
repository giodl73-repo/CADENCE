import { bindData, loadData, loadModel, plotFraction, saveCursor, tableRows } from "./field-tools.js";
import { byId, tell, lines, tint, csv } from "./observatory.js";
import { climateTimeline, nearestAge, orbitFields, temperatures, rateWindows, fluxCurve, transitions, carbon } from "./climate-records-model.js";

const records = loadData("climate-records.json"), wasm = loadModel();
const age = x => Number((-x).toPrecision(4));
const number = v => Number(v.toFixed(3));
const span = (a, b) => number(a) + " to " + number(b);
const cursor = byId("time-point");
let comparison;
function inspect(index, active = true) {
  const { rows, field } = comparison;
  const row = rows[index];
  cursor.value = rows.length - 1 - index;
  cursor.setAttribute("aria-valuetext", row.age + " ka BP");
  if (active || new URLSearchParams(location.search).has("age")) {
    saveCursor(active ? cursor : null, "age", row.age);
  }
  tell("inspection", row.age + " ka BP · LR04 " + row.isotope.toFixed(2) + " ± " + row.error.toFixed(2) +
    "‰ (stack standard error) · " + orbitFields[field] + " " + row[field].toFixed(4) + ".");
  const options = { formatX: age, marks: [{ at: -row.age, color: tint[2] }], xlabel: "Age (ka BP)" };
  lines("isotope", [{ points: rows.map(r => [-r.age, r.isotope]) }], options);
  lines("orbit", [{ points: rows.map(r => [-r.age, r[field]]), color: tint[1] }], options);
}
cursor.addEventListener("input", () => inspect(comparison.rows.length - 1 - cursor.valueAsNumber));
for (const id of ["isotope", "orbit"]) {
  const chart = byId(id);
  chart.addEventListener("click", event => {
    const { rows } = comparison;
    const fraction = plotFraction(chart, event.clientX);
    const age = rows.at(-1).age * (1 - fraction) + rows[0].age * fraction;
    inspect(nearestAge(rows, age));
  });
}
bindData(byId("timeline-form"), Promise.all([records, wasm]), ([data, model], values) => {
  const { rows, proxyBands, forcingBands } = climateTimeline(data, model, values);
  comparison = { rows, field: values.field };
  tell("timeline-summary", rows.length + " stack samples, " + rows.at(-1).age + " to " + rows[0].age +
    " ka BP. Higher δ¹⁸O can reflect more land ice, colder deep water or both.");
  tell("orbit-title", orbitFields[values.field]);
  cursor.max = rows.length - 1;
  const saved = new URLSearchParams(location.search).get("age");
  inspect(saved?.trim() && Number.isFinite(+saved) ? nearestAge(rows, +saved) : Math.round(+cursor.max / 5), false);
  const pct = v => v === null ? "—" : (v * 100).toFixed(2) + "%";
  tableRows(byId("fits"), [19, 23, 41, 100, 405].map((p, i) => [p + " kyr", pct(proxyBands[i]), pct(forcingBands[i])]));
  csv("climate-csv", "lr04-la2004", ["Age_ka_before_1950", "LR04_per_mil", "SE_per_mil", "Tilt_deg",
    "Eccentricity", "e_sin_varpi", "June_65N_W_m2"], rows.map(r => [r.age, r.isotope, r.error, r.tilt, r.e, r.precession, r.june]));
});

bindData(byId("temperature-form"), records, (data, values) => {
  const { rows, cold, warm, global } = temperatures(data, values);
  const at = r => r.central.toFixed(2) + " °C at " + r.age.toFixed(2) + " ka";
  tell("temperature-summary", rows.length + " bins. Lowest " + at(cold) + ", highest " + at(warm) +
    ". Difference between central estimates " + (warm.central - cold.central).toFixed(2) + " °C.");
  const central = { points: rows.map(r => [-r.age, r.central]) };
  const bound = key => ({ points: rows.map(r => [-r.age, r[key]]), color: "#c39862", dash: [4, 3] });
  lines("temperature-plot", global ? [bound("low"), bound("high"), central] : [central],
    { marks: [{ level: 0 }], formatX: age, xlabel: "ka before 2000 · change (°C)" });
  tell("temperature-rule", global ?
    "LGMR global surface temperature. Teal shows the median change from each member’s 1750–1950 reference bin. Gold gives the 2.5th–97.5th percentiles of 500 members. Each point averages 200 years." :
    "NGRIP Greenland ice-core reconstruction. Century means relative to the 10–11 ka mean of " +
    data.ngripReference.toFixed(2) + " °C. Published warming-step uncertainty is ±3 °C. It applies to event amplitudes, not individual bins.");
  csv("temperature-csv", global ? "lgmr" : "ngrip", global ?
    ["Age_b2k_ka", "Age_BP_year", "P025_C", "Median_C", "P975_C"] :
    ["Age_b2k_ka", "Mean_C", "Change_C", "Samples"], rows.map(r => global ?
      [r.age, r.date, r.low, r.central, r.high] : [r.age, r.absolute, r.central, r.samples]));
});

bindData(byId("rates-form"), records, (data, values) => {
  const { history, past, common, recent, slope, trend } = rateWindows(data, values);
  const w = Number(values.window), end = values.edge;
  tell("rate-rule", "Each change spans two " + w + "-year averages with centers " + w +
    " years apart. Values are °C per century. Ranges describe the ensembles.");
  const cells = (label, older, younger, r) => [label, older, younger, r[1].toFixed(3), span(r[0], r[2])];
  tableRows(byId("rate-rows"), [
    cells("LGMR · years BP", (end + 2 * w) + "–" + (end + w), (end + w) + "–" + end, past),
    cells("PAGES2k · CE", (2001 - 2 * w) + "–" + (2000 - w), (2001 - w) + "–2000", common),
  ]);
  lines("rate-plot", [{ points: history.map(r => [-r[0] / 1000, r[2]]) },
    { points: [[-end / 1000, past[1]]], color: tint[1], dots: true, size: 5 },
    { points: [[-20, common[1]], [-10, common[1]]], color: tint[1], dash: [4, 4] }],
    { formatX: age, marks: [{ level: 0 }], xlabel: "Younger edge (ka BP) · °C/century" });
  csv("rates-csv", "warming-" + w, ["Source", "Width_yr", "Younger_edge", "Clock", "P025_C_century",
    "Median_C_century", "P975_C_century"], [["PAGES2k", w, 2000, "CE inclusive", ...common],
      ...history.map(([edge, ...q]) => ["LGMR", w, edge, "Years BP", ...q])]);
  tell("recent-summary", "GISTEMP v4, " + recent[0][0] + "–2025. Fitted rate " +
    slope.toFixed(2) + " °C per century, expressed in the same units. Anomalies use the 1951–1980 mean.");
  lines("giss-plot", [{ points: recent }, { points: trend, color: tint[1] }], { xlabel: "Year CE · anomaly (°C)" });
});

bindData(byId("sunlight-form"), wasm, (model, { latitude, tilt, ecc, peri }) => {
  const curves = [], bands = [], results = [];
  for (const [e, label, color] of [[ecc, "Selected", tint[0]], [0, "Circular", tint[1]]]) {
    const curve = fluxCurve(model, latitude, tilt, e, peri);
    results.push(curve);
    curves.push({ points: curve.points, color, dash: label === "Circular" ? [5, 4] : [] },
      { points: curve.peaks, color, dots: true, size: 4 });
    for (const band of transitions(model, tilt, e, peri)) bands.push([label, band.from + " to " + band.to, band.count]);
  }
  const describe = r => r.peaks.map(([x]) => x + "°").join(" and ");
  tell("sun-summary", "At " + latitude + "° latitude, the selected orbit peaks at " + describe(results[0]) +
    " solar longitude. The circular orbit peaks at " + describe(results[1]) + ".");
  lines("annual-flux", curves, { xlabel: "Solar longitude (°) · W/m²" });
  tableRows(byId("latitude-bands"), bands);
  csv("sun-csv", "sunlight", ["Solar_longitude_deg", "Selected_W_m2", "Circular_W_m2"],
    results[0].points.map(([t, v], i) => [t, v, results[1].points[i][1]]));
});

bindData(byId("carbon-form"), records, (data, values) => {
  const rows = carbon(data, values.first, values.last);
  const points = key => rows.map(r => [r.time, r[key]]);
  const peak = rows.reduce((a, b) => a.value > b.value ? a : b);
  tell("carbon-summary", rows.length + " months. Highest monthly mean " + peak.value.toFixed(2) +
    " ppm in " + peak.year + "-" + String(peak.month).padStart(2, "0") + ".");
  const options = { xlabel: "Year CE · ppm", formatX: v => Number(v.toFixed(1)) };
  lines("co2", [{ points: points("value") }, { points: points("adjusted"), color: tint[1] }], options);
  lines("seasonal", [{ points: points("seasonal") }], { ...options, marks: [{ level: 0 }] });
  csv("co2-csv", "co2-monthly", ["Year", "Month", "Mean_ppm", "Adjusted_ppm", "Seasonal_ppm"],
    rows.map(r => [r.year, r.month, r.value, r.adjusted, r.seasonal.toFixed(2)]));
});
