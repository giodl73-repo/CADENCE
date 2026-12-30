import { dayMs, hourMs, wrap, delta, midnight, minimize } from "./site-time.js";
import { angleEvents, root } from "./angle-events.js";
import { moonNames } from "./galilean-model.js";

const rad = Math.PI / 180;
const norm = p => Math.hypot(...p);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const skyGap = (a, b) => Math.atan2(Math.hypot(a[1] * b[2] - b[1] * a[2],
  a[2] * b[0] - b[2] * a[0], a[0] * b[1] - b[0] * a[1]), dot(a, b)) / rad;
const millis = jd => Math.round((jd - 2440587.5) * dayMs);

export function ancientDate(ms, calendar) {
  // UTC methods here only unpack an offset in SI-like days. The labels
  // on the page are TT, UT1 or local mean solar time, never ancient UTC.
  const t = new Date(Math.round(ms / 60000) * 60000);
  let year = t.getUTCFullYear(), month = 1 + t.getUTCMonth(), day = t.getUTCDate();
  if (calendar === "Julian") {
    const c = Math.floor(t.getTime() / dayMs + 2440588) + 32082;
    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor(1461 * d / 4);
    const m = Math.floor((5 * e + 2) / 153);
    day = e - Math.floor((153 * m + 2) / 5) + 1;
    month = m + 3 - 12 * Math.floor(m / 10);
    year = d - 4800 + Math.floor(m / 10);
  }
  const two = n => String(n).padStart(2, "0");
  return (year <= 0 ? (1 - year) + " BCE" : year + " CE") + " " + two(month) + "-" + two(day) +
    " " + two(t.getUTCHours()) + ":" + two(t.getUTCMinutes());
}

function state(arc, ms) {
  const x = (ms - millis(arc.center)) / (arc.half * dayMs);
  if (Math.abs(x) > 1 + 1e-7) throw new Error("Time beyond the DE441 arc.");
  const [c, ...coef] = arc.coefficients;
  const out = c.slice();
  let a = 1, b = x;
  for (const row of coef) {
    for (let i = 0; i < row.length; i++) out[i] += row[i] * b;
    [a, b] = [b, 2 * x * b - a];
  }
  return out;
}

export function gulfSky(arc, ms, rotation, latitude, longitude, deltaT, geo = false) {
  const v = state(arc, ms);
  const theta = (v[9] + longitude + rotation * ((ms - millis(arc.center)) / dayMs - deltaT / 86400)) * rad;
  const epsilon = v[10] * rad;
  const c = Math.cos(theta), s = Math.sin(theta);
  const cos = Math.cos(latitude * rad), sin = Math.sin(latitude * rad);
  const k2 = (1 - 1 / 298.257223563) ** 2, n = 6378.137 / Math.sqrt(cos * cos + k2 * sin * sin);
  const obs = [n * cos * c, n * cos * s, n * k2 * sin];
  const up = [cos * c, cos * s, sin];
  const beta = 7.292115e-5 * n * cos / 299792.458;
  const velocity = [-s * beta, c * beta, 0];
  function direction(index) {
    let p = v.slice(index, index + 3);
    if (!geo) {
      p = p.map((u, j) => u - obs[j]);
      const distance = norm(p);
      p = p.map((u, j) => u + distance * velocity[j]);
    }
    const alt = Math.asin(Math.min(1, Math.max(-1, dot(p, up) / norm(p)))) / rad;
    const lon = Math.atan2(p[1] * Math.cos(epsilon) + p[2] * Math.sin(epsilon), p[0]) / rad;
    return { p, alt, lon };
  }
  const j = direction(0), b = direction(3), sun = direction(6);
  return { ms, angle: skyGap(j.p, b.p), diff: delta(j.lon, b.lon), jupiter: j.alt, other: b.alt, sun: sun.alt };
}

export function gulf(data, v) {
  const { gulfLat, gulfLon, dt, uncertainty, floorG, dawn } = v;
  return data.arcs.map(arc => {
    const center = millis(arc.center), lo = center - arc.half * dayMs, hi = center + arc.half * dayMs;
    const geo = gulfSky(arc, center, data.rotation, gulfLat, gulfLon, dt, true);
    function trial(delay) {
      const at = ms => gulfSky(arc, ms, data.rotation, gulfLat, gulfLon, delay);
      const headroom = r => Math.min(r.jupiter - floorG, r.other - floorG, -r.sun - dawn);
      const open = ms => headroom(at(ms));
      const crossings = angleEvents(t => at(t).diff, lo, hi, hourMs).events.map(({ ms }) => at(ms));
      const points = [];
      const windows = [];
      let start = open(lo) >= 0 ? lo : null;
      const stride = 10 * 60000;
      for (let ms = lo; ms <= hi; ms += stride) {
        const r = at(ms);
        if ((headroom(r) >= 0) !== (start !== null)) {
          const edge = Math.round(root(open, ms - stride, ms));
          if (start === null) start = edge;
          else { windows.push([start, edge]); start = null; }
        }
        points.push(r);
      }
      if (start !== null) windows.push([start, hi]);
      const refine = (a, b) => at(minimize(t => at(t).angle, a, b, 200));
      const closer = (a, b) => !a || b.angle < a.angle ? b : a;
      let best = points.reduce(closer);
      for (let i = 1; i + 1 < points.length; i++) {
        const p = points[i];
        if (p.angle < points[i - 1].angle && p.angle <= points[i + 1].angle)
          best = closer(best, refine(p.ms - stride, p.ms + stride));
      }
      const view = windows.flatMap(([a, b]) => [at(a), at(b), refine(a, b)])
        .reduce(closer, null);
      return { delay, crossings, best, view, windows, points: delay === dt ? points : [] };
    }
    const central = trial(dt);
    const tests = uncertainty ? [trial(dt - uncertainty), trial(dt + uncertainty)] : [];
    return { body: arc.other, center, geo, central, tests };
  });
}

const states = {
  All: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"],
  Inner: ["Mercury", "Venus", "Earth", "Mars"],
  Outer: ["Earth", "Jupiter", "Saturn", "Uranus", "Neptune"],
  Venus: ["Earth", "Venus"],
  Mars: ["Earth", "Mars"],
  Jupiter: ["Earth", "Jupiter"],
};

export function configuration(A, v) {
  const epoch = midnight(v.anchor, 0);
  const start = epoch + v.skip * dayMs, end = epoch + v.horizon * dayMs;
  const stride = Number(v.stride) * hourMs;
  if (!(v.skip >= 1 && end > start && end <= Date.UTC(2101, 0, 1) &&
        [1, 3, 6, 12, 24].includes(Number(v.stride)) && (end - start) / stride <= 50000))
    throw new Error("Choose a later end than the initial skip, through 2100, with at most 50,000 intervals.");
  const earthMoon = ["Moon", "Both"].includes(v.moons), jovian = ["Galilean", "Both"].includes(v.moons);
  if (jovian && stride > 6 * hourMs) throw new Error("Use at most six hours per step with the Galilean moons.");
  const names = [...states[v.system], ...earthMoon ? ["Moon"] : [], ...jovian ? moonNames : []];
  const basis = A.Rotation_EQJ_ECL();
  const earth = names.indexOf("Earth");
  const relative = v.align === "Relative";
  function vectors(ms) {
    const t = A.MakeTime(new Date(ms));
    const coords = states[v.system].map(name => A.HelioVector(name, t));
    if (earthMoon) coords.push(A.GeoMoon(t));
    if (jovian) {
      const moons = A.JupiterMoons(t);
      for (const name of moonNames) coords.push(moons[name.toLowerCase()]);
    }
    const all = coords.map(vec => {
      const p = A.RotateVector(basis, vec);
      return [p.x, p.y, p.z];
    });
    if (!relative) return all;
    // Apply a single rigid rotation to the entire configuration, including
    // the satellite offsets. Re-zeroing each satellite would lose its phase.
    const theta = Math.atan2(all[earth][1], all[earth][0]);
    const c = Math.cos(theta), s = Math.sin(theta);
    return all.map(([x, y, z]) => [c * x + s * y, c * y - s * x, z]);
  }
  const seed = vectors(epoch);
  function sample(ms, withDetails = false) {
    const coords = vectors(ms);
    let score = -1, angle = 0, change = 0, limiting = "";
    const details = [];
    for (let i = 0; i < coords.length; i++) {
      const angular = skyGap(seed[i], coords[i]);
      const radial = 100 * (norm(coords[i]) / norm(seed[i]) - 1);
      const value = Math.max(angular / v.radiusDeg, v.radiusPct ? Math.abs(radial) / v.radiusPct : 0);
      if (value > score) {
        score = value;
        limiting = names[i] + (v.radiusPct && Math.abs(radial) / v.radiusPct > angular / v.radiusDeg ?
          " distance" : " angle");
      }
      angle = Math.max(angle, angular);
      change = Math.max(change, Math.abs(radial));
      if (withDetails) details.push({ name: names[i], angle: angular, change: radial });
    }
    return { ms, score, angle, change, limiting, details };
  }
  const samples = [], runs = [];
  let active;
  function observe(t) {
    const r = sample(t);
    samples.push(r);
    if (r.score <= 1) {
      if (!active) { active = { first: t, best: r }; runs.push(active); }
      if (r.score < active.best.score) active.best = r;
      active.last = t;
    } else active = null;
  }
  for (let ms = start; ms < end; ms += stride) observe(ms);
  observe(end);
  const minima = samples.filter((p, i) => p.score <= (samples[i - 1]?.score ?? Infinity) &&
    p.score <= (samples[i + 1]?.score ?? Infinity)).sort((a, b) => a.score - b.score);
  // Minimax envelopes have corners. Retain the sampled value as a fallback
  // if the bounded refinement finds a worse local minimum.
  const refined = minima.slice(0, 24).map(p => {
    const t = minimize(ms => sample(ms).score, Math.max(start, p.ms - stride), Math.min(end, p.ms + stride), 2000);
    const q = sample(t);
    return q.score < p.score ? q : p;
  }).sort((a, b) => a.score - b.score);
  const best = sample(refined[0].ms, true);
  const block = Math.ceil(samples.length / 900), curve = [];
  for (let j = 0; j < samples.length; j += block) {
    const p = samples.slice(j, j + block).reduce((a, b) => a.score < b.score ? a : b);
    curve.push([(p.ms - epoch) / dayMs, p.score]);
  }
  return { epoch, names, best, runs, refined, curve, block, count: samples.length };
}
