import { dayMs, delta, wrap, starOfDate } from "./site-time.js";
import { gal, angles, starPosition } from "./star-lab-model.js";
import { poles, rotate, times } from "./orientation-model.js";

const rad = Math.PI / 180;
const clamp = x => Math.min(1, Math.max(-1, x));
export const worlds = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

// Follow the geometric Sun to the next return to the starting J2000 ecliptic
// longitude. A nominal period is used only to size the time step.
export function sunPath(A, world, start, steps = 8192) {
  if (!worlds.includes(world) || !Number.isInteger(start) || start < 1900 || start > 2035 ||
      !Number.isInteger(steps) || steps < 720 || steps > 65536) throw new Error("Choose a planet and a start year in 1900–2035.");
  const initial = Date.UTC(start, 0, 1);
  const step = dayMs * A.PlanetOrbitalPeriod(world) / steps;
  const matrix = A.Rotation_EQJ_ECL();
  function position(ms) {
    const p = A.HelioVector(world, new Date(ms));
    const s = new A.Vector(-p.x, -p.y, -p.z, p.t);
    const { ra, dec } = A.EquatorFromVector(s);
    const { name, symbol } = A.Constellation(ra, dec);
    const e = A.SphereFromVector(A.RotateVector(matrix, s));
    return { ms, lon: e.lon, lat: e.lat, name, symbol };
  }
  function boundary(a, b, passed) {
    while (b.ms - a.ms > 1000) {
      const mid = position((a.ms + b.ms) / 2);
      if (passed(mid)) b = mid;
      else a = mid;
    }
    return b;
  }
  const first = position(initial), runs = [{ ...first }], points = [first];
  let prev = first, arc = 0;
  for (let i = 1; i <= 1.05 * steps; i++) {
    let next = position(initial + i * step);
    arc += delta(next.lon, prev.lon);
    const last = arc >= 360;
    if (last) next = boundary(prev, next, p => delta(p.lon, first.lon) >= 0);
    if (next.symbol !== prev.symbol) {
      const change = boundary(prev, next, p => p.symbol !== prev.symbol);
      runs.at(-1).end = change.ms;
      runs.push(change);
    }
    if (last || i % 8 === 0) points.push(next);
    if (last) {
      runs.at(-1).end = next.ms;
      const names = [...new Set(runs.map(r => r.name))];
      return { world, runs, names, points, days: (next.ms - initial) / dayMs };
    }
    prev = next;
  }
  throw new Error("Could not bracket a complete turn.");
}

export function constellationTracks(A, { start }) {
  return worlds.map(world => sunPath(A, world, start));
}

// A geometric horizon test in the mean frame of each epoch. The opposite
// hour-angle branch gives the setting direction.
function crossing(latitude, declination, height) {
  const f = latitude * rad, d = declination * rad, h = height * rad;
  const c = (Math.sin(h) - Math.sin(f) * Math.sin(d)) / (Math.cos(f) * Math.cos(d));
  if (Math.abs(c) > 1) return null;
  const cosAz = (Math.sin(d) - Math.sin(f) * Math.sin(h)) / (Math.cos(f) * Math.cos(h));
  return { az: Math.acos(clamp(cosAz)) / rad, hour: -Math.acos(clamp(c)) / rad };
}

export function alignments(wasm, o, stars, { star, latitude, azimuth, width, horizon, uncertainty, season }) {
  if (!Object.hasOwn(stars.stars, star) || !(Math.abs(latitude) <= 77 && azimuth >= 0 && azimuth <= 180 &&
      width >= 0 && width <= 20 && horizon >= -2 && horizon <= 30 && uncertainty >= 0 && uncertainty <= 5) ||
      !["June", "December"].includes(season)) throw new Error("Choose a supported star, latitude, eastward bearing and horizon.");
  const target = stars.stars[star];
  const f = latitude * rad;
  const sign = season === "June" ? 1 : -1;
  return times(o).filter(year => year >= -6000 && year <= 2000).map(epoch => {
    const v = starPosition(wasm, target, epoch - stars.epoch).n;
    const { ra, dec } = angles(rotate(stars.rotations[epoch], v));
    const c = crossing(latitude, dec, horizon);
    const rise = c?.az ?? null;
    const variants = [horizon - uncertainty, horizon + uncertainty].map(h => crossing(latitude, dec, h)?.az ?? null);
    const bounds = [rise, ...variants].filter(v => v != null);
    const sol = crossing(latitude, sign * poles(o, stars, epoch).tilt, 0);
    let atSun = null, atAz = null;
    if (sol) {
      const hour = (sign * 90 + sol.hour - ra) * rad, d = dec * rad;
      atSun = Math.asin(clamp(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(hour))) / rad;
      atAz = wrap(Math.atan2(-Math.cos(d) * Math.sin(hour),
        Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(hour)) / rad);
    }
    return { epoch, rise, variants, atSun, atAz, sunAz: sol?.az ?? null,
      match: rise != null && Math.abs(rise - azimuth) <= width,
      possible: bounds.some(b => Math.abs(b - azimuth) <= width) };
  });
}

const floor = Math.floor;
const calendars = ["Julian", "Gregorian", "Reform1582"];
function checkRule(rule) {
  if (!calendars.includes(rule)) throw new Error("Choose a calendar rule.");
}

export function jdn(year, month, day, rule) {
  checkRule(rule);
  if (![year, month, day].every(Number.isInteger) || year < -4712 || year > 10000 || month < 1 || month > 12) {
    throw new Error("Choose a whole astronomical year and month in range.");
  }
  const label = (year * 100 + month) * 100 + day;
  if (rule === "Reform1582" && label >= 15821005 && label <= 15821014) throw new Error("October 5–14 are skipped under this reform rule.");
  const gregorian = rule === "Gregorian" || (rule === "Reform1582" && label >= 15821015);
  const leap = year % 4 === 0 && (!gregorian || year % 100 !== 0 || year % 400 === 0);
  if (day < 1 || day > [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]) {
    throw new Error("This calendar has no such day.");
  }
  const a = floor((14 - month) / 12), y = year + 4800 - a, m = month + 12 * a - 3;
  return day + floor((153 * m + 2) / 5) + 365 * y + floor(y / 4) +
    (gregorian ? -floor(y / 100) + floor(y / 400) - 32045 : -32083);
}

export function fromJdn(number, rule) {
  checkRule(rule);
  if (!Number.isSafeInteger(number)) throw new Error("Expected a whole Julian day number.");
  const gregorian = rule === "Gregorian" || (rule === "Reform1582" && number >= 2299161);
  const a = number + 32044, b = gregorian ? floor((4 * a + 3) / 146097) : 0;
  const c = gregorian ? a - floor(146097 * b / 4) : number + 32082;
  const d = floor((4 * c + 3) / 1461), e = c - floor(1461 * d / 4), m = floor((5 * e + 2) / 153);
  return { year: 100 * b + d - 4800 + floor(m / 10), month: m + 3 - 12 * floor(m / 10),
    day: e - floor((153 * m + 2) / 5) + 1 };
}

const metadata = { schema: "cadence-calendar-v1", yearNumbering: "astronomical (0 = 1 BCE)",
  timeScale: "UT1", epoch: "JD 0 = -4712-01-01 Julian 12:00 UT1" };
export function record({ year, month, day, hour, minute, zone, rule }) {
  const minutesEast = zone * 60;
  if (![hour, minute, minutesEast].every(Number.isInteger) || hour < 0 || hour >= 24 ||
      minute < 0 || minute >= 60 || zone < -12 || zone > 14) throw new Error("Check the local clock and offset.");
  const julianDate = jdn(year, month, day, rule) - 0.5 + (hour * 60 + minute - minutesEast) / 1440;
  return { ...metadata, rule, year, month, day, hour, minute, minutesEast, julianDate };
}

export function decode(r) {
  if (!r || Object.entries(metadata).some(([k, v]) => r[k] !== v) || !Number.isFinite(r.julianDate) ||
      !Number.isInteger(r.minutesEast)) throw new Error("Check the schema, epoch, time scale, offset and year numbering.");
  const zone = r.minutesEast / 60;
  const m = Math.round((r.julianDate + 0.5) * 1440) + r.minutesEast;
  const num = floor(m / 1440), clock = m - num * 1440;
  const fields = { ...fromJdn(num, r.rule), hour: floor(clock / 60), minute: clock % 60, zone, rule: r.rule };
  const out = record(fields);
  if (Object.entries(out).some(([k, v]) => r[k] !== v)) throw new Error("Date and Julian date do not round-trip.");
  return fields;
}

// The Galactic equator is a great circle perpendicular to the pole. Its
// intersections with a geometric horizon are a quarter turn from pole azimuth.
export function skyInstant(A, jd, latitude, longitude) {
  const t = A.MakeTime(jd - 2451545);
  const pole = angles(gal[2]), eq = starOfDate(A, t.date.getTime(), pole.ra, pole.dec);
  const p = A.Horizon(t, new A.Observer(latitude, longitude, 0), eq.ra, eq.dec);
  return { jd, lst: wrap(15 * A.SiderealTime(t) + longitude),
    az: Math.abs(p.altitude) > 89.9999 ? null : (p.azimuth + 90) % 180 };
}

export function reform(A, { month, day, hour, minute, zone, lat, lon, elapsed }) {
  if (!(Math.abs(lat) <= 89 && Math.abs(lon) <= 180 && Number.isInteger(elapsed) && elapsed >= 1 && elapsed <= 730)) {
    throw new Error("Use a nonpolar site and 1 to 730 elapsed days.");
  }
  const entry = (year, rule) => record({ year, month, day, hour, minute, zone, rule }).julianDate;
  const first = entry(1582, "Reform1582");
  const samples = [first, entry(1583, "Reform1582"), first + elapsed, entry(1582, "Gregorian"), entry(1583, "Gregorian")];
  return samples.map(jd => ({ ...skyInstant(A, jd, lat, lon), days: Math.round(jd - first),
    label: fromJdn(Math.round(jd + zone / 24), "Reform1582") }));
}
