import { comparisonQuery, coverageWarning, validateWindow } from "./sources-model.js";

// All times are TDB Julian dates. Calendar labels use the proleptic
// Gregorian calendar with TDB midnight boundaries, without a UTC conversion.
export const targetId = "107556";
export const cycle = [8, 7, 7, 8, 7];
export const spanDays = 79 * 365.25636;
export const solarEclipse = "Solar eclipse (five-millennium model)";
export const mercuryEast = "Mercury greatest eastern elongation (ephemeris)";
// Dates in the input are rounded to six places. Subtract integer units
// so a difference right on an inclusive cutoff stays on the cutoff.
const ticks = days => Math.round(days * 1e6);
export const epochs = {
  reported: [1877, 2035], earlier: [1000, 1876], later: [2036, 2999], entire: [1000, 2999],
};

export function starName(key) {
  return ({ "107556": "Deneb Algedi", ra: "Deneb Algedi · RA", frozen: "Deneb Algedi · fixed" })[key] ?? "HIP " + key;
}

export function isMarked(row, band) {
  if (band === "date") return row.calendar >= 543 && row.calendar <= 553;
  if (band === "elapsed") return row.elapsed >= 543 && row.elapsed <= 553;
  if (band === "wide") return row.elapsed >= 500 && row.elapsed <= 600;
  throw Error("Unknown Mars interval rule.");
}

export function crossings(events, loop, band) {
  // A westward return between two eastward ones forms a triple. In
  // the optional sensitivity check use its middle crossing as a proxy.
  let previous = null, index = -1;
  return events.map(([jd, direction, separation], i) => {
    const day = Math.floor(jd - 2440587.5);
    const date = new Date(day * 86400000).toISOString().slice(0, 10);
    const side = direction === 1 && (events[i - 1]?.[1] === -1 || events[i + 1]?.[1] === -1);
    const used = loop !== "middle" || !side;
    const row = { jd, direction, separation, day, date, year: Number(date.slice(0, 4)), used,
      inLoop: side || direction < 0, marked: false };
    if (used) {
      row.index = ++index;
      if (previous) {
        row.previous = previous.jd;
        row.priorYear = previous.year;
        row.elapsed = (ticks(jd) - ticks(previous.jd)) / 1e6;
        row.calendar = day - previous.day;
        row.marked = isMarked(row, band);
      }
      previous = row;
    }
    return row;
  });
}

// A moving window starts at the end of one short gap and ends five marks
// later. Test the sequence and the total elapsed time separately.
export function inspectWindow(marks, at, tolerance) {
  const points = marks.slice(at, at + 6);
  const counts = points.slice(1).map((r, i) => r.index - points[i].index - 1);
  const shift = cycle.findIndex((_, offset) =>
    counts.every((n, i) => n === cycle[(offset + i) % 5]));
  const drift = (ticks(points[5].jd) - ticks(points[0].jd) - ticks(spanDays)) / 1e6;
  const close = Math.abs(drift) <= tolerance;
  return { points, counts, shift, drift, close, match: close && shift >= 0 };
}

export function compareEpoch(series, era, tolerance) {
  const [from, to] = epochs[era];
  // The original 1877 mark is defined by its incoming gap. Earlier and
  // later evidence must have both endpoints outside the reported interval.
  const rows = series.filter(r => r.year >= from && r.year <= to).map(r =>
    era !== "reported" && r.priorYear < from ? { ...r, marked: false, boundary: true } : r);
  const marks = rows.filter(row => row.marked);
  const windows = marks.slice(5).map((_, i) => inspectWindow(marks, i, tolerance));
  const pairs = windows.slice(5).map((second, i) => {
    const first = windows[i];
    return first.match && second.match && first.shift === second.shift;
  });
  return { rows, marks, windows, pairs,
    used: rows.filter(row => row.used).length,
    west: rows.filter(row => row.direction < 0).length,
    ordered: windows.filter(w => w.shift >= 0).length,
    timed: windows.filter(w => w.close).length,
    matches: windows.filter(w => w.match).length,
    doubles: pairs.filter(Boolean).length };
}

function eventName(key, loop, band, markedOnly) {
  const scope = markedOnly ? { date: "543–553 calendar days", elapsed: "543–553 elapsed days",
    wide: "500–600 elapsed days" }[band] : "all dates";
  return "Mars and " + starName(key) + " · " + scope + (loop === "middle" ? " · middle of triples" : "");
}

export function crossingTsv(result, key, loop, band, markedOnly) {
  const event = eventName(key, loop, band, markedOnly);
  const header = "event\tdate\tsource";
  const lines = result.rows.filter(r => r.used && (!markedOnly || r.marked)).map(r =>
    [event, r.date, "CADENCE Q154 · JPL DE441 + XHIP · " + (key === "ra" ? "RA" : "longitude") +
      " J2000 · JD " + r.jd.toFixed(6) + " TDB"].join("\t"));
  return [header, ...lines].join("\n") + "\n";
}

export function partners(catalog) {
  const query = new Map(catalog.datasets.filter(d => d.archive).map(d => [d.file, d.explorer.split("?")[1] ?? ""]));
  return catalog.series.map(item => ({ ...item, load: query.get(item.file) }));
}

export function handoff({ marsStar, marsEra, marsLoop, marsBand }, selected, days, snapshot) {
  const [from, to] = epochs[marsEra];
  const settings = { after: from + "-01-01", before: to + "-12-31", days, certainty: "possible" };
  if (!selected.length || selected.some(row => !row || row.load === undefined)) {
    return { error: "Choose a series available in this catalog." };
  }
  if (new Set(selected.map(row => row.event)).size !== selected.length) {
    return { error: "Choose two different series or remove the optional event." };
  }
  const error = validateWindow(settings);
  if (error) return { error };
  function link(markedOnly) {
    const mars = { event: eventName(marsStar, marsLoop, marsBand, markedOnly),
      load: new URLSearchParams({ marsStar, marsEra, marsLoop, marsBand, marsUse: markedOnly ? "marked" : "used" }) };
    const query = comparisonQuery([mars, ...selected], settings, snapshot);
    return "overlap.html?" + query + "#event-result";
  }
  return { used: link(false), marked: link(true), warning: coverageWarning(selected, settings) };
}

export function motionComparison(data) {
  const moving = data[targetId].events, fixed = data.frozen.events;
  // An ordinal match is meaningful here only because the two lists have
  // identical directions and a unique counterpart within a day.
  if (moving.length !== fixed.length) return null;
  const result = new Map();
  for (const [i, [jd, direction]] of moving.entries()) {
    const [other, sign] = fixed[i];
    if (direction !== sign || Math.abs(jd - other) >= 1 ||
        [fixed[i - 1], fixed[i + 1]].some(pair => pair && Math.abs(jd - pair[0]) < 1)) return null;
    const item = { jd, other, hours: (ticks(jd) - ticks(other)) * 24 / 1e6,
      changed: Math.floor(jd + .5) !== Math.floor(other + .5) };
    result.set(jd, item);
    result.set(other, item);
  }
  return result;
}

export function crossingSelection(data, query) {
  const key = query.get("marsStar"), era = query.get("marsEra"), loop = query.get("marsLoop");
  const band = query.get("marsBand"), use = query.get("marsUse");
  if (!Object.hasOwn(data, key) || !Object.hasOwn(epochs, era) || !["all", "middle"].includes(loop) ||
      !["date", "elapsed", "wide"].includes(band) || !["marked", "used"].includes(use)) {
    throw Error("Check the star, years and gap settings in the Mars link.");
  }
  // Only classification affects exported dates. The 79-year tolerance
  // changes the number of matching windows, never the underlying crossings.
  const result = compareEpoch(crossings(data[key].events, loop, band), era, 7);
  if (use === "marked" && !result.marks.length) throw Error("No marked gaps for these settings.");
  return crossingTsv(result, key, loop, band, use === "marked");
}
