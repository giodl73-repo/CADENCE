import { dayMs, hourMs, horizontal, location, minimize } from "./site-time.js";
import { above, duration } from "./sky-intervals.js";
import { root } from "./angle-events.js";
import { planets } from "./night-sky-model.js";

// JPL equatorial radii, IAU nominal solar radius, spherical mean Earth
// and Moon. Contact geometry treats every disk as circular.
const radius = { Mercury: 2440.53, Venus: 6051.8, Mars: 3396.19, Jupiter: 71492, Saturn: 60268,
  Uranus: 25559, Neptune: 24764, Sun: 695700, Moon: 1737.4 };
const rad = Math.PI / 180;
const range = (a, b) => {
  if (!(Number.isInteger(a) && Number.isInteger(b) && a <= b && a >= 1601 && b <= 2300))
    throw new Error("Use ordered years from 1601 through 2300.");
  return [Date.UTC(a, 0, 1), Date.UTC(b + 1, 0, 1)];
};
const bodies = key => key === "All" ? planets : [key];
const epoch = t => new Date(Math.round(t));
function disk(A, body, ms, site) {
  const t = epoch(ms);
  const vec = site ? A.Equator(body, t, site, false, true).vec : A.GeoVector(body, t, true);
  const km = vec.Length() * A.KM_PER_AU;
  return { vec, km, r: Math.asin((radius[body] || 0) / km) / rad };
}
export function clearance(A, body, t, site = null) {
  const p = disk(A, body, t, site), s = disk(A, "Sun", t, site);
  const angle = A.AngleBetween(p.vec, s.vec);
  return { separation: angle, outer: angle - p.r - s.r, inner: angle + p.r - s.r,
    behind: p.km > s.km, planetRadius: p.r, sunRadius: s.r };
}

function windowOf(offset, middle, span) {
  if (offset(middle) > 0) return null;
  return [Math.round(root(offset, middle - span, middle)), Math.round(root(offset, middle, middle + span))];
}
export function intersection(first, second) {
  if (!first || !second) return null;
  const lo = Math.max(first[0], second[0]), hi = Math.min(first[1], second[1]);
  return lo < hi ? [lo, hi] : null;
}

export function behindSun(A, v) {
  const [start, end] = range(v.hideFrom, v.hideTo);
  const events = [], nearest = [];
  let checked = 0;
  for (const body of bodies(v.hidePlanet)) {
    let closest;
    for (let t = start - 20 * dayMs; t < end + 20 * dayMs;) {
      // The 180° heliocentric alignment is the far side for every planet.
      const align = A.SearchRelativeLongitude(body, 180, epoch(t)).date.getTime();
      t = align + 40 * dayMs;
      if (align > end + 20 * dayMs) break;
      const span = 16 * dayMs;
      const get = ms => clearance(A, body, ms);
      const peak = minimize(ms => get(ms).outer, align - span, align + span);
      if (peak < start || peak >= end) continue;
      const p = get(peak);
      if (!p.behind) continue;
      checked++;
      const item = { body, peak, ...p };
      if (!closest || item.outer < closest.outer) closest = item;
      if (p.outer > 0) continue;
      const outer = windowOf(ms => get(ms).outer, peak, span);
      const best = minimize(ms => get(ms).inner, ...outer, 100);
      const inner = windowOf(ms => get(ms).inner, best, span);
      events.push({ ...item, outerWindow: outer, innerWindow: inner, kind: inner ? "Full" : "Partial only" });
    }
    if (closest) nearest.push(closest);
  }
  events.sort((a, b) => a.peak - b.peak);
  return { events, checked, nearest };
}

// Maximum signed umbral clearance anywhere on a spherical Earth. Let z
// point away from the Sun, b be the axis miss distance, k = sin(cone angle).
// The closest transverse radius at slice z is sqrt(R²-z²). The optimum
// on the sunward side is on-axis or at z = -R k for an off-axis contact.
function shadowMargin(A, ms, body) {
  const m = disk(A, body, ms).vec, s = disk(A, "Sun", ms).vec;
  const v = [m.x, m.y, m.z].map(x => x * A.KM_PER_AU);
  const axis = [m.x - s.x, m.y - s.y, m.z - s.z];
  const length = Math.hypot(...axis);
  const u = axis.map(x => x / length);
  const center = -v.reduce((sum, x, i) => sum + x * u[i], 0);
  if (center <= 0) return -1e9;
  const b = Math.hypot(...v.map((x, i) => x + center * u[i]));
  // A shrinking umbra for lunar totality, an expanding penumbra
  // for the first and last external contact of a Mercury transit.
  const k = ((body === "Moon" ? radius.Sun : -radius.Sun) - radius[body]) / (length * A.KM_PER_AU);
  const R = 6371;
  const z = -Math.sign(k) * Math.max(R * Math.abs(k), Math.sqrt(Math.max(0, R * R - b * b)));
  const lateral = Math.abs(b - Math.sqrt(Math.max(0, R * R - z * z)));
  return (radius[body] - k * (center + z)) / Math.sqrt(1 - k * k) - lateral;
}

export function globalTotal(A, peak) {
  const get = t => -shadowMargin(A, t, "Moon");
  const best = minimize(get, peak - 3 * hourMs, peak + 3 * hourMs);
  return windowOf(get, best, 5 * hourMs);
}
export function localOverlap(A, site, span) {
  if (!span) return [];
  let segment = span;
  for (const body of ["Moon", "Mercury"]) {
    const offset = t => {
      const d = clearance(A, body, t, site);
      return body === "Mercury" ? d.outer : d.separation + d.sunRadius - d.planetRadius;
    };
    const best = minimize(offset, ...segment, 200);
    const event = windowOf(offset, best, body === "Moon" ? 5 * hourMs : 12 * hourMs);
    segment = intersection(segment, event);
    if (!segment) return [];
  }
  return above(A, "Sun", site, ...segment, 0);
}
export function transitOverlap(A, v) {
  const [start, end] = range(v.crossFrom, v.crossTo);
  const site = location(A, v.crossLat, v.crossLon, 0);
  const transits = [], totals = [];
  const millis = t => t.date.getTime();
  for (let t = start - 5 * dayMs; t < end + 5 * dayMs;) {
    const conjunction = millis(A.SearchRelativeLongitude("Mercury", 0, epoch(t)));
    t = conjunction + 40 * dayMs;
    if (conjunction >= end + 5 * dayMs) break;
    if (A.AngleFromSun("Mercury", epoch(conjunction)) > 1) continue;
    const offset = ms => -shadowMargin(A, ms, "Mercury");
    const peak = minimize(offset, conjunction - 2 * dayMs, conjunction + 2 * dayMs);
    if (peak < start || peak >= end || offset(peak) > 0) continue;
    const span = windowOf(offset, peak, 12 * hourMs);
    const geocenter = windowOf(ms => clearance(A, "Mercury", ms).outer, peak, 12 * hourMs);
    transits.push({ peak, span, geocenter });
  }
  for (let t = start - dayMs; t < end;) {
    const event = A.SearchGlobalSolarEclipse(epoch(t)), peak = millis(event.peak);
    if (peak >= end) break;
    t = peak + 10 * dayMs;
    if (peak < start || event.kind === "partial") continue;
    // Check annular candidates too. A hybrid event can have a total phase.
    const span = globalTotal(A, peak);
    if (span) totals.push({ peak, span });
  }
  const pairs = transits.map(t => {
    let best = null;
    for (const eclipse of totals) {
      const gap = Math.max(0, eclipse.span[0] - t.span[1], t.span[0] - eclipse.span[1]);
      if (best && best.gap <= gap) continue;
      const overlap = intersection(t.span, eclipse.span);
      best = { eclipse, gap, overlap, local: localOverlap(A, site, overlap) };
    }
    return { ...t, ...best };
  });
  return { pairs, count: totals.length, shared: pairs.filter(r => r.overlap).length,
    visible: pairs.filter(r => r.local && duration(r.local) > 0).length };
}

// ESA Hipparcos I/239 HIP 21421 at J1991.25. Linear space motion in
// ICRS with a SIMBAD radial velocity. Astronomy Engine adds observer
// displacement and aberration from the updated barycentric direction.
export function aldebaran(year) {
  const a = 68.98000195 * rad, d = 16.50976164 * rad, mas = rad / 3600000;
  const base = [Math.cos(a) * Math.cos(d), Math.sin(a) * Math.cos(d), Math.sin(d)];
  const east = [-Math.sin(a), Math.cos(a), 0];
  const north = [-Math.cos(a) * Math.sin(d), -Math.sin(a) * Math.sin(d), Math.cos(d)];
  const dist = 1 / (50.09 * mas); // AU
  const auYear = 54.398 * 31557600 / 149597870.7;
  const p = base.map((u, i) => dist * u + (year - 1991.25) *
    (auYear * u + dist * mas * (62.78 * east[i] - 189.36 * north[i])));
  return { ra: Math.atan2(p[1], p[0]) / (15 * rad), dec: Math.asin(p[2] / Math.hypot(...p)) / rad,
    ly: Math.hypot(...p) / 63241.077 };
}
export function starGap(A, body, ms, site) {
  const { ra, dec, ly } = aldebaran(2000 + (ms - Date.UTC(2000, 0, 1, 12)) / (365.25 * dayMs));
  A.DefineStar("Star8", ra, dec, ly);
  const star = disk(A, "Star8", ms, site), p = disk(A, body, ms, site);
  return (A.AngleBetween(p.vec, star.vec) - p.r) * 3600;
}

export function redStar(A, v) {
  const [start, end] = range(v.starFrom, v.starTo);
  const site = location(A, v.starLat, v.starLon, 0);
  const results = [], events = [];
  for (const body of bodies(v.starPlanet)) {
    // Bracket with simultaneous geometric vectors, then refine promising
    // minima with light time, aberration, proper motion and parallax.
    const step = ({ Mercury: 2, Venus: 3, Mars: 4, Jupiter: 7, Saturn: 8, Uranus: 9, Neptune: 9 })[body] * dayMs;
    const a0 = 68.98016 * rad, d0 = 16.5093 * rad;
    const x = Math.cos(a0) * Math.cos(d0), y = Math.sin(a0) * Math.cos(d0), z = Math.sin(d0);
    const rough = t => {
      const time = A.MakeTime(epoch(t));
      const e = A.HelioVector("Earth", time), p = A.HelioVector(body, time);
      const i = p.x - e.x, j = p.y - e.y, k = p.z - e.z;
      const cosine = (i * x + j * y + k * z) / Math.hypot(i, j, k);
      return 3600 / rad * Math.acos(Math.min(1, Math.max(-1, cosine)));
    };
    const geo = t => starGap(A, body, t, null);
    const local = t => starGap(A, body, t, site);
    let best = null, checks = 0;
    function check(t) {
      checks++;
      // Leave 0.25° for the geometric screen's omitted corrections.
      if (best && rough(t) > Math.max(0, best.margin) + 900) return;
      const window = 1.5 * dayMs;
      const lo = Math.max(start, t - window), hi = Math.min(end - 1, t + window);
      const dt = 3 * hourMs;
      let peak = lo, margin = local(lo);
      for (let s = lo; s < hi; s += dt) {
        const x = Math.min(hi, s + dt), next = local(x);
        if (next < margin) { peak = x; margin = next; }
      }
      const m = minimize(local, Math.max(lo, peak - dt), Math.min(hi, peak + dt), 200);
      if (local(m) < margin) { peak = m; margin = local(m); }
      const entry = { body, peak, margin, geocentric: geo(peak),
        altitude: horizontal(A, site, peak, body).altitude, sun: horizontal(A, site, peak, "Sun").altitude };
      if (!best || margin < best.margin) best = entry;
      if (margin <= 0 && !events.some(e => e.body === body && Math.abs(e.peak - peak) < hourMs))
        events.push(entry);
    }
    let a = Infinity, b = rough(start);
    const candidates = [start, end - 1];
    for (let t = start; t < end; t += step) {
      const c = t + step >= end ? Infinity : rough(t + step);
      if (b <= a && b <= c) {
        const x = minimize(rough, Math.max(start, t - step), Math.min(end - 1, t + step), 600000);
        candidates.push(x);
      }
      a = b; b = c;
    }
    const ranked = candidates.map(t => [t, rough(t)]).sort((a, b) => a[1] - b[1]);
    for (const [t] of ranked) check(t);
    results.push({ ...best, checks });
  }
  results.sort((a, b) => a.margin - b.margin);
  events.sort((a, b) => a.peak - b.peak);
  return { results, events };
}

export const chord = (radius, miss, speed) => miss >= radius ? 0 :
  2 * Math.sqrt((radius - miss) * (radius + miss)) / speed;
export function comet(data, v) {
  if (!(v.nucleus > 0 && v.nucleus < v.coma && v.coma <= data.maxRadiusKm && v.mag <= 10 &&
    v.seconds >= 0)) throw new Error("Check the two radii, magnitude and minimum duration.");
  const bright = data.rows.filter(r => r[1] <= v.mag);
  const observable = bright.filter(r => r[5] >= v.cometAlt && r[6] <= -v.sunBelow);
  const rows = observable.map(([hip, mag, date, km, speed, altitude, sun]) => ({
    hip, mag, date, km, speed, altitude, sun, nucleus: chord(v.nucleus, km, speed), coma: chord(v.coma, km, speed)
  })).sort((a, b) => a.km - b.km);
  const hits = (items, key) => items.filter(r => r[key] > 0 && r[key] >= v.seconds).length;
  const groups = [6, 8, 10].map((max, i) => {
    const subset = rows.filter(r => r.mag <= max && r.mag > [-Infinity, 6, 8][i]);
    return { labels: ["V ≤ 6", "6 < V ≤ 8", "8 < V ≤ 10"][i], count: subset.length,
      solid: hits(subset, "nucleus"), coma: hits(subset, "coma") };
  });
  return { rows, groups, bright: bright.length, solid: hits(rows, "nucleus"), coma: hits(rows, "coma") };
}

// Area shared by disks of radii 1 and r with center separation x, as
// a fraction of the unit disk. Uniform surface brightness.
export function blocked(x, r) {
  x = Math.abs(x);
  if (x >= 1 + r) return 0;
  if (x <= Math.abs(1 - r)) return Math.min(1, r * r);
  const segment = u => Math.acos(Math.min(1, Math.max(-1, u)));
  const a = segment((x * x + 1 - r * r) / (2 * x));
  const b = segment((x * x + r * r - 1) / (2 * x * r));
  return (a + b * r * r - x * Math.sin(a)) / Math.PI;
}
export function centralTransit(A, body, area, baseline, steps = 4096) {
  const transit = A.SearchTransit(body, new Date("2012-01-01T00:00:00Z"));
  const peak = transit.peak.date.getTime();
  const sun = disk(A, "Sun", peak), planet = disk(A, body, peak);
  function offset(ms) {
    const p = disk(A, body, ms).vec, s = disk(A, "Sun", ms).vec;
    return ["x", "y", "z"].map(k => p[k] / p.Length() - s[k] / s.Length());
  }
  const lo = offset(peak - 30000), hi = offset(peak + 30000);
  const speed = Math.hypot(...lo.map((x, i) => hi[i] - x)) / 60;
  const ratio = planet.r / sun.r;
  const seconds = 2 * (planet.r + sun.r) * rad / speed;
  const parallax = baseline * (1 / planet.km - 1 / sun.km);
  let lost = 0;
  const curve = [];
  for (let i = 0; i <= steps; i++) {
    const fraction = blocked((2 * i / steps - 1) * (1 + ratio), ratio);
    if (i % 8 === 0) curve.push([i * seconds / steps / 3600, 1e6 * fraction]);
    lost += fraction * seconds / steps * (i === 0 || i === steps ? .5 : 1);
  }
  const flux = 1361 * (A.KM_PER_AU / sun.km) ** 2;
  return { body, peak, seconds, speed: speed / rad * 3600, ratio, lost, flux, joules: area * flux * lost,
    earth: Math.PI * (6371000 ** 2) * flux * lost, arcsec: parallax / rad * 3600,
    timeShift: parallax / speed, curve };
}

export function globeState(track, minutes) {
  const [east, north] = track.offsets[72 + minutes / 5];
  const separation = Math.hypot(east, north);
  const [jMin, jMax] = track.jupiter, [sMin, sMax] = track.saturn;
  let label;
  if (separation < jMin - sMax) label = "Saturn’s globe is hidden";
  else if (separation > jMax + sMax) label = "The globes are separate";
  else if (jMax - sMin < separation && separation < jMin + sMin) label = "The globes partially overlap";
  else label = "Contact depends on projected shape";
  return { east, north, separation, label };
}
