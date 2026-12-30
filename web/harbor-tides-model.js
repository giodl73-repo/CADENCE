export const hour = 3600000;
const halfDay = 12;
const phaseRadius = 120;

const gauges = {
  "8443970": [42 + 21.2 / 60, -71 - 3 / 60],
  "9414290": [37 + 48.4 / 60, -122 - 28 / 60],
};

// Use upper and lower meridian passages. Pad both ends to pair peaks near Jan 1.
export function moonPassages(astronomy, gauge, start, end) {
  const observer = new astronomy.Observer(...gauges[gauge], 0);
  const passages = [];
  for (const angle of [0, 12]) {
    let t = start - 28 * hour;
    while (t < end + 24 * hour) {
      const event = astronomy.SearchHourAngle("Moon", observer, angle, new Date(t));
      const time = event.time.date.getTime();
      passages.push({ time, type: angle === 0 ? "Upper" : "Lower" });
      t = time + hour;
    }
  }
  return passages.sort((a, b) => a.time - b.time);
}

// A local high/low must win against all readings within three hours on either side.
export function tideTurns(values, start, passages, sign) {
  const turns = [];
  let k = 0;
  for (let i = 3; i < values.length - 3; i++) {
    const window = values.slice(i - 3, i + 4);
    if (!window.every(Number.isFinite)) continue;
    const extreme = sign === 1 ? Math.max(...window) : Math.min(...window);
    if (window.indexOf(extreme) !== 3) continue;
    const time = start + i * hour;
    while (k + 1 < passages.length && passages[k + 1].time <= time) k++;
    const previous = passages[k];
    const next = passages[k + 1];
    const nearest = time - previous.time <= next.time - time ? previous : next;
    const last = turns.at(-1);
    const hours = last && (time - last.time) / hour;
    const adjacent = last && hours <= 18 && values.slice(i - hours, i).every(Number.isFinite);
    turns.push({
      time, height: extreme / 1000, previous, lag: (time - previous.time) / hour,
      nearest, offset: (time - nearest.time) / hour,
      gap: adjacent ? hours : null,
      change: adjacent ? (values[i] - values[i - hours]) / 1000 : null,
    });
  }
  return turns;
}

export function quantiles(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  return [.1, .5, .9].map(q => {
    const x = (sorted.length - 1) * q;
    return sorted[Math.floor(x)] * (1 - x % 1) + sorted[Math.ceil(x)] * (x % 1);
  });
}

export function tidalRanges(heights, start) {
  return heights.map((_, index) => {
    const time = start + index * hour;
    if (index < halfDay || index + halfDay >= heights.length) return { time, range: null };
    const readings = heights.slice(index - halfDay, index + halfDay + 1);
    if (!readings.every(Number.isFinite)) return { time, range: null };
    return { time, range: (Math.max(...readings) - Math.min(...readings)) / 1000 };
  });
}

export function phaseWindow(ranges, phaseTime) {
  const lower = phaseTime - phaseRadius * hour;
  const upper = phaseTime + phaseRadius * hour;
  const points = ranges.filter(point => point.time >= lower && point.time <= upper);
  const available = points.filter(point => point.range !== null);
  const peak = available.reduce((best, point) => !best || point.range > best.range ? point : best, null);
  const ties = peak ? available.filter(point => point.range === peak.range).length : 0;
  return { points, peak, ties, coverage: available.length, expected: 240 + Number(phaseTime % hour === 0) };
}

export function lunarPhases(Astronomy, start, end) {
  return [[0, "New Moon"], [180, "Full Moon"]].flatMap(([angle, name]) => {
    const phases = [];
    let next = start;
    while (next < end) {
      const found = Astronomy.SearchMoonPhase(angle, new Date(next), 35);
      const time = found?.date.getTime();
      if (!Number.isFinite(time) || time >= end) break;
      phases.push({ name, time });
      next = time + 24 * hour;
    }
    return phases;
  }).sort((a, b) => a.time - b.time);
}
