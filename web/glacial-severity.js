import { terminations } from "./termination-ages.js";
import { sunlight } from "./sunlight.js";

export const windows = [5, 10, 20];
export const controls = ["Combined", "Tilt only", "Orbital distance only"];

export function seaLows(points) {
  return terminations.filter(([name]) => !name.endsWith("*")).map(([name, onset]) => {
    const candidates = points.filter(([age]) => age >= onset && age <= onset + 30);
    const low = candidates.reduce((best, point) => point[1] < best[1] ? point : best);
    return [name, ...low];
  });
}

function ranks(values) {
  return values.map(value => values.reduce((sum, other) =>
    sum + (other < value ? 1 : other === value ? 0.5 : 0), 0) - values.length / 2);
}

function correlation(a, b) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0) /
    (Math.hypot(...a) * Math.hypot(...b));
}

export const spearman = (a, b) => correlation(ranks(a), ranks(b));

function* permutations(values) {
  if (!values.length) yield [];
  for (const [i, value] of values.entries()) {
    for (const rest of permutations(values.filter((_, j) => i !== j))) yield [value, ...rest];
  }
}

// The same permutation of the six depths applies to all 15 choices.
// Record absolute correlations to allow either direction. Enumerate all
// assignments, including the original order and any ties.
export function rankCheck(depth, rows) {
  const predictors = rows.map(row => ranks(row.means.map(x => -x)));
  const order = ranks(depth);
  const result = rows.map((row, i) => ({
    ...row, rho: correlation(order, predictors[i]), fixed: 0, any: 0,
  }));
  let total = 0;
  for (const permutation of permutations(order)) {
    total++;
    const scores = predictors.map(p => Math.abs(correlation(permutation, p)));
    const peak = Math.max(...scores.filter(Number.isFinite));
    for (const [i, row] of result.entries()) {
      if (scores[i] >= Math.abs(row.rho)) row.fixed++;
      if (peak >= Math.abs(row.rho)) row.any++;
    }
  }
  return { rows: result, total };
}

export function severityStudy(events, wasm, orbitAt) {
  const cache = new Map();
  const depth = events.map(([, , level]) => -level);
  const input = [
    ([tilt, p, e]) => [e, tilt, p],
    ([tilt]) => [0, tilt, 0],
    ([, p, e]) => [e, 23.44 * Math.PI / 180, p],
  ];
  function means(metric, control, span) {
    const key = metric + control;
    if (!cache.has(key)) {
      const values = events.map(([, age]) => {
        const times = Array.from({ length: Math.max(...windows) + 1 }, (_, i) =>
          sunlight[metric].read(wasm, ...input[control](orbitAt(age + i))));
        return windows.map(n => {
          let total = 0;
          for (let i = 0; i <= n; i++) total += times[i] * (i === 0 || i === n ? .5 : 1);
          return total / n;
        });
      });
      cache.set(key, values);
    }
    return cache.get(key).map(row => row[windows.indexOf(span)]);
  }

  function scores(metric, span) {
    return controls.map((label, i) => {
      const values = means(metric, i, span);
      const dimness = values.map(value => -value);
      const omissions = depth.map((_, omitted) => spearman(depth.filter((_, j) => j !== omitted),
        dimness.filter((_, j) => j !== omitted))).filter(Number.isFinite);
      return { label, means: values, rho: spearman(depth, dimness),
        low: Math.min(...omissions), high: Math.max(...omissions) };
    });
  }
  let tests;
  function trials() {
    return tests ??= rankCheck(depth, Object.keys(sunlight).flatMap(metric =>
      windows.map(span => ({ metric, span, means: means(metric, 0, span) }))));
  }
  return { events, scores, trials };
}

export function severityCsv(study, source) {
  const { rows, total } = study.trials();
  const headings = ["orbit", "metric", "prior_kyr", "following_onset", "age_ka_BP", "level_m",
    "level_lower_m", "level_upper_m", "mean", "units", "rho", "omit_one_min", "omit_one_max",
    "fixed_abs_ge", "any_of_15_abs_ge", "assignments"];
  const lines = rows.flatMap(({ metric, span, means, rho, fixed, any }) => {
    const [{ low, high }] = study.scores(metric, span);
    const { id, units } = sunlight[metric];
    return study.events.map((event, i) => [source, id, span, ...event, means[i], units, rho, low, high, fixed, any, total]);
  });
  return [headings, ...lines].map(row => row.join(",")).join("\r\n") + "\r\n";
}
