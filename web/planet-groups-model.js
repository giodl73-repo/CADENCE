import { pole, moonNames, dayMs } from "./galilean-model.js";

const vec = ({ x, y, z }) => [x, y, z];
const subtract = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const length = v => Math.hypot(...v);
const unit = v => {
  const r = length(v);
  return v.map(c => c / r);
};
const planets = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

// Seven objects, omit a pair. Keep the worst edge of each remaining five-clique.
function groups(names) {
  return names.flatMap((a, i) => names.slice(i + 1).map(b => {
    const members = names.filter(name => name !== a && name !== b);
    const indices = members.map(name => names.indexOf(name));
    return { members, edges: indices.flatMap((m, j) => indices.slice(j + 1).map(n => 7 * m + n)) };
  }));
}

export function lineup(A, { observer, from, years, span, step }) {
  if (!planets.slice(0, 4).includes(observer) || !Number.isInteger(from) || !Number.isInteger(years) ||
      from < 1900 || years < 1 || years > 50 || from + years > 2101 || !(span > 0 && span <= 180) ||
      ![6, 24].includes(Number(step))) throw new Error("Choose 1–50 whole years inside 1900–2100 and a supported observer, angle and step.");
  const start = Date.UTC(from, 0), end = Date.UTC(from + years, 0);
  const names = planets.filter(p => p !== observer);
  const sets = groups(names), edges = new Float64Array(49);
  const runs = [], curve = [];
  let closest, active, monthly = Infinity;
  for (let ms = start; ms < end; ms += Number(step) * 3600000) {
    const t = new Date(ms);
    const center = vec(A.HelioVector(observer, t));
    const sky = names.map(p => unit(subtract(vec(A.HelioVector(p, t)), center)));
    for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) edges[7 * i + j] = dot(sky[i], sky[j]);
    let best = -Infinity, members;
    for (const set of sets) {
      let worst = 1;
      for (const index of set.edges) {
        worst = Math.min(worst, edges[index]);
        if (worst <= best) break;
      }
      if (worst > best) { best = worst; members = set.members; }
    }
    const diameter = Math.acos(Math.max(-1, best)) * 180 / Math.PI;
    const sample = { ms, diameter, members };
    if (!closest || diameter < closest.diameter) closest = sample;
    if (diameter <= span) {
      if (!active) { active = { first: ms, best: sample }; runs.push(active); }
      if (diameter < active.best.diameter) active.best = sample;
      active.last = ms;
    } else active = undefined;
    monthly = Math.min(monthly, diameter);
    const next = new Date(ms + Number(step) * 3600000);
    if (next.getUTCMonth() !== t.getUTCMonth()) {
      curve.push([t.getUTCFullYear() + (t.getUTCMonth() + 0.5) / 12, monthly]);
      monthly = Infinity;
    }
  }
  return { runs, closest, curve };
}

export function pleiades(data, { first, last, limit, calendar, hour }) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 701 || last > 800 || last < first ||
      !(limit > 0 && limit <= 180) || !["Julian", "Gregorian"].includes(calendar) ||
      !Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error("Use ordered years within 701–800 CE and a whole hour from 0 to 23.");
  const index = calendar === "Gregorian" ? 1 : 2;
  const day = data.days[index - 1];
  const inYears = data.windows.filter(row => {
    const year = Number(row[index].slice(0, 4));
    return year >= first && year <= last;
  });
  return { day, separation: day[hour + 3], rows: inYears.filter(r => r[3] <= limit),
    best: inYears.sort((a, b) => a[3] - b[3])[0] };
}

// Pollux is held at its rounded J2000 direction for this seven-month illustration.
export function retrograde(A) {
  const points = [], zeros = [], turns = [];
  function position(ms) {
    const time = A.MakeTime(new Date(ms));
    const star = A.VectorFromSphere(new A.Spherical(28.0262, 116.32896, 1), time);
    const mars = A.GeoVector("Mars", time, true);
    return [A.Ecliptic(mars).elon - A.Ecliptic(star).elon, A.AngleBetween(mars, star)];
  }
  for (let t = Date.UTC(2024, 9); t <= Date.UTC(2025, 3, 30); t += dayMs) {
    const [offset] = position(t);
    const prev = points.at(-1)?.[1];
    if (offset * prev <= 0) {
      let a = t - dayMs, b = t;
      while (b - a > 1000) {
        const mid = Math.round((a + b) / 2);
        if (position(mid)[0] * prev > 0) a = mid;
        else b = mid;
      }
      zeros.push({ time: b, angle: position(b)[1], direction: offset > prev ? "Eastward" : "Westward" });
    }
    if ((offset - prev) * (prev - points.at(-2)?.[1]) < 0) turns.push(t - dayMs);
    points.push([t, offset]);
  }
  return { points, zeros, turns };
}

// Distances in km. Project the spheroid at the retarded center of Jupiter.
const AU = 149597870.7, req = 71492, rpol = 66854, rSun = 695700;
const radii = [1821.49, 1560.8, 2631.2, 2410.3];
function perspective(view) {
  const n = unit(view), distance = length(view) * AU;
  const cosine = dot(n, pole);
  const north = unit(pole.map((p, i) => p - cosine * n[i]));
  const polar = Math.hypot(req * cosine, rpol * Math.sqrt(1 - cosine ** 2));
  return (m, radius, solar) => {
    const z = dot(m, n), y = dot(m, north);
    const x2 = Math.max(0, dot(m, m) - z * z - y * y);
    const rho = Math.hypot(Math.sqrt(x2), y);
    const limb = rho ? rho / Math.hypot(Math.sqrt(x2) / req, y / polar) : req;
    const k = distance / (distance - z);
    if (!solar) return { type: z > 0 ? "Transit" : "Occultation", gap: (rho - radius) * k - limb };
    if (z < 0) {
      const umbra = limb + z * (rSun - limb) / distance;
      return { type: "Eclipse", gap: rho - radius - umbra };
    }
    const shadow = (radius * distance - z * rSun) / (distance - z);
    return { type: "Shadow", gap: shadow <= 0 ? Infinity : rho * k - limb - shadow };
  };
}

export function moonGaps(A, ms) {
  const earth = vec(A.HelioVector("Earth", new Date(ms)));
  let t = new Date(ms), jup;
  for (let i = 0; i < 3; i++) {
    jup = vec(A.HelioVector("Jupiter", t));
    t = new Date(ms - length(subtract(earth, jup)) * AU / 299.792458);
  }
  const states = A.JupiterMoons(t);
  const views = [perspective(subtract(earth, jup)), perspective(jup.map(x => -x))];
  return moonNames.flatMap((name, i) => {
    const m = vec(states[name.toLowerCase()]).map(x => x * AU);
    return views.map((view, k) => ({ name, ...view(m, radii[i], k === 1) }));
  });
}

export function contacts(A, { date, days, moon }, spacing = 5) {
  const start = Date.parse(date + "T00:00:00Z"), end = start + days * dayMs;
  if (!(start >= Date.UTC(1900, 0) && end <= Date.UTC(2101, 0)) ||
      new Date(start).toISOString().slice(0, 10) !== date || !Number.isInteger(days) || days < 1 || days > 31 ||
      !["All", ...moonNames].includes(moon) || !(spacing > 0 && spacing <= 10)) {
    throw new Error("Choose a valid start and 1–31 days within 1900–2100.");
  }
  const records = [], active = [], step = spacing * 60000;
  // Padding exceeds a central crossing so a contact can straddle the query.
  let previous = moonGaps(A, start - dayMs);
  for (let ms = start - dayMs + step; ms <= end + dayMs; ms += step) {
    const next = moonGaps(A, ms);
    next.forEach(({ name, type, gap }, i) => {
      if (moon !== "All" && moon !== name) return;
      const entering = gap <= 0;
      if ((previous[i].gap <= 0) === entering) return;
      let a = ms - step, b = ms;
      while (b - a > 1000) {
        const mid = Math.floor((a + b) / 2);
        if ((moonGaps(A, mid)[i].gap <= 0) === entering) b = mid;
        else a = mid;
      }
      const time = Math.round((a + b) / 2);
      if (entering) active[i] = { name, type, enter: time };
      else if (active[i]) {
        if (time > start && active[i].enter < end) records.push({ ...active[i], exit: time });
        active[i] = undefined;
      }
    });
    previous = next;
  }
  return records.sort((a, b) => a.enter - b.enter);
}
