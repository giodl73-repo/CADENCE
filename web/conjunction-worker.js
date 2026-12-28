importScripts("vendor/astronomy-engine-2.1.19.js");

const hour = 3600000;
const step = 2 * hour;

async function findApproaches(query) {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error("The Rust angular calculator could not load.");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  const separation = instance.exports.sky_separation;
  const { bodies, start, end, latitude, longitude, limit, minAltitude, visibleOnly } = query;
  const observer = new self.Astronomy.Observer(latitude, longitude, 0);

  function measure(time) {
    const date = new Date(time);
    const coordinates = bodies.map(body => self.Astronomy.Equator(body, date, observer, true, true));
    const pairs = [];
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = coordinates[i], b = coordinates[j];
        pairs.push({ first: bodies[i], second: bodies[j], degrees: separation(a.ra, a.dec, b.ra, b.dec) });
      }
    }
    return { time, coordinates, pairs, widest: Math.max(...pairs.map(pair => pair.degrees)) };
  }

  function refine(lower, upper) {
    while (upper - lower > 30000) {
      const third = (upper - lower) / 3;
      const left = lower + third, right = upper - third;
      if (measure(left).widest < measure(right).widest) upper = right;
      else lower = left;
    }
    return measure((lower + upper) / 2);
  }

  function describe(sample) {
    const date = new Date(sample.time);
    const horizon = (name, coords) => {
      const view = self.Astronomy.Horizon(date, observer, coords.ra, coords.dec);
      return { name, altitude: view.altitude, azimuth: view.azimuth };
    };
    const positions = sample.coordinates.map((coords, i) => horizon(bodies[i], coords));
    const sun = horizon("Sun", self.Astronomy.Equator("Sun", date, observer, true, true));
    return {
      time: date.toISOString(), widest: sample.widest, pairs: sample.pairs, positions,
      sun: sun.altitude, visible: sun.altitude <= -6 && positions.every(body => body.altitude >= minAltitude),
    };
  }

  if (query.trace) {
    const center = Date.parse(query.trace.center);
    const hours = query.trace.hours;
    if (!Number.isFinite(center) || ![3, 12, 24].includes(hours)) throw new Error("Choose a valid trace center and span.");
    const first = Math.max(start, center - hours * hour);
    const last = Math.min(end, center + hours * hour);
    const times = new Set([first, last, center].filter(time => time >= first && time <= last));
    for (let time = center - hours * hour; time <= last; time += 600000) {
      if (time >= first) times.add(time);
    }
    const opportunity = Date.parse(query.trace.opportunity);
    if (opportunity >= first && opportunity <= last) times.add(opportunity);
    return [...times].sort((a, b) => a - b).map(time => describe(measure(time)));
  }

  function observingOpportunity(closest, match) {
    if (match.visible) return match;
    const directions = [-1, 1];
    const active = [true, true];
    for (let minutes = 10; minutes <= 1440 && active.some(Boolean); minutes += 10) {
      for (let i = 0; i < directions.length; i++) {
        if (!active[i]) continue;
        const time = closest.time + directions[i] * minutes * 60000;
        if (time < start || time > end) {
          active[i] = false;
          continue;
        }
        const sample = measure(time);
        if (sample.widest > limit) {
          active[i] = false;
          continue;
        }
        const opportunity = describe(sample);
        if (opportunity.visible) return opportunity;
      }
    }
    return null;
  }

  const found = [];
  let newer = measure(end);
  let middle = measure(Math.max(start, end - step));
  while (middle.time > start) {
    const older = measure(Math.max(start, middle.time - step));
    if (middle.widest <= older.widest && middle.widest < newer.widest) {
      const sample = refine(older.time, newer.time);
      if (sample.widest <= limit) {
        const match = describe(sample);
        const opportunity = observingOpportunity(sample, match);
        if (!visibleOnly || opportunity) found.push({ ...match, opportunity });
        if (found.length === 12) break;
      }
    }
    newer = middle;
    middle = older;
  }
  return found;
}

self.onmessage = async ({ data }) => {
  try {
    const result = await findApproaches(data);
    self.postMessage(data.trace ? { trace: result } : { matches: result });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
