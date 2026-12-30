import { starOfDate, dayMs } from "./site-time.js";
import { showers } from "./observing-cadences-model.js";

const rad = Math.PI / 180;
const clip = x => Math.max(-1, Math.min(1, x));
export function radiantSky(A, ms) {
  const at = A.MakeTime(new Date(ms));
  const [, , ra, dec] = showers.perseids;
  const target = starOfDate(A, ms, ra, dec);
  const sun = A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(at), A.GeoVector("Sun", at, true)));
  const gast = 15 * A.SiderealTime(at);
  const projection = p => [Math.sin(p.dec * rad), Math.cos(p.dec * rad), (gast - 15 * p.ra) * rad];
  const a = projection(target), b = projection(sun);
  return (lat, lon) => {
    const s = Math.sin(lat * rad), c = Math.cos(lat * rad);
    const height = ([z, r, h]) => Math.asin(clip(s * z + c * r * Math.cos(h + lon * rad))) / rad;
    return { radiant: height(a), sun: height(b) };
  };
}

export function perseidDay(A, { date, latitude, longitude, minimum, dark }) {
  if (!/^\d{4}-08-\d{2}$/.test(date) || !(+date.slice(8) >= 1 && +date.slice(8) <= 31) ||
      ![-6, -12, -18].includes(+dark) || !(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) ||
      !(minimum >= 0 && minimum <= 90)) throw new Error("Use an August date, site and valid sky limits.");
  const start = Date.parse(date);
  const rows = Array.from({ length: 96 }, (_, i) => {
    const ms = start + i * dayMs / 96;
    const { radiant, sun } = radiantSky(A, ms)(latitude, longitude);
    return { ms, radiant, sun, ok: radiant >= minimum && sun <= +dark };
  });
  return { start, rows };
}

// Selected numeric observations from the Nippon Meteor Society daily reports.
// Offset from highest reported ZHR, day ending in Japan, effective hours, count, ZHR, quoted error.
const showerData = {
  Geminids: [[-2, 13, 15.9, 301, 63.8, 3.7], [-1, 14, 65.4, 1470, 84.7, 2.2],
    [0, 15, 70.3, 3862, 174.3, 2.8], [1, 16, 19.9, 354, 53.2, 2.8], [2, 17, 1, 4, 15.5, 7.8]],
  Perseids: [[-3, 10, 13.2, 205, 34.6, 2.4], [-2, 11, 6.7, 18, 17.7, 4.2], [-1, 12],
    [0, 13, 9.1, 522, 178.2, 7.8], [1, 14], [2, 15], [3, 16, 1.8, 39, 63.5, 10.2]],
};

export function profile(shower, metric, minHours) {
  if (!Object.hasOwn(showerData, shower) || !["rate", "zhr"].includes(metric) ||
      !(minHours >= 0 && minHours <= 100)) throw new Error("Choose a shower, a rate definition and a valid exposure filter.");
  const series = showerData[shower].map(([offset, date, hours, count, zhr, error]) => ({
    offset, date, hours, count, zhr, error, raw: hours ? count / hours : null,
    value: hours && hours >= minHours ? (metric === "zhr" ? zhr : count / hours) : null,
  }));
  const peak = series.find(r => r.offset === 0).value;
  return series.map(r => ({ ...r, fraction: r.value && peak ? r.value / peak : null }));
}

export function butterfly(data, from, to) {
  if (!(Number.isInteger(from) && Number.isInteger(to) && from >= 1874 && to <= 2016 && to >= from)) {
    throw new Error("Choose ordered calendar years within 1874–2016.");
  }
  const latitude = Array.from({ length: 50 }, (_, i) => Math.asin((i + 0.5) / 25 - 1) / rad);
  const rows = data.rotations.filter(r => +r[1].slice(0, 4) >= from && +r[1].slice(0, 4) <= to)
    .map(([rotation, date, ...areas]) => {
      const total = areas.reduce((sum, v) => sum + v, 0);
      const average = total ? areas.reduce((sum, v, i) => sum + v * Math.abs(latitude[i]), 0) / total : null;
      return { rotation, date, areas, total, average, time: Date.parse(date) };
    });
  return { rows, latitude, starts: data.cycleStarts.filter(([, date]) => +date.slice(0, 4) >= from && +date.slice(0, 4) <= to) };
}

// Haneda et al. (2020), Table 2. Heights above Byk-E (m), then ages (ka).
export const sections = [
  ["Yoro-Tabuchi", 1.07, 2.09, 772.96, 771.79],
  ["Yanagawa and Chiba", 0.35, 1.25, 773.75, 772.73],
  ["Chiba", 0.35, 1.85, 773.75, 772.06],
  ["TB2 core", 0.68, 1.23, 773.37, 772.76],
];

export function switchDuration(index, spacing, rate) {
  if (!Number.isInteger(index) || index < 0 || index >= sections.length || !(spacing > 0 && spacing <= 300) ||
      !(rate > 0 && rate <= 10)) throw new Error("Choose a section, sampling interval and accumulation rate.");
  const [site, start, end, older, younger] = sections[index];
  return { site, width: end - start, duration: older - younger, midpoint: (older + younger) / 2,
    apparent: (end - start) / rate, stepYears: 10 * spacing / rate, steps: 100 * (end - start) / spacing };
}

// Site declination east of north, inclination positive down. A centered dipole
// with magnetic colatitude p gives tan(I) = 2 cot(p).
export function virtualPole(lat, lon, declination, inclination) {
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && Math.abs(declination) <= 360 && Math.abs(inclination) <= 90)) {
    throw new Error("Check site coordinates and field direction.");
  }
  const d = declination * rad, i = inclination * rad, f = lat * rad;
  const p = Math.atan2(2 * Math.cos(i), Math.sin(i));
  const s = Math.sin(f) * Math.cos(p) + Math.cos(f) * Math.sin(p) * Math.cos(d);
  const latitude = Math.asin(clip(s)) / rad;
  const longitude = (lon + Math.atan2(Math.sin(p) * Math.sin(d),
    Math.cos(f) * Math.cos(p) - Math.sin(f) * Math.sin(p) * Math.cos(d)) / rad + 540) % 360 - 180;
  return { latitude, longitude: Math.abs(s) > 1 - 1e-12 ? null : longitude,
    classification: latitude > 45 ? "Normal" : latitude < -45 ? "Reversed" : "Intermediate" };
}
