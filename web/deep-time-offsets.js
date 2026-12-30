import { matchingEnds } from "./overlap-windows.js";

// A common integer-year shift preserves all spacings within one series.
// Convert an allowed start interval to offsets, splitting only at zero.
export function rotation(low, high, start, length) {
  if (low > high) return [];
  const a = (low - start + length) % length;
  const b = (high - start + length) % length;
  return a <= b ? [[a, b]] : [[0, b], [a, length - 1]];
}

export function merged(ranges) {
  const result = [];
  for (const [a, b] of ranges.sort((left, right) => left[0] - right[0])) {
    const last = result.at(-1);
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else result.push([a, b]);
  }
  return result;
}

// For each fixed allowed end t, [x, x+d] can contribute if
//   possible:   x <= t <= x+d+w, or
//   guaranteed: x+d <= t <= x+w.
// Union the qualifying offsets *within* each moving record before counting.
// A common allowed end is sufficient: slide it to the latest contributor
// without losing any of the participating records.
export function timingOffsets(comparison, id) {
  const { series, scenarios, settings: { first, last, width, guaranteed } } = comparison;
  const index = series.findIndex(row => row.id === id);
  if (scenarios.length !== 1 || index < 0 || series.length < 2 || !scenarios[0][index].length) {
    throw new Error("Choose one nonempty series in a comparison without Galactic variants.");
  }
  const length = last - first + 1;
  const moving = scenarios[0][index];
  const fixed = scenarios[0].filter((_, i) => i !== index);
  const ends = matchingEnds(fixed, width, guaranteed, first, last, false);
  const changes = new Map([[0, [0, 0]], [length, [0, 0]]]);
  function change(at, key, delta) {
    if (!changes.has(at)) changes.set(at, [0, 0]);
    changes.get(at)[key] += delta;
  }
  function add(ranges, key) {
    for (const [a, b] of ranges) {
      change(a, key, 1);
      change(b + 1, key, -1);
    }
  }
  for (const record of moving) {
    const duration = record.day - record.startDay;
    // Reject a shift if any source interval would be split across the seam.
    add(rotation(last - duration + 1, last, record.startDay, length), 1);
    if (guaranteed && duration > width) continue;
    const ranges = [];
    for (const [a, b] of ends) {
      const low = Math.max(first, a - width - (guaranteed ? 0 : duration));
      const high = Math.min(last - duration, b - (guaranteed ? duration : 0));
      ranges.push(...rotation(low, high, record.startDay, length));
    }
    add(merged(ranges), 0);
  }

  const counts = new Map();
  const edges = [...changes.keys()].sort((a, b) => a - b);
  let active = 0;
  let split = 0;
  let accepted = 0;
  let observed = 0;
  let atLeast = 0;
  for (const [i, offset] of edges.entries()) {
    if (offset === length) break;
    const [delta, seam] = changes.get(offset);
    active += delta;
    split += seam;
    if (offset === 0) observed = active;
    if (split) continue;
    const n = edges[i + 1] - offset;
    counts.set(active, (counts.get(active) ?? 0) + n);
    accepted += n;
    if (active >= observed) atLeast += n;
  }
  const distribution = [...counts].sort((a, b) => a[0] - b[0]);
  return { id, eligible: moving.length, total: length, accepted, observed, atLeast, distribution };
}
