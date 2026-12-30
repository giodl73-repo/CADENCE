// Normal-polarity intervals through the 10 Ma cut in Cande & Kent (1995), Table 2.
// Units are kyr BP. No short cryptochrons. The oldest interval continues beyond the cut.
const normal = [
  [0, 780], [990, 1070], [1770, 1950], [2140, 2150], [2581, 3040],
  [3110, 3220], [3330, 3580], [4180, 4290], [4480, 4620], [4800, 4890],
  [4980, 5230], [5894, 6137], [6269, 6567], [6935, 7091], [7135, 7170],
  [7341, 7375], [7432, 7562], [7650, 8072], [8225, 8257], [8699, 9025],
  [9230, 9308], [9580, 9642], [9740, 9880], [9920, 10949],
];

export function reversalHistory(limit) {
  if (![3000, 5000, 10000].includes(limit)) throw new Error("Choose a supported age window.");
  const ages = normal.flat().filter(t => t > 0 && t < limit);
  const gaps = ages.slice(1).map((t, i) => t - ages[i]);
  const ordered = [...gaps].sort((a, b) => a - b);
  const mid = Math.floor(gaps.length / 2);
  return {
    ages, gaps, smallest: ordered[0], largest: ordered.at(-1),
    median: (ordered[mid] + ordered[Math.floor((gaps.length - 1) / 2)]) / 2,
    bands: [0, ...ages].map((t, i) => ({
      younger: t, older: ages[i] ?? limit, normal: i % 2 === 0, clipped: !i || i === ages.length,
    })),
  };
}

// Osculating J2000 ecliptic elements from JPL SBDB. The three epochs are different.
export const parents = {
  phaethon: { name: "3200 Phaethon", solution: "1073", jd: 2461200.5, a: 1.27146462052828,
    e: .8896722828605031, w: 322.3001681116568, node: 265.0988062133208 },
  swift: { name: "109P/Swift–Tuttle", solution: "32", jd: 2450000.5, a: 26.0920694978266,
    e: .963225755046038, w: 152.9821676305871, node: 139.3811920815948 },
  halley: { name: "1P/Halley", solution: "75", jd: 2439875.5, a: 17.92863504856923,
    e: .9679359956953211, w: 112.2414314637764, node: 59.09894720612437 },
};

export function parentNodes(wasm, parent, turn) {
  const p = parents[parent];
  const omega = (p.w + turn + 360) % 360;
  return [0, 1].map(i => ({
    kind: i === 0 ? "Ascending" : "Descending", omega,
    longitude: (p.node + i * 180) % 360,
    radius: wasm.stream_node_radius(p.a, p.e, omega * Math.PI / 180, i),
  }));
}

export function calendarMonths(year) {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const month = 29.530589;
  return {
    leap, lengths, days: leap ? 366 : 365, excess: (leap ? 366 : 365) - 12 * month,
    differences: lengths.map(n => n - month),
  };
}

export function sunspotIntervals(extrema) {
  const months = extrema.filter(([name]) => name === "SILSO sunspot minimum")
    .map(([, date]) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1);
  const intervals = months.slice(1).map((m, i) => (m - months[i]) / 12);
  return { count: intervals.length, low: Math.min(...intervals), high: Math.max(...intervals),
    mean: (months.at(-1) - months[0]) / (12 * intervals.length) };
}
