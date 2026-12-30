import { bindComparison, bindCursor, tableRows, loadData, plot } from "./field-tools.js";
import { byId, tell, tint, csv, download, lines, playback, search } from "./observatory.js";
import { allan, bins, lightCurve, nistPhase, numericTable, simulatedPulse, timingBand, trials } from "./signal-lab-model.js";

const put = (id, rows, empty) => tableRows(byId(id), rows.length ? rows : [[empty]]);
const sig = x => Number(x.toPrecision(6)).toString();
const hz = n => n.toExponential(2);
const interval = ([a, b]) => hz(a) + " to " + hz(b);
function sample(id, columns, rows) {
  const text = [columns, ...rows].map(row => row.join("\t")).join("\n") + "\n";
  download(id + "-sample", id + "-sample.tsv", text, "text/tab-separated-values");
}
function bindInput(id, run) {
  const form = byId(id + "-form"), field = byId(id + "-file");
  byId(id + "-reset").addEventListener("click", () => {
    field.value = "";
    form.requestSubmit();
  });
  bindComparison(form, async (v, signal) => {
    const file = field.files[0];
    if (file?.size > 12 * 1024 * 1024) throw new Error("Use a file under 12 MiB.");
    const raw = file ? await file.text() : null;
    if (signal.aborted) return;
    if (file && !raw.trim()) throw new Error("The selected file is empty.");
    return run(v, raw, signal);
  });
}

const star = loadData("tcrb.json").then(({ samples }) => {
  sample("star", ["btjd", "relative_mag"], samples);
  return samples;
});
bindInput("star", async (v, raw) => {
  const points = raw ? numericTable(raw, 2) : await star;
  const data = lightCurve(points, v);
  const { curve, median, events, gaps, reference } = data;
  const xUnits = raw ? "Input day" : "BJD TDB − 2457000";
  const when = t => t.toFixed(7);
  const eventRow = e => [when(e.start), when(e.end), when(e.peak), e.change.toFixed(6), e.n];
  return () => {
    tell("star-summary", (raw ? "Local input" : "T CrB · TESS 2022") + " · " + points.length + " readings · " +
      reference + " in the reference window · median " + median.toFixed(6) + " mag. Qualifying runs: " +
      events.length + ". Gaps: " + gaps.length + ".");
    tell("star-info", "Higher is brighter. Gold dashes mark the threshold and the end of the reference window." +
      " Times are in " + xUnits + ". Tables show up to ten longest gaps and ten brightest runs." +
      (raw ? " Confirm the passband and time scale in your source." :
        " Quality filtering retains 7,644 of 17,707 samples. These magnitudes are relative to the retained median flux."));
    lines("magnitudes", [{ points: curve },
      { points: events.map(e => [e.peak, e.change]), dots: true, color: tint[1], size: 3 }], {
      marks: [{ level: v.threshold, color: tint[1] }, { at: points[0][0] + v.baseline, color: tint[1] }],
      formatX: t => String(+t.toFixed(4)), xlabel: xUnits + " · brightening (mag)",
    });
    put("gaps", gaps.sort((a, b) => b.days - a.days).slice(0, 10)
      .map(g => [when(g.start), when(g.end), when(g.days)]), "No gaps above this limit.");
    put("changes", events.slice().sort((a, b) => b.change - a.change).slice(0, 10).map(eventRow),
      "No run passed both thresholds.");
    csv("star-csv", "brightness-runs", ["start_day", "end_day", "peak_day", "change_mag", "samples",
      "time_axis", "median_mag", "minimum_mag", "minimum_count", "max_gap_days", "baseline_days"],
    events.map(e => [...eventRow(e), xUnits, median, v.threshold, v.repeats, v.gap, v.baseline]));
  };
});

const benchmark = nistPhase();
sample("allan", ["seconds", "residual_seconds"], benchmark);
bindInput("allan", (v, raw) => {
  if (!raw && v.step !== 1) throw new Error("The NIST example uses 1 s spacing. Select a local file for another spacing.");
  const rows = raw ? numericTable(raw, 2) : benchmark;
  const { results, breaks, longest } = allan(rows, v);
  return () => {
    tell("allan-summary", (raw ? "Local residuals" : "NIST SP 1065 · scaled by 10⁻¹²") +
      " · " + rows.length + " samples · " + breaks + " breaks · longest regular run " + longest +
      " readings. Tests factors 1–8 then powers of two up to the available span.");
    const points = results.map(r => [Math.log10(r.tau), r.deviation]);
    lines("stability", [{ points }, { points, dots: true, color: tint[1], size: 4 }], {
      formatX: n => sig(10 ** n), formatY: n => n.toExponential(1),
      xlabel: "Averaging time (s, log) · fractional deviation",
    });
    put("deviations", results.map(r => [r.m, sig(r.tau), r.n, r.deviation.toExponential(6)]));
    csv("allan-csv", "overlapping-allan", ["m", "tau_s", "triples", "overlapping_allan_deviation", "breaks"],
      results.map(r => [r.m, r.tau, r.n, r.deviation, breaks]));
  };
});

const focus = byId("focus");
let recording;
function drawFocus() {
  if (!recording) return;
  const { slices, periods, best } = recording;
  const k = focus.valueAsNumber, selected = slices[k], score = selected.scores[best.j];
  tell("focus-label", "DM " + sig(selected.dm) + " at " + sig(best.period) + " ms · " +
    (score == null ? "no valid fold." : "score " + score.toFixed(4) + "."));
  focus.setAttribute("aria-valuetext", "DM " + sig(selected.dm));
  plot(byId("grid"), (ctx, { x, y, width, left, right, top, bottom }) => {
    const dx = (right - left) / trials, dy = (bottom - top) / trials;
    slices.forEach((s, i) => s.scores.forEach((a, j) => {
      if (a == null) return;
      const f = best.score ? Math.sqrt(a / best.score) : 0;
      ctx.fillStyle = "rgb(" + (12 + 88 * f) + "," + (36 + 182 * f) + "," + (60 + 146 * f) + ")";
      ctx.fillRect(left + dx * j, bottom - dy * (i + 1), dx + .4, dy + .4);
    }));
    const cx = left + dx * (best.j + .5), cy = bottom - dy * (best.k + .5);
    ctx.strokeStyle = "#ffffff";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(left, bottom - dy * (k + .5)); ctx.lineTo(right, bottom - dy * (k + .5)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#172436";
    for (const style of ["#142831", tint[1]]) {
      ctx.strokeStyle = style;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.stroke();
      ctx.lineWidth = 1.6;
    }
    ctx.fillStyle = "#cee1eb";
    for (let i = 0; i <= 40; i += 10) {
      ctx.textAlign = "right";
      ctx.fillText(sig(slices[i].dm), left - 5, y((i + .5) / trials) + 4, left - 6);
      ctx.textAlign = "center";
      if (width > 530 || i % 20 === 0)
        ctx.fillText(sig(periods[i]), x((i + .5) / trials), bottom + 19, (right - left) / 6);
    }
    ctx.fillText("Period (ms) →   ·   DM ↑", width / 2, bottom + 40, right - left);
  });
  const profile = i => (slices[i].profile || []).map((p, j) => [(j + .5) / bins, p]);
  lines("fold", [{ points: profile(best.k), color: tint[1], dash: [6, 3] },
    { points: profile(k), color: tint[0] }], {
    range: [0, 1], xlabel: "Phase · power above mean (relative)", marks: [{ level: 0 }],
  });
}
const stop = playback(byId("focus-play"), focus, drawFocus, 140);
bindCursor(focus, "trial", drawFocus);
byId("pulse-form").addEventListener("input", stop);
const demo = simulatedPulse();
sample("pulse", ["seconds", ...demo.freqs], demo.rows);
bindInput("pulse", async (v, raw, signal) => {
  stop();
  const r = await search("pulseSearch", { ...v, raw }, signal);
  return () => {
    const { best, grid, freqs, count, kept, dt, slices } = r;
    if (recording || !new URLSearchParams(location.search).has("trial")) focus.value = best.k;
    recording = r;
    tell("pulse-summary", (raw ? "Local voltages" : "Simulation") + " · best of " + grid.length +
      " valid trials · " + sig(best.period) + " ms · DM " + sig(best.dm) + " pc cm⁻³ · score " +
      best.score.toFixed(4) + " · modeled channel delay " + sig(r.delay) + " ms.");
    tell("trial-details", freqs.length + " channels from " + r.low + " to " + r.high + " MHz · " +
      sig(dt) + " ms sample spacing · " + kept + " of " + count + " samples per trial.");
    const warnings = [];
    if ([best.k, best.j].some(i => !i || i === trials - 1))
      warnings.push("The peak touches a grid boundary. Vary the search range.");
    if (!best.score || grid.filter(g => g[2] === best.score).length > 1)
      warnings.push("Some trials tie at this resolution. The first is shown.");
    if (grid.length < trials ** 2) warnings.push("Incomplete phase coverage or zero variance excluded some trials.");
    tell("trial-warnings", warnings.join(" "));
    const source = raw ? "local voltages" : "simulation";
    csv("grid-csv", "dispersion-search", ["dm_pc_cm-3", "period_ms", "score", "sample_ms", "source"],
      grid.map(row => [...row, dt, source]));
    csv("fold-csv", "pulse-profiles", ["dm_pc_cm-3", "period_ms", "phase", "relative_power", "source"],
      slices.flatMap(s => (s.profile || []).map((p, j) => [s.dm, best.period, (j + .5) / bins, p, source])));
    drawFocus();
  };
});

bindComparison(byId("bands-form"), v => {
  const timing = timingBand(v);
  const bands = [
    ["Pulsar timing", timing, "Your window", tint[0]],
    ["Microhertz", [1e-6, 1e-3], "Proposed band", tint[2]],
    ["LISA", [1e-4, .1], "Planned", tint[1]],
    ["Decihertz", [.01, 1], "Proposed band", tint[2]],
    ["LIGO / Virgo", [20, 1000], "Ground band", tint[0]],
  ];
  tell("bands-summary", "Your regular sampling window spans " + interval(timing) +
    " Hz. The longest wave fits once into the record. The shortest has just two samples per cycle.");
  put("wave-table", bands.map(([name, range, status]) => [name, interval(range), status]));
  plot(byId("waves"), (ctx, { width, height }) => {
    const left = 14, right = width - 14;
    const x = f => left + (Math.log10(f) + 10) / 14 * (right - left);
    const dy = (height - 52) / bands.length;
    ctx.textAlign = "center";
    for (let i = -10; i <= 4; i += 2) {
      const px = x(10 ** i);
      ctx.strokeStyle = "#324e60";
      ctx.beginPath(); ctx.moveTo(px, 9); ctx.lineTo(px, height - 41); ctx.stroke();
      ctx.fillStyle = "#cee1ea";
      if (width > 440 || (i + 10) % 4 === 0)
        ctx.fillText("1e" + i, px, height - 26, 32);
    }
    ctx.fillText("Frequency (Hz, logarithmic)", width / 2, height - 6);
    ctx.textAlign = "left";
    bands.forEach(([label, [a, b], , color], i) => {
      const y = 9 + i * dy;
      ctx.fillStyle = color;
      ctx.fillText(label, Math.min(x(a), right - 100), y + 12);
      ctx.fillRect(x(a), y + 16, Math.max(1, x(b) - x(a)), Math.min(dy - 20, 13));
    });
  });
});
