import { midnight, localStamp, dayMs, hourMs, horizontal, location, crossings } from "./site-time.js";
import { firstAt, above, duration, union } from "./sky-intervals.js";
import { planets } from "./night-sky-model.js";

// Pair an angular twilight crossing only with the same solar descent/ascent.
export function twilight(A, v) {
  const site = location(A, v.sunLat, v.sunLon, v.sunZone);
  const base = midnight(v.sunDay, v.sunZone);
  const dir = v.edge === "Morning" ? 1 : -1;
  function compare(start) {
    const day = localStamp(start, v.sunZone).slice(0, 10);
    const edge = crossings(A, "Sun", site, start, start + dayMs).find(e => e.direction === dir);
    const center = firstAt(A, "Sun", site, start, start + dayMs, dir, 0);
    if (!edge) return { day, center };
    const fixed = edge.ms - dir * v.wait * 60000;
    const altitude = horizontal(A, site, fixed, "Sun").altitude;
    const limit = A.SearchHourAngle("Sun", site, 12, new Date(edge.ms), -dir).time.date.getTime();
    const t = A.SearchAltitude("Sun", site, dir, new Date(edge.ms), (limit - edge.ms) / dayMs, -v.angle);
    const angular = t && (t.date - edge.ms) * -dir >= 0 && (limit - t.date) * -dir >= 0 ?
      t.date.getTime() : null;
    return { day, edge, center, fixed, altitude, angular, limit,
      offset: angular === null ? null : (angular - edge.ms) / 60000 * -dir };
  }
  const transit = A.SearchHourAngle("Sun", site, 0, new Date(base)).time.date.getTime();
  const noon = transit < base + dayMs ? horizontal(A, site, transit, "Sun") : null;
  const months = Array.from({ length: 12 }, (_, m) => {
    const d = new Date(base + v.sunZone * hourMs), n = d.getUTCDate();
    d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m + 1, 0);
    d.setUTCDate(Math.min(d.getUTCDate(), n));
    return compare(d.getTime() - v.sunZone * hourMs);
  });
  return { months, noon };
}

export function emptyNights(A, v) {
  const site = location(A, v.nLat, v.nLon, v.nZone);
  const base = midnight(v.nStart, v.nZone);
  const bodies = planets.slice(0, v.group === "Five" ? 5 : 7);
  if (!Number.isInteger(v.nDays) || v.nDays < 1 || v.nDays > 366) throw new Error("Choose 1–366 dates.");
  const rows = [];
  for (let j = 0; j < v.nDays; j++) {
    const start = base + dayMs * j;
    const day = localStamp(start, v.nZone).slice(0, 10);
    const dusk = firstAt(A, "Sun", site, start, start + dayMs, -1, -v.dark);
    const dawn = dusk == null ? null : firstAt(A, "Sun", site, dusk, dusk + dayMs, 1, -v.dark);
    if (dawn === null) {
      rows.push({ day, dusk, dawn, reason: dusk === null ? "No dusk" : "No dawn within 24 h" });
      continue;
    }
    const parts = bodies.map(body => ({ body, times: above(A, body, site, dusk, dawn, v.floor) }));
    const windows = union(parts.flatMap(p => p.times));
    rows.push({ day, dusk, dawn, windows, parts, minutes: duration(windows) / 60000 });
  }
  return { rows, bodies };
}

const rad = Math.PI / 180;
const flux = mag => 10 ** ((26.33 - mag) / 2.5);
const mag = nL => 26.33 - 2.5 * Math.log10(nL);
const air = alt => (1 - .96 * Math.cos(alt * rad) ** 2) ** -.5;
function angle(a, b, az) {
  const dot = Math.sin(a * rad) * Math.sin(b * rad) + Math.cos(a * rad) * Math.cos(b * rad) * Math.cos(az * rad);
  return Math.acos(Math.min(1, Math.max(-1, dot))) / rad;
}
// Crumey (2014), eqs 25, 28, limiting point-source increment B R.
// The chosen field factor is referenced to the zenith at extinction 0.15.
export function visualLimit(mu, factor, extinction) {
  const B = 2.54e-6 * (3600 / rad) ** 2 * 10 ** (-.4 * mu);
  const x = B ** -.25;
  const R = (Math.sqrt(5.949e-8 * x ** 2 - 2.389e-7 * x + 2.459e-7) + 4.120e-4 * x - 4.225e-4) ** 2;
  return -2.5 * Math.log10(B * R * factor / 2.54e-6) - (extinction - .15);
}
export function brightness(v) {
  const { depression, altitude, az, moonAlt, moonAz, extinction, background, factor } = v;
  if (depression < 5 || depression > 15 || altitude < 50 || altitude > 90) {
    throw new Error("Use solar depression 5–15° and patch altitude 50–90° for the Paranal fit.");
  }
  const phase = 180 - angle(-depression, moonAlt, moonAz);
  const rho = angle(altitude, moonAlt, az - moonAz);
  const useMoon = v.lunar === "Include";
  if (useMoon && (rho < 10 || phase < 10 || phase > 150)) {
    throw new Error("Choose a patch at least 10° from the Moon and a phase angle of 10–150°, or exclude moonlight.");
  }
  // Patat et al. 2006, Table 1 includes their dark sky. Replace the adopted
  // reference with the user's own dark background only once, in linear units.
  const d = depression - 5;
  const reference = 11.84 + 1.518 * d - .057 * d ** 2;
  const sky = flux(background), twilight = Math.max(0, flux(reference) - flux(21.6));
  const f = 10 ** 5.36 * (1.06 + Math.cos(rho * rad) ** 2) + 10 ** (6.15 - rho / 40);
  const I = 10 ** (-.4 * (3.84 + .026 * phase + 4e-9 * phase ** 4));
  function calculate(k) {
    const x = air(altitude);
    const moon = useMoon ? f * I * 10 ** (-.4 * k * air(moonAlt)) * (1 - 10 ** (-.4 * k * x)) : 0;
    const total = mag(sky + twilight + moon);
    return { k, moon, sky, twilight, total, limit: visualLimit(total, factor, k * x) };
  }
  const middle = calculate(extinction);
  return { ...middle, reference, phase, rho, sunGap: angle(-depression, altitude, az),
    observed: Number.isFinite(v.measured) ? v.measured - middle.total : null,
    trials: [calculate(extinction / 2), middle, calculate(extinction * 2)] };
}
