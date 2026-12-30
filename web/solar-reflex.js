export function outsideSun(data, first, last) {
  if (first > last || first < data.firstYear || last > data.lastYear) {
    throw new Error("Choose ordered years within the DE441 counts.");
  }
  const totals = [0, 0, 0, 0, 0];
  for (let year = first; year <= last; year++) {
    data.years[year - data.firstYear].forEach((v, i) => { totals[i] += v; });
  }
  return { days: totals[0], counts: totals.slice(1), percent: totals.slice(1).map(x => 100 * x / totals[0]) };
}

const day = 86400000;
const factor = 149597870700 / 86400;

// A sinusoid plus a floating mean at one declared period. The fit is not a planet search.
export function sinusoidAmplitude(series, period, key) {
  const mean = series.reduce((s, r) => s + r[key], 0) / series.length;
  let c = 0, s = 0, cc = 0, cs = 0, ss = 0, yc = 0, ys = 0;
  for (const row of series) {
    const t = (row.time - series[0].time) / day;
    const a = Math.cos(2 * Math.PI * t / period), b = Math.sin(2 * Math.PI * t / period);
    c += a; s += b; cc += a * a; ss += b * b; cs += a * b;
    yc += a * (row[key] - mean); ys += b * (row[key] - mean);
  }
  cc -= c * c / series.length;
  ss -= s * s / series.length;
  cs -= c * s / series.length;
  const det = cc * ss - cs * cs;
  return Math.hypot(yc * ss - ys * cs, ys * cc - yc * cs) / det;
}

export function solarReflex(astronomy, first, years) {
  if (first < 1900 || first + years > 2101 || years < 12) {
    throw new Error("Use an interval entirely within 1900 through 2100.");
  }
  const series = [];
  const end = Date.UTC(first + years, 0, 1);
  for (let time = Date.UTC(first, 0, 1); time < end; time += 5 * day) {
    const date = new Date(time);
    const sun = astronomy.BaryState("Sun", date);
    const earth = astronomy.BaryState("Earth", date);
    const dx = sun.x - earth.x, dy = sun.y - earth.y, dz = sun.z - earth.z;
    // Positive velocity recedes from the observer. Both views omit observer motion.
    const moving = (sun.vx * dx + sun.vy * dy + sun.vz * dz) / Math.hypot(dx, dy, dz);
    series.push({ time, moving: moving * factor, fixed: sun.vx * factor });
  }
  const sidereal = 4332.59, synodic = 1 / (1 / 365.25636 - 1 / sidereal);
  const fits = [sidereal, synodic].map(period => ({
    period, fixed: sinusoidAmplitude(series, period, "fixed"),
    moving: sinusoidAmplitude(series, period, "moving"),
  }));
  return { series, fits };
}
