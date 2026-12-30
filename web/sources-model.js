import { parseDay } from "./overlap-events.js";

export const examples = {
  season: {
    series: ["Earth perihelion (ephemeris)", "December solstice (ephemeris)"],
    after: "2000-01-01", before: "2026-12-31", days: 20,
  },
  eclipse: {
    series: ["Solar eclipse (five-millennium model)", "New Moon (ephemeris)", "Moon perigee (ephemeris)"],
    after: "2000-01-01", before: "2025-01-01", days: 3,
  },
  ocean: {
    series: ["M6 strong westward month", "June solstice (ephemeris)"],
    after: "2018-01-01", before: "2020-12-31", days: 0,
  },
  babylon: {
    series: ["Babylon solar eclipse report (136 BCE)", "Solar eclipse (five-millennium model)"],
    after: "-000135-01-01", before: "-000135-12-31", days: 0,
  },
};

// A bare number is an astronomical year. Historical BCE/CE labels have no year zero.
export function parseYear(input) {
  const value = input.trim().replace("−", "-");
  if (!value) return null;
  const match = /^([+-]?\d{1,6})\s*(BCE?|CE|AD)?$/i.exec(value);
  if (!match) return NaN;
  let year = Number(match[1]);
  if (match[2]) {
    if (year < 1 || /^[+-]/.test(match[1])) return NaN;
    if (/^b/i.test(match[2])) year = 1 - year;
  }
  return year >= -271821 && year <= 275760 ? year : NaN;
}

export function sharedYears(rows) {
  // Intersect compact lists of occupied years without assuming continuous coverage.
  if (!rows.length) return [];
  let shared = rows[0].years;
  for (const row of rows.slice(1)) {
    const next = [];
    let i = 0, j = 0;
    while (i < shared.length && j < row.years.length) {
      const [a, b] = shared[i];
      const [c, d] = row.years[j];
      const first = Math.max(a, c), last = Math.min(b, d);
      if (first <= last) next.push([first, last]);
      if (b <= d) i++;
      if (d <= b) j++;
    }
    shared = next;
  }
  return shared;
}

export function validateWindow({ before, after, days }) {
  const end = parseDay(before);
  if (!Number.isFinite(end) || (after && !Number.isFinite(parseDay(after)))) {
    return "Enter a valid calendar date such as 2026-01-03 or -000135-04-12.";
  }
  if (after && parseDay(after) > end) return "The first date must be on or before the last date.";
  if (!/^\d+$/.test(days) || !Number.isSafeInteger(Number(days))) return "Use a whole number of days, zero or more.";
  return "";
}

// Only report exclusions we can prove from the index. Actual records can be
// much farther apart inside these outer bounds, especially with sparse series.
export function coverageWarning(rows, { before, after, days }) {
  if (!rows.length) return "";
  const start = after ? parseDay(after) : -Infinity;
  const end = parseDay(before);
  const firstYear = after ? Number(after.slice(0, -6)) : -Infinity;
  const lastYear = Number(before.slice(0, -6));
  let latestStart = start, earliestEnd = end;
  for (const row of rows) {
    const first = parseDay(row.first), last = parseDay(row.last);
    if (last < start || first > end || !row.years.some(([a, b]) => a <= lastYear && b >= firstYear)) {
      return "No records for “" + row.event + "” in this date range. Check the dates or the selected series.";
    }
    latestStart = Math.max(first, latestStart);
    earliestEnd = Math.min(last, earliestEnd);
  }
  const gap = latestStart - earliestEnd;
  return gap > Number(days)
    ? "The closest possible dates are at least " + gap.toLocaleString("en-US") +
      (gap === 1 ? " day" : " days") + " apart, beyond this span."
    : "";
}

export function comparisonQuery(rows, settings, snapshot) {
  if (rows.length < 2 || validateWindow(settings)) throw new Error("Incomplete comparison.");
  const query = new URLSearchParams();
  for (const { event, load } of rows) {
    query.append("event", event);
    for (const [key, value] of new URLSearchParams(load)) query.set(key, value);
  }
  if (settings.after) query.set("after", settings.after);
  query.set("before", settings.before);
  query.set("days", settings.days);
  query.set("certainty", settings.certainty);
  query.set("catalog", snapshot);
  return query;
}
