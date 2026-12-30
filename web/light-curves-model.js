// All times here use BJD TDB minus 2454833 days. Brightness is ppm from unity.
export const binary = { period: 0.4579485, epoch: 120.951368 };
// Cochran et al. 2011 linear ephemerides via NASA Exoplanet Archive.
export const planets = {
  b: { epoch: 133.5068, period: 3.504725, hours: 2.076 },
  c: { epoch: 334.0883, period: 7.64159, hours: 3.4872 },
  d: { epoch: 336.1776, period: 14.85888, hours: 3.679 },
};

const average = values => values.reduce((s, v) => s + v, 0) / values.length;
function median(values) {
  const v = values.slice().sort((a, b) => a - b);
  return v.length ? (v[Math.floor(v.length / 2)] + v[Math.ceil(v.length / 2) - 1]) / 2 : null;
}

export function phase(t, t0, period) {
  if (!(period > 0)) throw new Error("Choose a positive trial period.");
  const turns = (t - t0) / period;
  return turns - Math.floor(turns);
}

export function fold(samples, epoch, period, bins) {
  const sums = Array(bins).fill(0), counts = Array(bins).fill(0);
  for (const [t, flux] of samples) {
    const i = Math.min(bins - 1, Math.floor(phase(t, epoch, period) * bins));
    sums[i] += flux;
    counts[i]++;
  }
  return sums.map((v, i) => [(i + 0.5) / bins, counts[i] ? v / counts[i] : null, counts[i]]);
}

export const twice = points => [...points, ...points.map(([x, y]) => [x + 1, y])];

// Compare a floating-mean sinusoidal fit and a phase-bin model on the same
// timestamps. Both scores are in-sample reductions of squared residuals.
export function score(samples, period, bins = 60) {
  if (samples.length < bins) throw new Error("Too few samples.");
  const mean = average(samples.map(r => r[1]));
  const size = samples.length;
  const means = fold(samples, binary.epoch, period, bins);
  let ss = 0, cc = 0, sc = 0, sf = 0, cf = 0, s = 0, c = 0, total = 0, residual = 0;
  for (const [t, flux] of samples) {
    const x = phase(t, binary.epoch, period);
    const a = Math.sin(x * 2 * Math.PI), b = Math.cos(x * 2 * Math.PI);
    ss += a * a;
    cc += b * b;
    sc += a * b;
    s += a;
    c += b;
    sf += a * (flux - mean);
    cf += b * (flux - mean);
    total += (flux - mean) ** 2;
    residual += (flux - means[Math.min(bins - 1, Math.floor(x * bins))][1]) ** 2;
  }
  ss -= s * s / size;
  cc -= c * c / size;
  sc -= s * c / size;
  const det = ss * cc - sc * sc;
  if (!(total > 0 && det > 1e-12)) throw new Error("Degenerate trial frequency or constant flux.");
  const sinusoid = (cc * sf * sf + ss * cf * cf - 2 * sc * sf * cf) / det / total;
  return { means, period, sinusoid, shape: 1 - residual / total, window: (s * s + c * c) / (size * size) };
}

export function sampleWindow(samples, frequency) {
  let s = 0, c = 0;
  for (const [t] of samples) {
    const w = 2 * Math.PI * (t - samples[0][0]) * frequency;
    s += Math.sin(w);
    c += Math.cos(w);
  }
  return (s * s + c * c) / samples.length ** 2;
}

export function aliasStudy(samples, { trial, mask }) {
  if (!(trial >= 0.15 && trial <= 1.5) || !["all", "night"].includes(mask)) throw new Error("Use a trial period from 0.15 to 1.5 days.");
  const observed = mask === "all" ? samples : samples.filter(([t]) => t % 1 < 0.25);
  const scores = [0.5, 1, 2].map(factor => score(observed, factor * trial));
  const window = [1, 2, 3, 4].map(f => [f, sampleWindow(observed, f)]);
  return { observed, scores, window };
}

function interpolate(template, fraction) {
  const u = fraction * template.length - 0.5;
  const j = Math.floor(u), k = (j + template.length) % template.length;
  return template[k] + (u - j) * (template[(k + 1) % template.length] - template[k]);
}

// The template is held fixed after the first block. Positive delays mean
// the feature arrived later than expected. Fit an additive offset and scale
// per block by maximizing the normalized correlation over phase shift.
function delay(template, rows, period) {
  const data = rows.map(([t, flux]) => [phase(t, binary.epoch, period), flux]);
  const m = average(data.map(r => r[1]));
  const ss = data.reduce((a, r) => a + (r[1] - m) ** 2, 0);
  const corr = shift => {
    let xy = 0, sx = 0, xx = 0;
    for (const [f, v] of data) {
      const x = interpolate(template, f - shift);
      sx += x;
      xx += x * x;
      xy += x * (v - m);
    }
    return xy / Math.sqrt((xx - sx * sx / data.length) * ss);
  };
  const n = 100, step = 0.001;
  const values = Array.from({ length: 2 * n + 1 }, (_, i) => corr((i - n) * step));
  const i = values.indexOf(Math.max(...values));
  if (i <= 0 || i === values.length - 1) throw new Error("A block reaches the ±0.1 cycle search limit. Reduce the trial offset or drift.");
  const shift = (i - n + (values[i - 1] - values[i + 1]) /
    (2 * (values[i - 1] + values[i + 1] - 2 * values[i]))) * step;
  return { seconds: shift * period * 86400, correlation: values[i] };
}

export function blockDelays(samples, { offset, change }) {
  if (!(Math.abs(offset) <= 4 && Math.abs(change) <= 6)) throw new Error("Check period offset and injected period change.");
  const t0 = samples[0][0], period = binary.period + offset / 86400;
  const blocks = new Map();
  for (const [t, flux] of samples) {
    const day = t - t0;
    // First-order test signal for a linear change in period (seconds/year).
    const warp = change * day * day / (2 * 365.25 * binary.period * 86400);
    const group = Math.floor(day / 30);
    if (!blocks.has(group)) blocks.set(group, []);
    blocks.get(group).push([t + warp, flux]);
  }
  const template = fold(blocks.get(0), binary.epoch, period, 60).map(r => r[1]);
  if (template.some(v => v == null)) throw new Error("The first block has empty phase bins.");
  const rows = [...blocks.values()].filter(block => block.length >= 300).map(block => ({
    t: average(block.map(r => r[0])), count: block.length, ...delay(template, block, period),
  }));
  if (rows.length < 4) throw new Error("Need at least four well sampled blocks.");
  const first = rows[0].seconds;
  for (const row of rows) row.seconds -= first;
  // Least squares in centered time. Detrend the quadratic column against t.
  const mean = average(rows.map(r => r.t)), y0 = average(rows.map(r => r.seconds));
  const x = rows.map(r => r.t - mean);
  const x2 = average(x.map(v => v * v));
  const slope = average(x.map((v, i) => v * (rows[i].seconds - y0))) / x2;
  const b = average(x.map(v => v ** 3)) / x2;
  const z = x.map(v => v * v - x2 - b * v);
  const quadratic = average(z.map((v, i) => v * (rows[i].seconds - y0))) / average(z.map(v => v * v));
  rows.forEach((row, i) => {
    row.line = y0 + slope * x[i];
    row.curve = row.line + quadratic * z[i];
  });
  return { rows, period, correction: slope * period, apparentChange: 2 * quadratic * 365.25 * period };
}

function relative(t, ref) {
  const cycle = Math.round((t - ref.epoch) / ref.period);
  const hours = (t - ref.epoch - cycle * ref.period) * 24;
  return { cycle, hours };
}

export function transitStudy(samples, { planet, factor, maskOthers }) {
  if (!Object.hasOwn(planets, planet) || ![0.5, 1, 2].includes(+factor) ||
      !["keep", "hide"].includes(maskOthers)) throw new Error("Choose a planet, period multiple and mask.");
  const ref = { ...planets[planet], period: planets[planet].period * +factor };
  const others = Object.entries(planets).filter(([key]) => key !== planet).map(r => r[1]);
  const rows = [], bins = Array.from({ length: 48 }, () => [[], []]);
  const center = [[], []], outer = [[], []], cycles = [new Set(), new Set()];
  for (const [t, flux] of samples) {
    if (maskOthers === "hide" && others.some(p => Math.abs(relative(t, p).hours) <= p.hours * 0.7)) continue;
    const { hours, cycle } = relative(t, ref);
    const group = Math.abs(cycle % 2);
    rows.push([t, flux, hours, cycle]);
    if (hours >= -12 && hours < 12) bins[Math.floor((hours + 12) * 2)][group].push(flux);
    if (Math.abs(hours) <= ref.hours / 2) {
      center[group].push(flux);
      cycles[group].add(cycle);
    }
    if (Math.abs(hours) >= ref.hours && Math.abs(hours) < 2 * ref.hours) outer[group].push(flux);
  }
  const depth = center.map((v, i) => v.length && outer[i].length ? median(outer[i]) - median(v) : null);
  const profiles = [0, 1].map(group => bins.map((pair, i) => [i / 2 - 11.75, median(pair[group])]));
  const full = fold(rows, ref.epoch - ref.period / 2, ref.period, 180);
  return { ref, rows, profiles, depth, full, events: cycles.map(s => s.size), counts: center.map(s => s.length) };
}
