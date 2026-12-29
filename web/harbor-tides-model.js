export const hour = 3600000;
const halfDay = 12;
const phaseRadius = 120;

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
