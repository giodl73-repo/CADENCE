import { isModel, matchingIndices, minimumSpan } from "./deep-time-search.js";

// Use the exact scenarios already in the live or replayed search. Restricting
// each scenario keeps a single Galactic realization across all retained rows.
// The fixed groups and their eligible record indices stay in the same order.
export function* omitOne(comparison) {
  const { series, settings, scenarios } = comparison;
  if (series.length < 3 || series.every(row => isModel(row.id))) return;
  const summarize = (omitted, view) => {
    const sets = matchingIndices(view, settings.width);
    return {
      omitted, minimum: minimumSpan(view),
      hits: new Map(view.series.flatMap(({ id }, i) => isModel(id) ? [] : [[id, sets[i]]])),
    };
  };
  yield summarize(null, comparison);
  for (const [i, group] of series.entries()) {
    const keep = rows => rows.filter((_, j) => j !== i);
    const reduced = keep(series);
    if (reduced.every(row => isModel(row.id))) continue;
    // All samples are identical once the last teaching motion is removed.
    const variants = reduced.some(row => isModel(row.id)) ? scenarios : scenarios.slice(0, 1);
    yield summarize(group, { series: reduced, settings, scenarios: variants.map(keep) });
  }
}

export function omissionRows(comparison, tests, target) {
  if (!tests.length || !tests[0].hits.has(target)) return [];
  const index = comparison.series.findIndex(group => group.id === target);
  const records = comparison.scenarios[0][index];
  const original = tests[0].hits.get(target);
  return tests.filter(test => test.hits.has(target)).map(({ omitted, minimum, hits }) => {
    const matches = hits.get(target);
    const added = [...matches].filter(j => !original.has(j)).sort((a, b) => a - b);
    return { omitted, minimum, matched: matches.size, eligible: records.length,
      extra: added.map(j => ({ ...records[j], position: j + 1 })) };
  });
}

// Only numeric positions go into the CSV. Imported TSV labels can contain
// arbitrary text. The matching input bundle supplies the labels and ages.
export function omissionCsv(comparison, rows, target, snapshot) {
  const { series, settings: { first, last, width, guaranteed } } = comparison;
  const position = group => series.indexOf(group) + 1;
  const selected = series.findIndex(group => group.id === target) + 1;
  const lines = [["snapshot", "target_series_number", "omitted_series_number", "younger_yr_BP", "older_yr_BP",
    "rule", "span_yr", "minimum_yr", "eligible", "matched", "added", "added_eligible_record_numbers"]];
  for (const { omitted, minimum, matched, eligible, extra } of rows) {
    lines.push([snapshot ?? "", selected, omitted ? position(omitted) : "", -last, -first,
      guaranteed ? "guaranteed" : "possible", width, minimum, eligible, matched, extra.length,
      extra.map(item => item.position).join("|")]);
  }
  return lines.map(line => line.join(",")).join("\r\n") + "\r\n";
}
