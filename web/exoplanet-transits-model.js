export const systems = {
  trappist: {
    name: "TRAPPIST-1", start: 2457660,
    source: "https://www.aanda.org/articles/aa/pdf/2020/08/aa37392-19.pdf#page=8",
    citation: "Ducrot et al. (2020), Table 4",
    ratios: [[8, 5], [5, 3], [3, 2], [3, 2], [4, 3], [3, 2]],
    planets: [
      ["b", 1.51088432, 2457322.514193, 36.309 / 1440],
      ["c", 2.42179346, 2457282.8113871, 42.42 / 1440],
      ["d", 4.04978035, 2457670.1463014, 49.37 / 1440],
      ["e", 6.09956479, 2457660.3676621, 56.31 / 1440],
      ["f", 9.20659399, 2457671.3737299, 63.28 / 1440],
      ["g", 12.3535557, 2457665.3628439, 69.10 / 1440],
      ["h", 18.7672745, 2457662.5741486, 76.28 / 1440],
    ],
  },
  hd: {
    name: "HD 110067", start: 2459640,
    source: "https://www.nature.com/articles/s41586-023-06692-3#Tab1",
    citation: "Luque et al. (2023), Table 1",
    ratios: [[3, 2], [3, 2], [3, 2], [4, 3], [4, 3]],
    planets: [
      ["b", 9.113678, 2459640.15797, 0.12895],
      ["c", 13.673694, 2459657.45704, 0.15435],
      ["d", 20.519617, 2459708.20282, 0.15907],
      ["e", 30.793091, 2459646.0919, 0.20265],
      ["f", 41.05854, 2459641.5763, 0.2152],
      ["g", 54.76992, 2459656.0921, 0.2361],
    ],
  },
};

export function transitSeries([planet, period, epoch, duration], from, to) {
  const half = duration / 2;
  const firstCycle = Math.floor((from - half - epoch) / period);
  const rows = [];
  for (let cycle = firstCycle; ; cycle++) {
    const time = epoch + cycle * period;
    if (time - half >= to) break;
    if (time + half > from) rows.push({ planet, cycle, time, start: time - half, end: time + half });
  }
  return rows;
}

export function observedResiduals(rows) {
  return rows.map(([planet, cycle, time, sigma, channel]) => {
    const [, period, epoch] = systems.trappist.planets.find(item => item[0] === planet);
    const predicted = epoch + cycle * period;
    return { planet, cycle, time, sigma, channel, predicted, minutes: (time - predicted) * 1440 };
  });
}

export function midpointMatches(series, from, to, tolerance) {
  const events = series.flat().filter(event => event.time >= from && event.time < to)
    .sort((a, b) => a.time - b.time);
  const latest = new Map();
  const matches = [];
  for (const [index, event] of events.entries()) {
    latest.set(event.planet, event);
    if (event.time === events[index + 1]?.time) continue;
    if (latest.size < series.length) continue;
    const members = [...latest.values()];
    const start = Math.min(...members.map(member => member.time));
    if (event.time - start <= tolerance + 1e-10) matches.push({ start, end: event.time, members });
  }
  return matches;
}

export function contactMatches(series, from, to) {
  let matches = [{ start: from, end: to, members: [] }];
  for (const events of series) {
    matches = matches.flatMap(match => events.map(event => ({
      start: Math.max(match.start, event.start),
      end: Math.min(match.end, event.end),
      members: [...match.members, event],
    })).filter(result => result.start < result.end));
  }
  return matches;
}
