const tau = Math.PI * 2;

export function prepareTimings(records, weighted) {
  const sum = records.reduce((total, record) => total + (weighted ? 1 / record.sigma ** 2 : 1), 0);
  const origin = records[0].time;
  const points = records.map(record => ({
    time: record.time - origin,
    residual: record.minutes,
    weight: (weighted ? 1 / record.sigma ** 2 : 1) / sum,
  }));
  const mean = points.reduce((total, point) => total + point.weight * point.residual, 0);
  for (const point of points) point.residual -= mean;
  const variance = points.reduce((total, point) => total + point.weight * point.residual ** 2, 0);
  return { points, variance, origin, mean };
}

export function periodPower({ points, variance }, period, fitPower) {
  let c = 0;
  let s = 0;
  let cc = 0;
  let ss = 0;
  let cs = 0;
  let yc = 0;
  let ys = 0;
  for (const { time, weight, residual } of points) {
    const angle = tau * time / period;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    c += weight * cosine;
    s += weight * sine;
    cc += weight * cosine ** 2;
    ss += weight * sine ** 2;
    cs += weight * cosine * sine;
    yc += weight * residual * cosine;
    ys += weight * residual * sine;
  }
  const power = fitPower(variance, cc - c * c, ss - s * s, cs - c * s, yc, ys);
  return { power, window: c * c + s * s, c, s, cc: cc - c * c, ss: ss - s * s, cs: cs - c * s, yc, ys };
}

export function predictTiming(series, period, time, fitPower) {
  const fit = periodPower(series, period, fitPower);
  if (!Number.isFinite(fit.power)) return NaN;
  const determinant = fit.cc * fit.ss - fit.cs * fit.cs;
  const cosine = (fit.yc * fit.ss - fit.ys * fit.cs) / determinant;
  const sine = (fit.ys * fit.cc - fit.yc * fit.cs) / determinant;
  const angle = tau * (time - series.origin) / period;
  return series.mean + cosine * (Math.cos(angle) - fit.c) + sine * (Math.sin(angle) - fit.s);
}

export function beatPeriod(inner, outer, [higher, lower]) {
  return 1 / Math.abs(higher / outer - lower / inner);
}

export function scanPeriods(series, shortest, longest, fitPower, count = 1801) {
  const high = 1 / shortest;
  const low = 1 / longest;
  return Array.from({ length: count }, (_, index) => {
    const period = 1 / (high + (low - high) * index / (count - 1));
    const powers = series.map(planet => periodPower(planet, period, fitPower));
    return { period, powers, shared: Math.min(...powers.map(value => value.power)) };
  });
}

export function strongestShared(results) {
  return results.reduce((best, candidate, index) => Number.isFinite(candidate.shared) &&
    (best < 0 || candidate.shared > results[best].shared) ? index : best, -1);
}
