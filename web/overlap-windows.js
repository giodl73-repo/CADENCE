// Each series contributes the union of calendar days on which a comparison
// window can end. For timeline matches, also require a record at the end date.
export function matchingEnds(series, width, guaranteed, first, last, witnessed = true) {
  // A single fixed series can constrain a second series whose time offset
  // is being tested separately. Ordinary searches still require two.
  if (!series.length || (witnessed && series.length < 2) || first > last) return [];
  const changes = new Map();
  const witnesses = [];
  function contribute(intervals) {
    intervals.sort((a, b) => a[0] - b[0]);
    let start = Infinity;
    let end = -Infinity;
    function commit() {
      if (start > end) return;
      changes.set(start, (changes.get(start) ?? 0) + 1);
      changes.set(end + 1, (changes.get(end + 1) ?? 0) - 1);
    }
    for (const [left, right] of intervals) {
      if (left > end + 1) {
        commit();
        start = left;
      }
      end = Math.max(end, right);
    }
    commit();
  }
  for (const records of series) {
    const eligible = [];
    for (const { startDay, day } of records) {
      const left = Math.max(first, guaranteed ? day : startDay);
      const right = Math.min(last, (guaranteed ? startDay : day) + width);
      if (left > right) continue;
      eligible.push([left, right]);
      const witnessEnd = Math.min(last, day);
      if (witnessed && left <= witnessEnd) witnesses.push([left, witnessEnd]);
    }
    contribute(eligible);
  }
  if (witnessed) contribute(witnesses);
  const complete = series.length + Number(witnessed);
  const result = [];
  let active = 0;
  let start;
  for (const [day, change] of [...changes].sort((a, b) => a[0] - b[0])) {
    if (active !== complete && active + change === complete) start = day;
    if (active === complete && active + change !== complete) result.push([start, day - 1]);
    active += change;
  }
  return result;
}

// Reuse the timeline's interval sweep. A month or an uncertain historical
// date can share a window with thousands of exact dates. Searching the whole
// archive again for each possible end would be quadratic for a missing match.
export function latestRange(series, cutoff, width, guaranteed) {
  if (series.some(records => !records.length)) return null;
  const end = matchingEnds(series, width, guaranteed, -Infinity, cutoff).at(-1)?.[1];
  if (end === undefined) return null;
  const start = end - width;
  const group = series.map(records => {
    let best;
    for (const item of records) {
      const eligible = guaranteed ? item.startDay >= start && item.day <= end
        : item.startDay <= end && item.day >= start;
      if (eligible && (!best || item.day > best.day)) best = item;
    }
    return best;
  });
  const first = Math.min(...group.map(item => guaranteed ? item.startDay : Math.min(end, item.day)));
  return { group, first, last: end };
}
