import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { hour, lunarPhases, phaseWindow, tidalRanges } from '../../web/harbor-tides-model.js';

const astronomy = createContext({ Date });
runInContext(readFileSync(new URL('../../web/vendor/astronomy-engine-2.1.19.js', import.meta.url), 'utf8'), astronomy);
const record = JSON.parse(readFileSync(new URL('../../web/data/harbor-tides-2025.json', import.meta.url), 'utf8'));
const start = Date.parse(record.startUtc);
const phases = lunarPhases(astronomy.Astronomy, start, Date.UTC(2026, 0, 1));

function median(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const center = (sorted.length - 1) / 2;
  return (sorted[Math.floor(center)] + sorted[Math.ceil(center)]) / 2;
}

const results = [];
for (const station of Object.values(record.stations)) {
  for (const kind of ['observed', 'predicted']) {
    const ranges = tidalRanges(station[kind].heightsMm, start);
    for (const phase of ['New Moon', 'Full Moon']) {
      const windows = phases.filter(event => event.name === phase).map(event => {
        const window = phaseWindow(ranges, event.time);
        if (!window.peak || window.coverage !== window.expected) throw new Error('Incomplete phase window');
        const ties = window.points.filter(point => point.range === window.peak.range);
        return ties.map(point => (point.time - event.time) / hour);
      });
      results.push({ station: station.name, kind, phase, n: windows.length,
        firstPeakMedianHours: median(windows.map(ties => ties[0])).toFixed(1),
        lastPeakMedianHours: median(windows.map(ties => ties.at(-1))).toFixed(1),
        firstPeakAfter24h: windows.filter(ties => ties[0] > 24).length,
        lastPeakAfter24h: windows.filter(ties => ties.at(-1) > 24).length,
        ties: windows.filter(ties => ties.length > 1).length });
    }
  }
}

console.table(results);
