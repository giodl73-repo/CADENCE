const rad = Math.PI / 180;
export const dayMs = 86400000;
export const moonNames = ["Io", "Europa", "Ganymede", "Callisto"];
export const moonPairs = [[0, 1], [1, 2], [0, 2], [2, 3]];
export const pairName = ([first, second]) => moonNames[first] + "–" + moonNames[second] + " jovicentric conjunction";
export const galileanSource = "https://www.npmjs.com/package/astronomy-engine/v/2.1.19";
export const wrap360 = value => (value % 360 + 360) % 360;
const signed = value => wrap360(value + 180) - 180;

// Jupiter's fixed J2000 pole from NAIF pck00011. X is the line of nodes
// with the J2000 equator; rotating this origin cancels in the phase sum.
export const pole = [-0.014597290902, -0.430329594274, 0.902553798613];
const horizontal = Math.hypot(pole[0], pole[1]);
const axisX = [-pole[1] / horizontal, pole[0] / horizontal, 0];
const axisY = [-pole[2] * axisX[1], pole[2] * axisX[0], pole[0] * axisX[1] - pole[1] * axisX[0]];
const dot = ({ x, y, z }, axis) => x * axis[0] + y * axis[1] + z * axis[2];

export function moonState(astronomy, time) {
  const states = astronomy.JupiterMoons(new Date(time));
  return moonNames.map(name => {
    const state = states[name.toLowerCase()];
    const x = dot(state, axisX);
    const y = dot(state, axisY);
    return { longitude: wrap360(Math.atan2(y, x) / rad), radius: Math.hypot(x, y) };
  });
}

export function phaseAngle(state, outer = 2) {
  return wrap360(state[0].longitude - 3 * state[1].longitude + 2 * state[outer].longitude);
}

export function innerGap(state) {
  return Math.max(...moonPairs.slice(0, 3).map(([a, b]) => Math.abs(signed(state[a].longitude - state[b].longitude))));
}

export function galileanRange(date, days) {
  const start = Date.parse(date + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(start) ||
      new Date(start).toISOString().slice(0, 10) !== date || ![7, 30, 180].includes(days)) {
    throw new Error("Choose an ISO start date and a supported span.");
  }
  const end = start + days * dayMs;
  if (start < Date.UTC(1900, 0, 1) || end > Date.UTC(2101, 0, 1)) {
    throw new Error("Choose a span entirely within 1900–2100.");
  }
  return { start, end };
}

export function analyzeMoons(astronomy, start, end) {
  const step = dayMs / 12;
  const samples = [];
  const events = [];
  const difference = (state, [a, b]) => signed(state[a].longitude - state[b].longitude);
  for (let time = start; time <= end; time += step) {
    const state = moonState(astronomy, time);
    const previous = samples.at(-1);
    if (previous) {
      for (const pair of moonPairs) {
        const left = difference(previous.state, pair);
        const right = difference(state, pair);
        if (!(left <= 0 && right > 0 && right - left < 180)) continue;
        let low = previous.time;
        let high = time;
        while (high - low > 1000) {
          const middle = Math.floor((low + high) / 2);
          if (difference(moonState(astronomy, middle), pair) > 0) high = middle;
          else low = middle;
        }
        events.push({ pair, time: Math.floor((low + high) / 2) });
      }
    }
    samples.push({ time, state });
  }
  events.sort((a, b) => a.time - b.time);
  return { samples, events };
}
