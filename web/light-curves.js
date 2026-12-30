import { bindComparison, bindData, bindCursor, loadData, tableRows } from "./field-tools.js";
import { byId, tell, lines, day, tint, csv } from "./observatory.js";
import { localStamp } from "./site-time.js";
import { binary, aliasStudy, twice, phase, blockDelays, transitStudy } from "./light-curves-model.js";
import { findMinima, predictedExtrema, pulsar, transitChance } from "./variable-observing.js";

const measured = loadData("photometry.json");
const pct = v => (100 * v).toFixed(2) + "%";
bindData(byId("minima-form"), loadData("binary-minima.json"), (data, values) => {
  const rows = findMinima(Astronomy, data, values);
  const local = ms => localStamp(ms, values.zone).slice(0, 16);
  tell("minimum-result", rows.length + " predicted primary minima at UTC" + (values.zone >= 0 ? "+" : "") +
    values.zone + " across " + values.nights + " windows." +
    (rows.length > 60 ? " Showing the first 60." : "") +
    (!rows.length ? " Try a lower depth cutoff or a longer observing window." : ""));
  tableRows(byId("minimum-rows"), rows.slice(0, 60).map(r =>
    [local(r.ms), r.star, r.period, r.depth.toFixed(2), r.height.toFixed(1), r.sun.toFixed(1), r.fit]));
  csv("minima-csv", "binary-minima", ["Local", "UTC_offset_h", "UT", "Star", "Period_d", "Range_mag", "Altitude_deg",
    "Sun_deg", "Fit_years", "HJD", "Cycle"], rows.map(r => [local(r.ms), values.zone, localStamp(r.ms, 0), r.star,
    r.period, r.depth, r.height, r.sun, r.fit, r.hjd, r.k]));
});
bindComparison(byId("variables-form"), values => {
  const r = predictedExtrema(values);
  tell("lpv-result", values.variable + " · almanac maximum " + r.published + " · mean period " + r.period +
    " days. Minimum to maximum takes about " + Math.round(r.rise * 100) + "% of the cycle in this example.");
  tableRows(byId("lpv-rows"), r.rows.map(q => [q.type, q.source, day(q.ms), day(q.early), day(q.late)]));
});

bindData(byId("fold-form"), measured, (data, values) => {
  const { scores, observed, window } = aliasStudy(data.binary.samples, values);
  const best = key => scores.reduce((a, b) => a[key] > b[key] ? a : b).period.toFixed(8);
  tell("alias-result", observed.length.toLocaleString("en-US") + " measurements. Of these three periods the strongest " +
    "sine fit is at " + best("sinusoid") + " days. The best 60-bin fit is at " + best("shape") + " days.");
  const curves = scores.map((s, i) => ({ points: twice(s.means), color: tint[i] }));
  lines("folds", [...curves, ...curves.map(c => ({ ...c, dots: true, size: 1.6 }))],
    { marks: [{ at: 1 }], xlabel: "Phase · flux (ppm)", range: [0, 2] });
  tableRows(byId("score-rows"), scores.map(s => [s.period.toFixed(8), pct(s.sinusoid), pct(s.shape), s.window.toFixed(7)]));
  tell("window-result", "Sampling window at whole cycles per day · " + window.map(([f, v]) =>
    f + "/d = " + v.toFixed(6)).join(", ") + ". The daily cut can create aliases separated by one cycle per day.");
  const rows = observed.map(([t, f, q]) => [t, f, phase(t, binary.epoch, values.trial), q]);
  tableRows(byId("sample-rows"), rows.slice(0, 6).map(([t, f, p]) => [t, f, p.toFixed(5)]));
  csv("fold-csv", "KIC9832227", ["BKJD", "Flux_ppm", "Trial_phase", "Quarter", "Period_d", "Epoch_BKJD"],
    rows.map(r => [...r, values.trial, binary.epoch]));
});

bindData(byId("timing-form"), measured, (data, values) => {
  const { rows, correction, apparentChange } = blockDelays(data.binary.samples, values);
  tell("delay-result", (values.change ? "Modified timestamps. " : "Observed timestamps. ") +
    "Linear fit suggests adding " + correction.toFixed(3) + " seconds per orbit to the trial clock. " +
    "Quadratic fit gives an apparent period change of " + apparentChange.toFixed(3) + " s/year.");
  const curve = (key, color) => ({ points: rows.map(s => [s.t, s[key]]), color });
  lines("residuals", [curve("line", tint[1]), curve("curve", tint[2]), { ...curve("seconds", tint[0]), dots: true, size: 4 }],
    { marks: [{ level: 0 }], xlabel: "BKJD · delay (s)" });
  tableRows(byId("delay-rows"), rows.map(s => [s.t.toFixed(2), s.count, s.seconds.toFixed(1), s.correlation.toFixed(4),
    (s.seconds - s.line).toFixed(1)]));
  csv("delays-csv", "template-delays", ["BKJD", "N", "Delay_s", "Correlation", "Linear_s", "Quadratic_s",
    "Period_offset_s", "Injection_s_per_year"], rows.map(s => [s.t, s.count, s.seconds, s.correlation,
    s.line, s.curve, values.offset, values.change]));
});

bindData(byId("transits-form"), measured, (data, values) => {
  const { ref, rows, profiles, full, events, counts, depth } = transitStudy(data.planet.samples, values);
  tell("transit-result", "Kepler-18 " + values.planet + " · test period " + ref.period + " days, epoch " +
    ref.epoch + " BKJD and reference duration " + ref.hours + " hours. " + rows.length +
    " samples retained after the selected cuts.");
  lines("full-transit", [{ points: full }, { points: full, dots: true, size: 1.5 }],
    { range: [0, 1], marks: [{ at: 0.5 }], xlabel: "Phase · flux (ppm)" });
  const curves = profiles.map((points, i) => ({ points, color: tint[i] }));
  lines("transit-profiles", [...curves, ...curves.map(c => ({ ...c, dots: true }))],
    { range: [-12, 12], marks: [{ at: -ref.hours / 2 }, { at: ref.hours / 2 }], xlabel: "Hours from center · ppm" });
  tableRows(byId("dip-rows"), ["Even", "Odd"].map((name, i) => [name, events[i], counts[i], depth[i]?.toFixed(1) ?? "—"]));
  csv("dip-csv", "kepler-18-" + values.planet, ["BKJD", "Flux_ppm", "Hours_from_center", "Cycle", "Period_d",
    "Epoch_BKJD", "Duration_h", "Other_planets"], rows.map(r => [...r, ref.period, ref.epoch, ref.hours, values.maskOthers]));
});

bindComparison(byId("chance-form"), values => {
  const r = transitChance(values);
  const probability = p => p < .0001 ? (p * 100).toPrecision(3) + "%" : pct(p);
  tell("chance-result", "Random orientation · circular " + probability(r.circular) +
    ", selected orbit " + probability(r.probability) + ". Inclinations between " + r.threshold.toFixed(3) +
    "° and " + (180 - r.threshold).toFixed(3) + "° meet the approximate criterion. At " + values.inclination +
    "° the planet " + (r.transit ? "crosses" : "misses") + " the stellar disk.");
});

let timing;
const sample = byId("sample");
function drawTime() {
  if (!timing) return;
  const { rows, milliseconds } = timing;
  const i = sample.valueAsNumber, r = rows[i];
  tell("arrival-result", day(r.t) + " · add " + r.orbit.toFixed(3) + " s from Earth’s orbit and " +
    (r.daily * 1000).toFixed(3) + " ms from site position. A " + milliseconds + " ms barycentric period appears " +
    r.apparent.toFixed(7) + " ms at the site.");
  lines("arrival", [{ points: rows.map((r, j) => [j, r.orbit]) }], { marks: [{ at: i }], xlabel: "Days from Jan 1 · seconds" });
  const periods = rows.map(s => s.orbitalPeriod);
  tell("pulse-range", "At Earth’s center, the period ranges from " + Math.min(...periods).toFixed(7) + " to " +
    Math.max(...periods).toFixed(7) + " ms in these samples.");
  const curve = (key, color, dash) => ({ points: rows.map((r, j) => [j, (r[key] - milliseconds) * 1000]), color, dash });
  lines("doppler", [curve("apparent", tint[0], []), curve("orbitalPeriod", tint[1], [4, 6])],
    { marks: [{ at: i }], xlabel: "Days from Jan 1 · ΔP (µs)" });
}
bindCursor(sample, "sample", drawTime);
bindComparison(byId("pulsar-form"), values => {
  const rows = pulsar(Astronomy, values);
  sample.max = rows.length - 1;
  timing = { rows, milliseconds: values.milliseconds };
  drawTime();
  csv("pulse-csv", "pulse-arrivals", ["Date_UT", "Orbit_s", "Site_s", "Total_s", "Barycentric_ms", "Geocentric_ms",
    "Telescope_ms"], rows.map(s => [day(s.t), s.orbit, s.daily, s.offset, values.milliseconds, s.orbitalPeriod, s.apparent]));
});
