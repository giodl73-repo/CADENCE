const rad = Math.PI / 180;
export const mean = values => values.reduce((s, x) => s + x, 0) / values.length;

export function fluxCurve(model, latitude, tilt, eccentricity, peri, step = 0.25) {
  if (!(Math.abs(latitude) < 90 && tilt > 0 && tilt < 90 && eccentricity >= 0 && eccentricity < 0.2 &&
      [0.1, 0.25, 0.5].includes(step))) throw new Error("Check the latitude, orbit and angular grid.");
  const count = Math.round(360 / step);
  const points = Array.from({ length: count }, (_, i) => [step * i, model.daily_insolation(
    latitude * rad, i * step * rad, eccentricity, tilt * rad, peri * rad)]);
  const peaks = points.filter(([, v], i) => v > points[(i + count - 1) % count][1] &&
    v >= points[(i + 1) % count][1]);
  return { points: [...points, [360, points[0][1]]], peaks };
}

export function transitions(model, tilt, e, peri) {
  const bands = [];
  for (let i = -400; i <= 400; i++) {
    const latitude = i / 10;
    const count = fluxCurve(model, latitude, tilt, e, peri).peaks.length;
    if (bands.at(-1)?.count !== count) bands.push({ from: latitude, count });
    bands.at(-1).to = latitude;
  }
  return bands;
}

export function temperatures(data, { record, younger, older }) {
  const global = record === "global";
  if (!["global", "greenland"].includes(record) || !(younger < older && younger >= 0 && older <= 120)) {
    throw new Error("Choose a younger and older limit between 0 and 120 thousand years ago.");
  }
  // Input age range is in ka before 2000. LGMR BP uses the 1950 origin.
  const rows = (global ? data.lgmr : data.ngrip).map(r => global ?
    { age: (r[0] + 50) / 1000, date: r[0], low: r[1], central: r[2], high: r[3] } :
    { age: r[0] / 1000, date: r[0], central: r[1] - data.ngripReference, absolute: r[1], samples: r[2] })
    .filter(r => younger <= r.age && r.age <= older);
  if (rows.length < 2) throw new Error(global ?
    "Choose at least two global bins within 0.15–23.95 ka before 2000." : "Choose at least two Greenland bins within 10–120 ka before 2000.");
  const cold = rows.reduce((a, b) => a.central <= b.central ? a : b);
  const warm = rows.reduce((a, b) => a.central >= b.central ? a : b);
  return { rows, cold, warm, global };
}

export function rateWindows(data, { window, edge, length }) {
  const source = data.rates[window];
  const group = source?.deglaciation?.find(row => row[0] === edge);
  if (!group || !Number.isInteger(length) || length < 20 || length > data.gistemp.length) {
    throw new Error("Select a 200-year boundary and a valid instrument interval.");
  }
  const recent = data.gistemp.slice(-length);
  const middle = mean(recent.map(r => r[0]));
  const average = mean(recent.map(r => r[1]));
  const rate = recent.reduce((s, [y, v]) => s + (y - middle) * (v - average), 0) /
    recent.reduce((s, [y]) => s + (y - middle) ** 2, 0);
  return { history: source.deglaciation, past: group.slice(1), common: source.common, recent,
    slope: rate * 100, trend: recent.map(([y]) => [y, average + rate * (y - middle)]) };
}

// Weighted residuals after subtracting an intercept and a slope. Support weights
// prevent the densest part of the irregular stack dominating a long comparison.
function fitGrid(rows) {
  const x = rows.map(r => r.age);
  const w = x.map((t, i) => ((x[i + 1] ?? t) - (x[i - 1] ?? t)) / 2);
  const inner = (a, b) => a.reduce((s, v, i) => s + v * b[i] * w[i], 0);
  const average = a => a.reduce((s, v, i) => s + v * w[i], 0) / (x.at(-1) - x[0]);
  const center = average(x);
  const t = x.map(v => v - center);
  const remove = a => {
    const m = average(a), k = inner(t, a) / inner(t, t);
    return a.map((v, i) => v - m - t[i] * k);
  };
  return { x, inner, remove };
}

export function bands(rows, key, periods = [19, 23, 41, 100, 405]) {
  const { x, inner, remove } = fitGrid(rows);
  const y = remove(rows.map(r => r[key]));
  return periods.map(period => {
    if (x.at(-1) - x[0] < 2 * period || inner(y, y) < 1e-14) return null;
    const s = remove(x.map(v => Math.sin(2 * Math.PI * v / period)));
    const c = remove(x.map(v => Math.cos(2 * Math.PI * v / period)));
    const ss = inner(s, s), cc = inner(c, c), sc = inner(s, c);
    const ys = inner(y, s), yc = inner(y, c);
    const det = ss * cc - sc * sc;
    if (det <= 0) return null;
    return (cc * ys ** 2 + ss * yc ** 2 - 2 * sc * ys * yc) / det / inner(y, y);
  });
}

export const orbitFields = { tilt: "Obliquity (°)", e: "Eccentricity", precession: "e sin ϖ",
  june: "June solstice flux at 65° N (W/m²)" };

// The stack has 1, 2 and 2.5 kyr spacing. A chart coordinate is an age, not
// a row number. Ties select the younger observation.
export function nearestAge(rows, age) {
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (rows[mid].age < age) lo = mid;
    else hi = mid;
  }
  return age - rows[lo].age <= rows[hi].age - age ? lo : hi;
}

function orbit(model, row) {
  const [, e, tilt, peri] = row;
  return { e, tilt: tilt / rad, precession: e * Math.sin(peri),
    june: model.daily_insolation(65 * rad, Math.PI / 2, e, tilt, peri) };
}

export function climateTimeline(data, model, { near, far, field }) {
  if (!(near >= 0 && far <= 2000 && far - near >= 50) || !Object.hasOwn(orbitFields, field)) {
    throw new Error("Choose at least 50 kyr between 0 and 2,000 ka BP.");
  }
  const rows = data.lr04.filter(([age]) => age >= near && age <= far).map(([age, isotope, error]) => {
    // An age of 1 ka BP (1950) is 1.05 kyr before J2000.
    const t = age + 0.05, i = Math.floor(t);
    const left = orbit(model, data.la2004[i]), right = orbit(model, data.la2004[i + 1]);
    const record = { age, isotope, error };
    for (const key of Object.keys(orbitFields)) record[key] = left[key] + (t - i) * (right[key] - left[key]);
    return record;
  });
  return { rows, proxyBands: bands(rows, "isotope"), forcingBands: bands(rows, field) };
}

export function carbon(data, first, last) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 1958 || last > 2025 || last < first) {
    throw new Error("Choose ordered years between 1958 and 2025.");
  }
  return data.co2.filter(([y]) => y >= first && y <= last).map(([year, month, value, adjusted]) =>
    ({ year, month, time: year + (month - 0.5) / 12, value, adjusted, seasonal: value - adjusted }));
}
