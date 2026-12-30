import { midnight, dayMs, hourMs, location, horizontal, starOfDate } from "./site-time.js";
import { basis } from "./star-lab-model.js";

const radians = Math.PI / 180;
const epoch = 2440587.5;
const dot = (p, n) => p.x * n[0] + p.y * n[1] + p.z * n[2];

// HJD = JD + heliocentric Earth position projected along the source / c.
// Iterate because the position is evaluated at arrival. UTC-like input
// convention, suitable only for rough planning against these elements.
export function groundTime(A, hjd, n) {
  const initial = (hjd - epoch) * dayMs;
  let ms = initial;
  for (let i = 0; i < 3; i++) {
    ms = initial - dot(A.HelioVector("Earth", new Date(ms)), n) / A.C_AUDAY * dayMs;
  }
  return Math.round(ms);
}

export function findMinima(A, data, { date, zone, latitude, longitude, hour, duration, nights,
  minPeriod, maxPeriod, minDepth, altitude, darkness }) {
  const site = location(A, latitude, longitude, zone);
  const start = midnight(date, zone) + hour * hourMs;
  if (!(hour >= 0 && hour < 24 && duration > 0 && duration <= 24 && nights >= 1 &&
      nights <= 31 && Number.isInteger(nights) && minPeriod >= 0 && maxPeriod >= minPeriod &&
      minDepth >= 0 && altitude >= -90 && altitude <= 90 && +darkness >= -18 && +darkness <= 90)) {
    throw new Error("Check the interval, period, depth and visibility limits.");
  }
  const stop = start + (nights - 1) * dayMs + duration * hourMs;
  const events = [];
  for (const [star, ra, dec, depth, t0, period, fit] of data.stars) {
    if (period < minPeriod || period > maxPeriod || depth < minDepth) continue;
    const { n } = basis(ra, dec);
    const first = Math.ceil((start / dayMs + epoch - t0 - 0.01) / period);
    const last = Math.floor((stop / dayMs + epoch - t0 + 0.01) / period);
    for (let k = first; k <= last; k++) {
      const hjd = t0 + k * period;
      const ms = groundTime(A, hjd, n);
      if (ms < start || ms >= stop || (ms - start) % dayMs >= duration * hourMs) continue;
      const eq = starOfDate(A, ms, ra, dec);
      const height = A.Horizon(new Date(ms), site, eq.ra, eq.dec).altitude;
      const sun = horizontal(A, site, ms, "Sun").altitude;
      if (height >= altitude && sun <= +darkness) {
        events.push({ star, ms, height, sun, period, depth, hjd, k, fit });
      }
    }
  }
  return events.sort((a, b) => a.ms - b.ms);
}

// Selected 2026 almanac maximum, nominal cycle in days, BAA rise fraction.
export const variables = {
  "W And": ["2026-11-10", 395.9, 0.42],
  "R And": ["2026-05-29", 409.3, 0.38],
  "R Aqr": ["2026-11-29", 387, 0.42],
  "R Aql": ["2026-12-24", 279, 0.42],
  "Chi Cyg": ["2026-10-03", 408.1, 0.41],
  "U Ori": ["2026-05-15", 368.3, 0.38],
  "R Ser": ["2026-04-03", 356.4, 0.41],
};

export function predictedExtrema({ variable, recent, margin, drift }) {
  if (!Object.hasOwn(variables, variable) || !(margin >= 0 && margin <= 180 && drift >= 0 && drift <= 90)) {
    throw new Error("Select a variable and non-negative day allowances.");
  }
  const [published, period, rise] = variables[variable];
  const start = midnight(recent || published, 0);
  const rows = [];
  for (let i = 0; i < 5; i++) {
    const phase = Math.floor(i / 2) + (i % 2 ? 1 - rise : 0);
    const ms = start + Math.round(phase * period) * dayMs;
    const spread = Math.ceil(margin + phase * drift) * dayMs;
    rows.push({ type: i % 2 ? "Minimum" : "Maximum", ms,
      source: i ? "Calculated" : recent ? "Entered" : "Almanac", early: ms - spread, late: ms + spread });
  }
  return { published, period, rise, rows };
}

export function arrival(A, t, site, n, period) {
  const earth = A.BaryState("Earth", new Date(t));
  const telescope = A.ObserverState(new Date(t), site, false);
  const light = p => dot(p, n) / A.C_AUDAY * 86400;
  const radial = p => dot({ x: p.vx, y: p.vy, z: p.vz }, n) / A.C_AUDAY;
  const orbit = light(earth), daily = light(telescope);
  return { t, orbit, daily, offset: orbit + daily,
    orbitalPeriod: period * (1 - radial(earth)), apparent: period * (1 - radial(earth) - radial(telescope)) };
}

export function pulsar(A, { year, siteLat, siteLon, ra, dec, milliseconds }) {
  if (!(Number.isInteger(year) && year >= 1900 && year <= 2100 && ra >= 0 && ra <= 360 &&
      Math.abs(dec) <= 90 && milliseconds >= 0.1 && milliseconds <= 10000)) throw new Error("Check the year, direction and period.");
  const site = location(A, siteLat, siteLon, 0);
  const { n } = basis(ra, dec);
  const rows = [];
  for (let t = Date.UTC(year, 0, 1); t <= Date.UTC(year + 1, 0, 1); t += dayMs) {
    rows.push(arrival(A, t, site, n, milliseconds));
  }
  return rows;
}

// Superior and inferior conjunction use opposite signs. Here omega is for
// the planet's orbit and the +Rp criterion allows grazing transits.
export function transitChance({ rStar, rPlanet, axis, eccentricity, omega, inclination }) {
  const sum = (695700 * rStar + 71492 * rPlanet) / 149597870.7;
  if (!(rStar > 0 && rPlanet > 0 && axis > 0 && eccentricity >= 0 && eccentricity < 1 &&
      Math.abs(omega) <= 360 && inclination >= 0 && inclination <= 180)) throw new Error("Check orbital elements and radii.");
  if (axis * (1 - eccentricity) <= sum) throw new Error("The bodies would touch or overlap at periastron.");
  const circular = sum / axis;
  const probability = circular * (1 + eccentricity * Math.sin(omega * radians)) / (1 - eccentricity ** 2);
  const threshold = Math.acos(probability) / radians;
  return { circular, probability, threshold, transit: Math.abs(Math.cos(inclination * radians)) < probability };
}
