import { allSunlight as sunlight } from "./sunlight.js";
import { terminations } from "./termination-ages.js";
import { validOnsets } from "./glacial-chronology.js";

// Keep the two caloric calculations separate from the five measures used
// in the existing 15 severity tests and the 36-choice onset comparison.
export const peakMeasures = {
  solstice: sunlight.solstice,
  caloric: sunlight.caloric,
  table: { label: "2017 caloric table check", units: "GJ/m²",
    read: (wasm, ...args) => wasm.caloric_table_65(...args) },
  summer: sunlight.summer, excess: sunlight.excess, qualifying: sunlight.qualifying, duration: sunlight.duration,
};
const maxAge = 650000;

export function readHistories(data) {
  const id = "terminationAll";
  const group = data?.[id];
  if (!group || !validOnsets({ ...group, id, file: "glacial-onsets.json" })) return null;
  if (!terminations.every(([name, point, lo, hi], i) => {
    const event = group.onsets[i];
    const [, low, high] = group.entries[i];
    return event.name === name && event.yearsBP === Math.round(1000 * point) &&
      Math.round(low * 1e6) === Math.round(1000 * lo) && Math.round(high * 1e6) === Math.round(1000 * hi);
  })) return null;
  return new Map(group.onsets.map(({ name, drawsBP }) => [name, drawsBP]));
}

export function peakCurve(wasm, orbit, key) {
  const { read } = peakMeasures[key];
  return orbit.slice(0, 656).map(([, e, tilt, phase]) => read(wasm, e, tilt, phase));
}

// Positive integer years before 1950. The original sample dates are
// multiples of 1,000 years before J2000. Keep the one-step age brackets
// even when requiring that a peak exceed more distant neighbors.
export function findPeaks(curve, radius, rule) {
  const peaks = [];
  for (let i = Math.max(2, radius); i <= 651; i++) {
    const age = i * 1000 - 50;
    if (age + (rule === "guaranteed" ? 1000 : rule === "possible" ? -1000 : 0) > maxAge) continue;
    let highest = true;
    for (let j = 1; j <= radius; j++) {
      if (!(curve[i] > curve[i - j] && curve[i] > curve[i + j])) highest = false;
    }
    if (highest) peaks.push({ age, value: curve[i], low: age - 1000, high: Math.min(maxAge, age + 1000) });
  }
  return peaks;
}

function span(peak, point, low, high, rule) {
  if (rule === "central") return Math.abs(point - peak.age);
  if (rule === "guaranteed") return Math.max(peak.high, high) - Math.min(peak.low, low);
  return Math.max(0, low - peak.high, peak.low - high);
}

function median(rows, field) {
  const values = rows.map(row => row[field]).filter(Number.isFinite).sort((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  if (values.length === 0) return null;
  return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
}

export function comparePeaks(curve, points, histories, options) {
  const { rule, radius, lead, width, events, strength } = options;
  const onsets = terminations.filter(([name]) => events === "all" || !name.endsWith("*"))
    .map(([name, ...dates]) => ({ name, dates: dates.map(v => Math.round(1000 * v)), draws: histories?.get(name) }));
  const sea = new Map(points.map(([age, level]) => [age, level]));
  const peaks = findPeaks(curve, radius, rule);
  const rank = Math.ceil(peaks.length * strength / 100);
  const cutoff = peaks.map(({ value }) => value).sort((a, b) => b - a)[rank - 1];
  const hits = new Set();
  const rows = peaks.map(peak => {
    const included = peak.value >= cutoff;
    const seaAge = Math.round(peak.age / 1000 + lead);
    const distances = onsets.map(({ name, dates }) =>
      ({ name, distance: span(peak, ...dates, rule), oldest: dates[2] })).sort((a, b) => a.distance - b.distance);
    const fits = distances.filter(item => item.distance <= width);
    const matches = fits.map(item => item.name);
    if (included) matches.forEach(name => hits.add(name));
    // A history can contribute at most once per peak, even with a wide
    // tolerance. Each column uses the same age model at every onset depth.
    let count = null;
    if (histories) {
      count = 0;
      for (let j = 0; j < onsets[0].draws.length; j++) {
        if (onsets.some(({ draws }) => {
          const t = draws[j];
          return t <= maxAge && span(peak, t, t, t, rule) <= width;
        })) count++;
      }
    }
    return { ...peak, included, matches, count, closest: distances[0], seaAge,
      level: sea.get(seaAge) ?? null, overlaps: fits.some(item => item.oldest >= seaAge * 1000) };
  });
  const eligible = rows.filter(row => row.included);
  const matched = eligible.filter(row => row.matches.length);
  const missed = eligible.filter(row => !row.matches.length);
  const summarize = group => ({ count: group.length, level: median(group, "level"), value: median(group, "value") });
  return { rows, onsets, hits, eligible: eligible.length, matched: summarize(matched), missed: summarize(missed),
    overlaps: matched.filter(row => row.overlaps).length, cutoff, options };
}

export function peakCsv({ rows, options }, orbitType) {
  const { key, events, rule, radius, width, lead, strength } = options;
  const lines = [["orbit", "measure_65N", "units", "events", "rule", "radius_kyr", "width_yr", "lead_kyr",
    "top_percent", "sample_yr_BP", "bracket_start_yr_BP", "bracket_end_yr_BP", "value", "included",
    "matching_onsets", "nearest_onset", "required_span_yr", "fixed_depth_histories_any_of_1000",
    "sea_age_yr_BP", "sea_level_m", "sea_may_postdate_matched_onset"]];
  for (const row of rows) {
    lines.push([orbitType, key, peakMeasures[key].units, events, rule, radius, width, lead, strength, row.age,
      row.low, row.high, row.value, Number(row.included), row.matches.join("|"), row.closest.name, row.closest.distance,
      row.count, row.seaAge * 1000, row.level, Number(row.overlaps)]);
  }
  return lines.map(line => line.join(",")).join("\r\n") + "\r\n";
}
