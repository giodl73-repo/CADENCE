import { lunarPhases, tidalRanges, phaseWindow, hour } from "./harbor-tides-model.js";

export function perigeePairs(A, first, last, hours) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first > last || first < 1900 || last > 2100 ||
      last - first >= 50 || !(hours >= 0 && hours <= 120)) throw new Error("Use 1–50 calendar years inside 1900–2100 and 0–120 hours.");
  const start = Date.UTC(first, 0), end = Date.UTC(last + 1, 0);
  const perigees = [];
  let event = A.SearchLunarApsis(new Date(start - 35 * 24 * hour));
  while (event.time.date.getTime() < end + 35 * 24 * hour) {
    if (event.kind === A.ApsisKind.Pericenter) perigees.push({ time: event.time.date.getTime(), km: event.dist_km });
    event = A.NextLunarApsis(event);
  }
  let i = 0;
  return lunarPhases(A, start, end).map(({ name, time }) => {
    while (i + 1 < perigees.length && Math.abs(perigees[i + 1].time - time) < Math.abs(perigees[i].time - time)) i++;
    const perigee = perigees[i], offset = (time - perigee.time) / hour;
    return { name, time, perigee, offset, match: Math.abs(offset) <= hours };
  });
}

export function harborCheck(A, data, station, hours) {
  const gauge = data.stations[station];
  if (!gauge?.observed) throw new Error("Choose a station with observations.");
  const sets = ["observed", "predicted"].map(k => tidalRanges(gauge[k].heightsMm, Date.parse(data.startUtc)));
  return perigeePairs(A, 2025, 2025, hours).map(phase => {
    const [observed, predicted] = sets.map(series => phaseWindow(series, phase.time));
    return { ...phase, observed: observed.peak?.range, predicted: predicted.peak?.range,
      coverage: observed.coverage, expected: observed.expected, complete: observed.coverage === observed.expected &&
        predicted.coverage === predicted.expected };
  });
}

export function rmm(x, y) {
  if (![x, y].every(Number.isFinite) || Math.max(Math.abs(x), Math.abs(y)) > 10) throw new Error("Enter two finite RMM components between −10 and 10.");
  const amplitude = Math.hypot(x, y);
  if (!amplitude) return { phase: null, amplitude, angle: null };
  const angle = (Math.atan2(y, x) * 180 / Math.PI + 180) % 360;
  return { amplitude, angle, phase: Math.floor(angle / 45) + 1 };
}

export const compass = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
export function flow(u, v) {
  const speed = Math.hypot(u, v);
  if (!speed) return { speed, bearing: null, sector: null };
  const bearing = (Math.atan2(u, v) * 180 / Math.PI + 360) % 360;
  return { speed, bearing, sector: Math.floor((bearing + 11.25) / 22.5) % 16 };
}

export function currentRose(data, month, year, threshold) {
  if (!Number.isInteger(month) || month < 1 || month > 12 || ![0, 2017, 2018, 2019].includes(year) ||
      !(threshold >= 0 && threshold <= 100)) throw new Error("Choose a month, available year and speed from 0 to 100 cm/s.");
  const start = Date.parse(data.start + "Z");
  const bins = compass.map(() => [0, 0, 0, 0]);
  const dates = new Map(), months = new Map();
  let used = 0, available = 0;
  function update(map, ms, u, v) {
    const row = map.get(ms) ?? { ms, count: 0, u: 0, v: 0 };
    row.count++;
    row.u += u;
    row.v += v;
    map.set(ms, row);
  }
  data.values.forEach(([u, v], i) => {
    if (!Number.isFinite(u) || !Number.isFinite(v)) return;
    const t = new Date(start + i * data.hours * hour);
    const y = t.getUTCFullYear(), m = t.getUTCMonth();
    update(dates, Date.UTC(y, m, t.getUTCDate()), u, v);
    update(months, Date.UTC(y, m), u, v);
    if (m + 1 !== month || (year && year !== y)) return;
    available++;
    const { speed, sector } = flow(u, v);
    if (sector === null || speed < threshold) return;
    bins[sector][Math.min(3, Math.floor(speed / 10))]++;
    used++;
  });
  const series = map => [...map.values()].map(r => ({ ms: r.ms, count: r.count, u: r.u / r.count, v: r.v / r.count }));
  const monthly = series(months).map(r => {
    const t = new Date(r.ms);
    const next = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1);
    return { ...r, expected: (next - r.ms) / hour / data.hours, mid: (next + r.ms) / 2 };
  });
  const selected = monthly.filter(r => {
    const t = new Date(r.ms);
    return t.getUTCMonth() + 1 === month && (!year || year === t.getUTCFullYear());
  });
  return { bins, used, available, monthly, selected, daily: series(dates) };
}
