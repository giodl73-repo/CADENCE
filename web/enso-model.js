export const phaseName = n => n > 0 ? "Warm" : n < 0 ? "Cool" : "Neutral";
const pad = n => String(n).padStart(2, "0");

export function monthAt(data, i) {
  return data.startYear + Math.floor(i / 12) + "-" + pad(1 + ((i % 12) + 12) % 12);
}

export function seasonAt(data, key, year, season) {
  const i = (year - data.startYear) * 12 + data.seasons.indexOf(season);
  if (year < data.startYear || year > data.lastYear || !data.seasons.includes(season)) {
    throw new Error("Choose a season within the published record.");
  }
  const { values, phases } = data[key];
  const phase = phases[i];
  let lo = i, hi = i;
  if (phase !== 0) {
    while (phases[lo - 1] === phase) lo--;
    while (phases[hi + 1] === phase) hi++;
  }
  const tag = j => data.seasons[j % 12] + " " + (data.startYear + Math.floor(j / 12));
  return {
    value: values[i], phase, center: monthAt(data, i), start: monthAt(data, i - 1), end: monthAt(data, i + 1),
    episode: phase ? tag(lo) + " to " + tag(hi) +
      (lo === 0 || hi === phases.length - 1 ? " (clipped)" : "") : "No qualifying episode",
  };
}

const mean = a => a.reduce((sum, v) => sum + v, 0) / a.length;
const rmse = a => Math.sqrt(mean(a.map(x => x * x)));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

export function persistence(data, key, season, gap) {
  // The three-month predictor window ends before the target starts.
  const actual = [], predicted = [];
  for (let year = 1981; year <= data.lastYear; year++) {
    const i = (year - data.startYear) * 12 + data.seasons.indexOf(season);
    actual.push(data[key].values[i]);
    predicted.push(data[key].values[i - 3 - gap]);
  }
  const anomalies = a => {
    const m = mean(a);
    return a.map(x => x - m);
  };
  const x = anomalies(actual), y = anomalies(predicted);
  return {
    count: actual.length, r: dot(x, y) / Math.sqrt(dot(x, x) * dot(y, y)),
    error: rmse(actual.map((v, i) => v - predicted[i])), zero: rmse(actual),
    source: data.seasons[(data.seasons.indexOf(season) - 3 - gap + 24) % 12],
  };
}

// Split before fitting. The controls include a linear trend and two seasonal harmonics.
// Orthogonalize the training design and apply the resulting transformation to every row.
function leastSquares(columns, y, n) {
  const trainDot = (a, b) => dot(a.slice(0, n), b);
  const basis = [];
  const estimated = y.map(() => 0);
  let coefficient;
  for (const col of columns) {
    let v = [...col];
    for (const q of basis) {
      const p = trainDot(v, q);
      v = v.map((x, i) => x - p * q[i]);
    }
    const norm = Math.sqrt(trainDot(v, v));
    if (norm < 1e-7) throw new Error("The training data cannot separate these predictors.");
    const q = v.map(x => x / norm);
    basis.push(q);
    const p = trainDot(q, y);
    coefficient = p / norm; // Slope for the predictor entered last.
    q.forEach((x, i) => { estimated[i] += p * x; });
  }
  return { estimated, coefficient };
}

export function pressureSeries(data, input) {
  if (!input.trim()) {
    // Deliberately constructed with a known three-month lag. No measured pressure is implied.
    return data.ONI.values.map((_, i) => ({
      i, hPa: 0.006 * i + 2 * Math.sin(2 * Math.PI * i / 12) +
        1.5 * data.ONI.values[Math.max(0, i - 3)] + 0.6 * Math.cos(2 * Math.PI * i / 7),
    })).filter(row => row.i >= (1990 - data.startYear) * 12);
  }
  const rows = input.trim().split(/\r?\n/);
  if (rows.length < 72 || rows.length > 900) throw new Error("Use 72–900 consecutive monthly records.");
  let prev;
  return rows.map((line, j) => {
    const match = /^(\d{4})-(0[1-9]|1[012])\s*,\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)$/i.exec(line.trim());
    if (!match || !Number.isFinite(Number(match[3]))) throw new Error("Check month and pressure on row " + (j + 1) + ".");
    const i = (Number(match[1]) - data.startYear) * 12 + Number(match[2]) - 1;
    if (i < 12 || i >= data.ONI.values.length || (prev !== undefined && i !== prev + 1)) {
      throw new Error("Use consecutive months from 1951 through 2025. Check row " + (j + 1) + ".");
    }
    prev = i;
    return { i, hPa: Number(match[3]) };
  });
}

export function pressureFit(data, input, key, lag) {
  if (!Number.isInteger(lag) || lag < 0 || lag > 12) throw new Error("Choose a whole-month lag from 0 to 12.");
  const rows = pressureSeries(data, input);
  const y = rows.map(r => r.hPa), x = rows.map(r => data[key].values[r.i - lag]);
  const controls = [rows.map(() => 1), rows.map((_, i) => i / rows.length)];
  for (const k of [1, 2]) {
    controls.push(rows.map(r => Math.sin(k * 2 * Math.PI * r.i / 12)));
    controls.push(rows.map(r => Math.cos(k * 2 * Math.PI * r.i / 12)));
  }
  const n = Math.floor(2 * rows.length / 3);
  const fit = leastSquares([...controls, x], y, n);
  const base = leastSquares(controls, y, n);
  const residual = predicted => rmse(y.map((v, i) => v - predicted[i]).slice(n + 2));
  return {
    n, coefficient: fit.coefficient, error: residual(fit.estimated), baseline: residual(base.estimated),
    rows: rows.map((r, j) => ({
      ...r, month: monthAt(data, r.i), part: j < n ? "Fit" : j < n + 2 ? "Gap" : "Check",
      x: x[j], correction: fit.coefficient * x[j], adjusted: y[j] - fit.coefficient * x[j],
    })),
  };
}
