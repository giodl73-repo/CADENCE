import { crossings, dayMs, delta, horizontal, hourMs, localStamp, location, midnight, wrap } from "./site-time.js";
import { above, duration } from "./sky-intervals.js";
import { angleEvents, root } from "./angle-events.js";

const minute = 60000;
const rad = Math.PI / 180;
const observer = (A, v, k) => location(A, v[k + "Lat"], v[k + "Lon"], v[k + "Zone"]);

export function lunarDays(A, v) {
  const site = observer(A, v, "pair"), start = midnight(v.pairDate, v.pairZone);
  const days = Array.from({ length: v.pairDays }, (_, i) => ({
    day: localStamp(start + dayMs * i, v.pairZone).slice(0, 10), Sun: [], Moon: []
  }));
  for (const body of ["Sun", "Moon"]) {
    for (const event of crossings(A, body, site, start, start + v.pairDays * dayMs)) {
      days[Math.floor((event.ms - start) / dayMs)][body].push(event);
    }
  }
  const matches = [];
  let missing = 0;
  for (const row of days) {
    const [sunrise, sunset, moonrise, moonset] = ["Sun", "Moon"].flatMap(body =>
      [1, -1].map(direction => row[body].filter(e => e.direction === direction).map(e => e.ms)));
    if (![sunrise, sunset, moonrise, moonset].every(list => list.length)) missing++;
    for (const a of moonrise) for (const b of sunrise) for (const c of sunset) for (const d of moonset) {
      if (a < b && b < c && c < d) {
        const mid = new Date((b + c) / 2);
        matches.push({ day: row.day, times: [a, b, c, d], fraction: A.Illumination("Moon", mid).phase_fraction,
          lead: (b - a) / minute, lag: (d - c) / minute });
      }
    }
  }
  return { matches, missing, days };
}

export function totality(A, v) {
  const site = observer(A, v, "ecl"), start = midnight(v.eclDate, v.eclZone);
  const end = start + v.eclYears * 365.25 * dayMs;
  const result = [];
  for (let e = A.SearchLunarEclipse(new Date(start - dayMs)); ; e = A.NextLunarEclipse(e.peak)) {
    const peak = e.peak.date.getTime(), begin = peak - e.sd_total * minute, finish = peak + e.sd_total * minute;
    if (begin >= end) break;
    if (e.kind !== "total" || finish <= start) continue;
    const intervals = above(A, "Moon", site, Math.max(start, begin), Math.min(end, finish), v.eclFloor);
    const contacts = [["P1", -e.sd_penum], ["U1", -e.sd_partial], ["U2", -e.sd_total], ["Max", 0],
      ["U3", e.sd_total], ["U4", e.sd_partial], ["P4", e.sd_penum]].map(([name, offset]) => {
      const t = Math.round(peak + offset * minute);
      const moon = horizontal(A, site, t, "Moon"), sun = horizontal(A, site, t, "Sun");
      return { name, ms: t, alt: moon.altitude, sun: sun.altitude, az: moon.azimuth };
    });
    result.push({ peak, contacts, intervals, minutes: duration(intervals) / minute, total: 2 * e.sd_total });
  }
  return result;
}

function longitude(A, body, ms, site, frame) {
  const t = A.MakeTime(new Date(ms));
  const vec = site ? A.Equator(body, t, site, false, true).vec : A.GeoVector(body, t, true);
  const rot = frame === "J2000" ? A.Rotation_EQJ_ECL() : A.Rotation_EQJ_ECT(t);
  return A.SphereFromVector(A.RotateVector(rot, vec)).lon;
}

export function lunarLongitudes(A, v) {
  const start = midnight(v.lonDate, v.lonZone);
  const site = v.origin === "Local" ? observer(A, v, "lon") : null;
  const end = start + v.lonDays * dayMs;
  const offset = ms => longitude(A, "Moon", ms, site, v.frame) - wrap(v.target);
  return angleEvents(offset, start, end, 2 * hourMs).events.map(e => ({ ...e,
    local: longitude(A, "Moon", e.ms, observer(A, v, "lon"), v.frame),
    earth: longitude(A, "Moon", e.ms, null, v.frame) }));
}

export function lunarMonth(A, v) {
  const site = observer(A, v, "join");
  const anchor = midnight(v.joinDate, v.joinZone);
  const full = ms => A.SearchMoonPhase(180, new Date(ms), 32).date.getTime();
  const start = full(anchor), end = full(start + 25 * dayMs);
  const difference = where => ms => longitude(A, "Moon", ms, where) - longitude(A, "Sun", ms, where);
  const local = angleEvents(difference(site), start, end, 30 * minute);
  const geo = angleEvents(difference(null), start, end, 30 * minute);
  function details(where, events) {
    return events.map(e => ({ ...e, sun: longitude(A, "Sun", e.ms, where),
      moon: longitude(A, "Moon", e.ms, where), altitude: horizontal(A, site, e.ms, "Moon").altitude }));
  }
  const centered = geo.events[0]?.ms ?? (end + start) / 2;
  const points = track => track.points.filter(([time]) => Math.abs(time - centered) <= dayMs)
    .map(([time, angle]) => [(time - centered) / hourMs, angle]);
  return { start, end, local: details(site, local.events), geo: details(null, geo.events),
    tracks: [points(local), points(geo)] };
}

// Invert the horizon condition in latitude. At fixed time/longitude the
// observer moves on an oblate reference ellipsoid (Astronomy Engine radii).
function horizon(A, ms, lon, sign, target) {
  const time = A.MakeTime(new Date(ms));
  const m = A.RotateVector(A.Rotation_EQJ_EQD(time), A.GeoVector("Moon", time, true));
  const theta = (A.SiderealTime(time) * 15 + lon) * rad;
  const east = (-m.x * Math.sin(theta) + m.y * Math.cos(theta)) * A.KM_PER_AU;
  const radial = (m.x * Math.cos(theta) + m.y * Math.sin(theta)) * A.KM_PER_AU;
  const z = m.z * A.KM_PER_AU;
  function topocentric(deg) {
    const s = Math.sin(deg * rad), c = Math.cos(deg * rad), k2 = .996647180302104 ** 2;
    const n = 6378.1366 / Math.sqrt(c * c + k2 * s * s);
    const r = radial - n * c, h = z - n * k2 * s;
    const north = -s * r + c * h;
    return { altitude: Math.atan2(c * r + s * h, Math.hypot(east, north)) / rad,
      az: wrap(Math.atan2(east, north) / rad) };
  }
  const offset = x => topocentric(sign * x).altitude - target;
  if (offset(45) * offset(89.99) > 0) return null;
  const lat = sign * root(offset, 45, 89.99, 1e-7);
  return { lat, az: topocentric(lat).az, ms };
}

export function meridianRises(A, v) {
  const start = midnight(v.rimDate, 0), end = start + v.rimDays * dayMs;
  const sign = v.hemi === "North" ? 1 : -1;
  const ref = location(A, sign * 65, v.rimLon, 0);
  const slope = p => {
    const site = location(A, p.lat, v.rimLon, 0);
    const alt = t => horizontal(A, site, t, "Moon").altitude;
    return (alt(p.ms + 10000) - alt(p.ms - 10000)) * 180;
  };
  const at = t => horizon(A, t, v.rimLon, sign, v.rimLevel);
  const rises = [], grazes = [];
  const inRange = p => p && p.ms >= start && p.ms < end;
  for (const ha of [0, 12]) {
    const due = (ha === 12) === (sign === 1) ? 0 : 180;
    if (v.way === "North" && due || v.way === "South" && !due) continue;
    for (let scan = start - 2 * hourMs; scan < end + 2 * hourMs;) {
      const transit = A.SearchHourAngle("Moon", ref, ha, new Date(scan)).time.date.getTime();
      scan = transit + 20 * hourMs;
      if (transit > end + 2 * hourMs) break;
      let prev, closest;
      // Retain one genuine rising sample per passage. A separate search
      // for a zero altitude derivative catches the limiting tangent.
      for (let j = -65; j <= 65; j++) {
        const p = at(transit + j * minute);
        if (!p) { prev = null; continue; }
        p.rate = slope(p);
        p.offset = Math.abs(delta(p.az, due));
        if (prev && prev.rate * p.rate <= 0) {
          const ms = root(t => slope(at(t)), prev.ms, p.ms, 10);
          const g = at(ms);
          if (inRange(g) && Math.abs(delta(g.az, due)) <= v.tol &&
              (v.way !== "West" || g.az > 180)) grazes.push(g);
        }
        const west = p.az > 180 && p.offset > .0001;
        if (inRange(p) && p.rate > 1e-5 && p.offset <= v.tol && (v.way !== "West" || west) &&
            (!closest || p.offset < closest.offset)) closest = p;
        prev = p;
      }
      if (closest) rises.push(closest);
    }
  }
  const byLatitude = (a, b) => Math.abs(a.lat) - Math.abs(b.lat);
  return { rises: rises.sort(byLatitude), grazes: grazes.sort(byLatitude) };
}
