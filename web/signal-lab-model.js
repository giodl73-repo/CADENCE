// Read small whitespace, CSV or TSV tables locally. Reject limits, time
// reversals and nonnumeric cells instead of silently treating them as zeros.
const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const fields = raw => raw.includes(",") ? raw.split(",").map(s => s.trim()) :
  raw.includes("\t") ? raw.split("\t").map(s => s.trim()) : raw.split(/\s+/);

export function numericTable(text, columns, limit = 50000) {
  const rows = [];
  let header;
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const cells = fields(line);
    if (!rows.length && !header && /^[a-zA-Z]/.test(cells[0])) {
      header = cells;
      if (cells.length !== columns) throw new Error("Check the " + columns + " column headings.");
      continue;
    }
    if (cells.length !== columns || cells.some(s => !number.test(s) || !Number.isFinite(+s)))
      throw new Error("Expected " + columns + " numeric fields on line " + (i + 1) + ".");
    const row = cells.map(Number);
    if (rows.length && rows.at(-1)[0] >= row[0])
      throw new Error("Time must increase strictly. Check line " + (i + 1) + ".");
    if (rows.length >= limit) throw new Error("Use at most " + limit + " samples.");
    rows.push(row);
  }
  if (rows.length < 3) throw new Error("Supply at least three observations.");
  return rows;
}

export function lightCurve(samples, { gap, threshold, repeats, baseline }) {
  if (samples.some(([t, y]) => Math.abs(y) > 100 || Math.abs(t) > 1e8))
    throw new Error("Use days and stellar magnitudes in the two columns.");
  const initial = samples.filter(([t]) => t < samples[0][0] + baseline).map(([, y]) => y).sort((a, b) => a - b);
  if (initial.length < 2 || initial.length === samples.length)
    throw new Error("Choose a reference duration with at least two samples and leave later data to test.");
  const median = (initial[Math.floor(initial.length / 2)] + initial[Math.floor((initial.length - 1) / 2)]) / 2;
  const gaps = [], events = [], curve = [];
  let event;
  const close = () => {
    if (event && event.n >= repeats) events.push(event);
    event = undefined;
  };
  samples.forEach(([t, y], i) => {
    if (i && t - samples[i - 1][0] > gap) {
      const prev = samples[i - 1][0];
      gaps.push({ start: prev, end: t, days: t - prev });
      curve.push([t, null]);
      close();
    }
    // Larger y in the chart means brighter, even though magnitudes fall.
    const change = median - y;
    curve.push([t, change]);
    if (i < initial.length || change < threshold) { close(); return; }
    if (!event) event = { start: t, peak: t, change, n: 0 };
    event.n++;
    event.end = t;
    if (change > event.change) { event.peak = t; event.change = change; }
  });
  close();
  return { median, reference: initial.length, gaps, events, curve };
}

export function nistPhase() {
  // NIST SP 1065 table 29. Scale fractional frequencies by 10^-12 and
  // integrate at one second, retaining the constant frequency offset.
  const rows = [[0, 0]];
  for (const y of [892, 809, 823, 798, 671, 644, 883, 903, 677])
    rows.push([rows.length, rows.at(-1)[1] + y * 1e-12]);
  return rows;
}

export function allan(rows, { step, factor }) {
  // Never connect two runs through a gap. Tau is the requested grid
  // spacing times m. The denominator counts actual contributing triples.
  const runs = [];
  for (const [i, [t, x]] of rows.entries()) {
    if (Math.abs(t) > 1e13 || Math.abs(x) > 1e9) throw new Error("Use elapsed seconds and residual seconds.");
    if (!i || Math.abs((t - rows[i - 1][0]) / step - 1) > 1e-6) runs.push([]);
    runs.at(-1).push(x);
  }
  const longest = runs.reduce((n, r) => Math.max(n, r.length), 0);
  const results = [];
  for (let m = 1; m <= factor && 2 * m < longest; m = m < 8 ? m + 1 : m * 2) {
    let n = 0, sum = 0;
    const tau = m * step;
    for (const run of runs) {
      for (let i = 0; i + 2 * m < run.length; i++) {
        const dx = run[i + 2 * m] - 2 * run[i + m] + run[i];
        sum += dx * dx;
        n++;
      }
    }
    results.push({ m, tau, n, deviation: Math.sqrt(sum / (2 * n)) / tau });
  }
  if (!results.length) throw new Error("No three consecutive readings at this interval. Check the spacing and gaps.");
  return { results, breaks: runs.length - 1, longest };
}

export function timingBand({ years, spacing }) {
  const low = 1 / (years * 365.25 * 86400), high = 1 / (2 * spacing * 86400);
  if (low >= high) throw new Error("Supply a span longer than two observing intervals.");
  return [low, high];
}

export const bins = 32;
export const trials = 41;

// Delay of the lower frequency in ms relative to the upper channel.
export function delayMs(dm, mhz, upper) {
  return 4.148808e6 * dm * (1 / mhz ** 2 - 1 / upper ** 2);
}

export function simulatedPulse() {
  const freqs = [400, 450, 500, 550, 600, 650, 700, 800], dt = 2;
  let seed = 112358;
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Real channelized voltage with stochastic power in a Gaussian pulse.
  // Equal sensitivity and ideal zero-width frequency channels.
  const shifts = freqs.map(f => delayMs(24, f, 800));
  const rows = Array.from({ length: 8192 }, (_, i) => {
    const time = i * dt;
    return [time / 1000, ...shifts.map(delay => {
      const phase = ((time + 1000 - delay - 148 + 250) % 500) - 250;
      const power = 1 + 5 * Math.exp(-.5 * (phase / 12) ** 2);
      const v = (noise() + noise() + noise() - 1.5) * 2 * Math.sqrt(power);
      return Math.round(v * 1e5) / 1e5;
    })];
  });
  return { rows, freqs, dt };
}

export function readPulse(text) {
  const header = text.split(/\r?\n/).find(s => s.trim() && !s.trim().startsWith("#"));
  const [unit, ...labels] = fields((header || "").trim());
  const freqs = labels.map(Number);
  if (unit !== "seconds" || freqs.length < 2 || freqs.length > 32 ||
      freqs.some((x, i) => !number.test(labels[i]) || x < 10 || x > 100000) ||
      new Set(freqs).size !== freqs.length)
    throw new Error("Start with seconds and 2–32 distinct channel centers (10–100000 MHz).");
  const rows = numericTable(text, freqs.length + 1, 20000);
  const dt = (rows.at(-1)[0] - rows[0][0]) * 1000 / (rows.length - 1);
  if (!(dt >= .0001 && dt <= 10000) ||
      rows.some((r, i) => Math.abs((r[0] - rows[0][0]) * 1000 / dt - i) > .001 ||
        r.slice(1).some(x => Math.abs(x) > 1e12)))
    throw new Error("Use uniformly spaced elapsed seconds, no gaps, and ordinary voltage units.");
  return { rows, freqs, dt };
}

function fold(power, dt, period) {
  const counts = new Uint32Array(bins), sums = new Float64Array(bins);
  let total = 0, sum2 = 0;
  // Subtract the time mean below. We use the same number of samples at
  // every DM, and weight bins by occupancy, including at partial cycles.
  for (let i = 0; i < power.length; i++) {
    const cycles = i * dt / period;
    const k = Math.floor(bins * (cycles - Math.floor(cycles)));
    counts[k]++;
    sums[k] += power[i];
    total += power[i];
    sum2 += power[i] ** 2;
  }
  const mean = total / power.length;
  let fit = 0;
  for (let k = 0; k < bins; k++) {
    if (!counts[k]) return null;
    sums[k] = sums[k] / counts[k] - mean;
    fit += counts[k] * sums[k] ** 2;
  }
  const variance = sum2 - total * mean;
  if (!(variance > 0)) return null;
  return { score: Math.min(1, fit / variance), profile: Array.from(sums) };
}

export function pulseSearch(_engine, v) {
  const { rows, freqs, dt } = v.raw ? readPulse(v.raw) : simulatedPulse();
  const high = Math.max(...freqs), low = Math.min(...freqs);
  const maxDM = v.dmLow + (trials - 1) * v.dmStep;
  const kept = rows.length - Math.ceil(delayMs(maxDM, low, high) / dt);
  const periods = Array.from({ length: trials }, (_, i) => v.periodLow + v.periodStep * i);
  if (kept * dt < periods.at(-1) * 4 || v.periodLow < dt * bins)
    throw new Error("Leave four full trial periods after the largest delay, with at least 32 samples per cycle.");
  const channels = freqs.map((_, j) => {
    const col = Float64Array.from(rows, r => r[j + 1] ** 2);
    const mean = col.reduce((a, b) => a + b, 0) / rows.length;
    if (!(mean > 0)) throw new Error("A channel has zero power. Remove it or replace the input.");
    return col.map(x => x / mean - 1);
  });
  const summed = new Float64Array(kept);
  function align(dm) {
    summed.fill(0);
    for (const [k, f] of freqs.entries()) {
      const shift = Math.round(delayMs(dm, f, high) / dt);
      for (let i = 0; i < kept; i++) summed[i] += channels[k][i + shift] / freqs.length;
    }
    return summed;
  }
  const grid = [], slices = [];
  let best;
  for (let k = 0; k < trials; k++) {
    const dm = v.dmLow + k * v.dmStep;
    const power = align(dm);
    const scores = periods.map((period, j) => {
      const foldResult = fold(power, dt, period);
      if (!foldResult) return null;
      const { score } = foldResult;
      if (!best || score > best.score) best = { period, dm, k, j, score };
      grid.push([dm, period, score]);
      return score;
    });
    slices.push({ dm, scores });
  }
  if (!best) throw new Error("No valid folds. Check voltage variation and phase coverage.");
  for (const slice of slices) slice.profile = fold(align(slice.dm), dt, best.period)?.profile ?? null;
  return { best, grid, slices, periods, dt, kept, count: rows.length, freqs, low, high,
    maxDelay: delayMs(maxDM, low, high), delay: delayMs(best.dm, low, high) };
}
