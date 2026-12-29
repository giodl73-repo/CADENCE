const dayMs = 86400000;

export const formatDay = day => new Date(day * dayMs).toISOString().split("T")[0];

export function parseDay(date) {
  if (!/^(?:\d{4}|[+-]\d{6})-\d{2}-\d{2}$/.test(date)) return NaN;
  const day = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(day) || new Date(day).toISOString().split("T")[0] !== date) return NaN;
  return day / dayMs;
}

export function findLatest(events, selected, end, window) {
  const candidates = events.filter(item => selected.has(item.event) && item.day <= end)
    .sort((a, b) => b.day - a.day);
  // Scan newest first. For each candidate end, the newest occurrence of
  // each event inside the window gives the shortest span ending there.
  const counts = new Map();
  let last = 0;
  for (let first = 0; first < candidates.length; first++) {
    while (last < candidates.length && candidates[first].day - candidates[last].day <= window) {
      const key = candidates[last++].event;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    if (counts.size === selected.size) {
      const unique = new Map();
      for (let i = first; i < last && unique.size < selected.size; i++) {
        const item = candidates[i];
        if (!unique.has(item.event)) unique.set(item.event, item);
      }
      return [...unique.values()].reverse();
    }
    const key = candidates[first].event;
    if (counts.get(key) === 1) counts.delete(key);
    else counts.set(key, counts.get(key) - 1);
  }
  return [];
}

export function readEvents(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const ranges = header === "event\tstart\tend\tsource";
  if ((!ranges && header !== "event\tdate\tsource") || !lines.length) {
    throw new Error("Use the exact-date or date-range TSV header and at least one event row.");
  }
  return lines.map((line, i) => {
    const columns = line.split("\t").map(value => value.trim());
    const [event, startDate] = columns;
    const date = ranges ? columns[2] : startDate;
    const source = columns[ranges ? 3 : 2];
    const day = parseDay(date ?? "");
    const startDay = parseDay(startDate ?? "");
    if (!event || !source || columns.length !== (ranges ? 4 : 3) || !(startDay <= day)) {
      throw new Error("Invalid event, date or source on TSV line " + (i + 2) + ".");
    }
    return { event, date, startDate, source, day, startDay };
  });
}
