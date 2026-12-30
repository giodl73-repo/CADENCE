import { ageQuery, sunlightMeasures } from "./deep-time-data.js";
import { timingOffsets } from "./deep-time-offsets.js";
import { compareAges, ma, minimumSpan, survey } from "./deep-time-search.js";

// Only vary sign where the archive provides two comparable definitions.
// A chronology or interval choice applies to both directions of the record.
const fields = [
  ["precession", "Precession", ""], ["tilt", "Tilt", ""], ["ecc", "Eccentricity", ""],
  ...sunlightMeasures.map(([key, label]) => [key, label, ""]),
  ["lr04", "LR04", ""], ["lr04", "LR04", "Untuned"],
  ["china", "China", ""], ["dh2", "Nevada", ""], ["dh2", "Nevada", "Bounds"],
].map(([name, label, suffix]) => ({
  name, label, ids: ["Low", "High"].map(direction => name + direction + suffix),
  proxy: ["lr04", "china", "dh2"].includes(name),
}));

export function directionFields(ids, groups) {
  const choices = ids.map(id => fields.find(field => field.ids.includes(id)));
  if (ids.length < 2 || choices.some(field => !field || field.ids.some(id => !groups.has(id))) ||
      new Set(choices.map(field => field.name)).size !== ids.length) return [];
  return choices;
}

export function directionStudy(comparison, groups) {
  const { series, settings, options } = comparison;
  const choices = directionFields(series.map(row => row.id), groups);
  if (!choices.length) throw new Error("Choose a single high or low for each variable with both directions available.");
  const pairs = choices.map(field => field.ids.map(id => groups.get(id)));
  const rows = Array.from({ length: 2 ** choices.length }, (_, mask) => {
    const picked = pairs.map((pair, i) => pair[(mask >> i) & 1]);
    const test = compareAges(picked, options);
    const minimum = minimumSpan(test);
    const end = minimum === null ? null : survey(test.scenarios, { ...settings, width: minimum })[0].at(-1)[1];
    return {
      ids: picked.map(group => group.id), minimum, endMa: end === null ? null : ma(end),
      selected: picked.every((group, i) => group.id === series[i].id),
      fits: minimum !== null && minimum <= settings.width,
    };
  });
  rows.sort((a, b) => (a.minimum ?? Infinity) - (b.minimum ?? Infinity));
  const best = rows[0].minimum;
  const rotations = [];
  if (best !== null) {
    // Each variable may contribute a high OR a low independently. Pooling
    // those two lists therefore tests the union of all choices exactly.
    // Apply one common shift to both directions of the moving proxy and
    // exclude shifts that would cut a range of either direction.
    const pooled = pairs.map(([low, high], i) => ({
      id: choices[i].name, entries: [...low.entries, ...high.entries],
    }));
    const search = compareAges(pooled, { ...options, width: best / 1e6 });
    for (const { name, label, proxy } of choices) {
      if (!proxy) continue;
      const { accepted, total, distribution } = timingOffsets(search, name);
      const misses = distribution.find(([n]) => n === 0)?.[1] ?? 0;
      rotations.push({ name, label, accepted, total, withFit: accepted - misses });
    }
  }
  return { choices, rows, best, rotations, options };
}

// Headers, identifiers, numeric settings and query strings are generated
// only for the predefined fields above. No local imports are exported.
export function directionCsv(study, snapshot) {
  const { choices, rows, options, rotations, best } = study;
  const headers = [...choices.map(field => field.name + "_series"), "selected", "min_span_years",
    "latest_end_at_min_Ma_BP", "fits_limit", "younger_Ma_BP", "older_Ma_BP", "limit_years", "rule",
    "best_of_all_years", ...rotations.flatMap(r => ["offsets_matching_best", "usable_offsets", "all_offsets"]
      .map(k => r.name + "_" + k)), "catalog", "relative_link"];
  const data = rows.map(row => [
    ...row.ids, row.selected, row.minimum, row.endMa, row.fits, options.younger, options.older,
    Math.round(options.width * 1e6), options.rule, best, ...rotations.flatMap(r => [r.withFit, r.accepted, r.total]),
    snapshot, "deep-time.html?" + ageQuery(row.ids, options, snapshot) + "#deep-directions",
  ]);
  return [headers, ...data].map(row => row.join(",")).join("\r\n") + "\r\n";
}
