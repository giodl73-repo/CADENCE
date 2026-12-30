import { matchingEnds } from "./overlap-windows.js";
import { galacticEventAges, galacticEventLabels } from "./galactic-events.js";

// Signed integer years increase towards the present. The interval sweep does
// not visit individual years. A six-place Ma input therefore needs no rounding.
export const stepsPerMyr = 1_000_000;
export const tick = age => Math.round(-age * stepsPerMyr);
export const ma = time => Math.abs(time) / stepsPerMyr;
const ageFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 6 });
export const formatAge = time => ageFormat.format(ma(time));
export const validAge = value => Number.isFinite(value) && value >= 0 && value <= 550 && ma(tick(value)) === value;
export const isModel = id => Object.hasOwn(galacticEventLabels, id);
export const bandText = (first, last) => first === last ? formatAge(first) : formatAge(first) + "–" + formatAge(last);

export function modelGrid(radial, vertical, phase) {
  return [radial - 10, radial, radial + 10].flatMap(r => [vertical - 8, vertical, vertical + 8].flatMap(v =>
    [phase - 5, phase, phase + 5].map(p => ({ radial: r, vertical: v, phase: p }))));
}

export function modelEvents(type, model) {
  return galacticEventAges(type, model).map(value => {
    const time = tick(value);
    return { startDay: time, day: time };
  });
}

export function survey(scenarios, { width, guaranteed, first, last }) {
  return scenarios.map(series => matchingEnds(series, width, guaranteed, first, last));
}

export function makeVariants(ids, { radial, vertical, phase }) {
  const types = ids.filter(isModel);
  if (!types.length) return [];
  return modelGrid(radial, vertical, phase).map(model => ({
    model, ages: Object.fromEntries(types.map(type => [type, galacticEventAges(type, model)])),
  }));
}

// Keep the measured bounds for inspection. Possible matches can use a clipped
// range. A guaranteed match always needs the complete record.
function constrain(records, { first, last, guaranteed }) {
  return records.filter(row => guaranteed ? row.startDay >= first && row.day <= last :
    row.startDay <= last && row.day >= first).map(row => ({
    ...row, older: row.startDay, younger: row.day,
    startDay: Math.max(row.startDay, first), day: Math.min(row.day, last),
  }));
}

export function compareAges(series, options, variants = makeVariants(series.map(row => row.id), options)) {
  const settings = { first: tick(options.older), last: tick(options.younger),
    width: -tick(options.width), guaranteed: options.rule === "guaranteed" };
  const fixed = series.map(group => isModel(group.id) ? null : constrain(
    group.entries.map(([name, younger, older]) => ({ name, startDay: tick(older), day: tick(younger) })), settings));
  const scenarios = (variants.length ? variants : [null]).map(variant => series.map(({ id }, index) =>
    fixed[index] ?? constrain(variant.ages[id].map(age => ({ startDay: tick(age), day: tick(age) })), settings)));
  const results = survey(scenarios, settings);
  const bands = supportBands(results).reverse();
  const supporting = results.filter(ranges => ranges.length).length;
  return { series, options, variants, scenarios, settings, results, bands, supporting };
}

export function evidenceAt(comparison, time) {
  const { scenarios, variants, results, settings: { width, guaranteed } } = comparison;
  const sample = results.findIndex(ranges => ranges.some(([a, b]) => a <= time && time <= b));
  if (sample < 0) return null;
  const from = time - width;
  const groups = scenarios[sample].map(records => records.filter(record => guaranteed ?
    record.startDay >= from && record.day <= time : record.startDay <= time && record.day >= from));
  return { model: variants[sample]?.model, groups, sample };
}

// Monotonic in width. This gives a useful answer even for a negative search.
export function minimumSpan({ scenarios, settings }) {
  const possible = width => scenarios.some(series =>
    matchingEnds(series, width, settings.guaranteed, settings.first, settings.last).length > 0);
  let low = 0;
  let high = settings.last - settings.first;
  if (!possible(high)) return null;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (possible(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

// Calculate each archive against the same orbital conditions. Individual
// fits do not imply that the joint search has a single feasible window.
export function archiveComparisons(comparison, minimum = minimumSpan(comparison)) {
  const { series, options, variants } = comparison;
  const orbits = series.filter(row => row.origin === "la04");
  const proxies = series.filter(row => ["lr04", "lr04Untuned", "cheng2016", "wendt2025"].includes(row.origin));
  if (variants.length || orbits.length < 2 || proxies.length < 2 ||
      orbits.length + proxies.length !== series.length) return [];
  function row(label, search, min = minimumSpan(search)) {
    return { label, minimum: min, bands: search.bands.length };
  }
  return [row("Orbit alone", compareAges(orbits, options)),
    ...proxies.map(proxy => row("+ " + proxy.label, compareAges([...orbits, proxy], options))),
    row("All together", comparison, minimum)];
}

// Count original, eligible records once apiece, even when multiple partners
// or multiple teaching variants can supply a joint window. A candidate may
// use any end within its allowed interval. Sliding the end back to the last
// contributor gives a witnessed window with the same or smaller span.
export function matchingIndices({ series, scenarios, settings }, width) {
  const { guaranteed, first, last } = settings;
  const matches = series.map(() => new Set());
  for (const groups of scenarios) {
    const ends = matchingEnds(groups, width, guaranteed, first, last, false);
    if (!ends.length) continue;
    for (const [i, group] of groups.entries()) {
      if (isModel(series[i].id)) continue;
      for (const [j, row] of group.entries()) {
        const left = guaranteed ? row.day : row.startDay;
        const right = (guaranteed ? row.startDay : row.day) + width;
        if (right < left) continue;
        let a = 0, b = ends.length;
        while (a < b) {
          const mid = Math.floor((a + b) / 2);
          if (ends[mid][1] < left) a = mid + 1;
          else b = mid;
        }
        if (a < ends.length && ends[a][0] <= right) matches[i].add(j);
      }
    }
  }
  return matches;
}

export function matchingRecords(comparison, width) {
  const { series, scenarios } = comparison;
  const matches = matchingIndices(comparison, width);
  return series.flatMap(({ id }, i) => isModel(id) ? [] : [{
    id, eligible: scenarios[0][i].length, matched: matches[i].size,
  }]);
}

export function spanSensitivity(comparison, minimum) {
  const { first, last, width } = comparison.settings;
  const center = width || minimum || Math.max(1, Math.round((last - first) / 100));
  const widths = new Set([0, Math.floor(center / 2), center, center * 2].map(n => Math.min(n, last - first)));
  widths.add(width);
  return Array.from(widths).sort((a, b) => a - b).map(years =>
    ({ years, records: matchingRecords(comparison, years) }));
}

export function supportBands(results) {
  const changes = new Map();
  for (const ranges of results) {
    for (const [first, last] of ranges) {
      changes.set(first, (changes.get(first) ?? 0) + 1);
      changes.set(last + 1, (changes.get(last + 1) ?? 0) - 1);
    }
  }
  const bands = [];
  let count = 0;
  let previous;
  for (const [time, delta] of [...changes].filter(([, delta]) => delta !== 0).sort((a, b) => a[0] - b[0])) {
    if (count) bands.push({ first: previous, last: time - 1, count });
    count += delta;
    previous = time;
  }
  return bands;
}

export function shiftedBaseline(scenarios, settings, trials = 99) {
  const { first, last } = settings;
  const length = last - first + 1;
  let state = 82191;
  let accepted = 0;
  let atLeast = 0;
  const observed = survey(scenarios, settings).filter(ranges => ranges.length).length;
  for (let attempt = 0; accepted < trials && attempt < trials * 20; attempt++) {
    const shifts = scenarios[0].map((_, index) => {
      if (!index) return 0;
      // Reject the incomplete final bucket, which matters for spans of
      // hundreds of millions of years on a one-year computational grid.
      const limit = Math.floor(2 ** 32 / length) * length;
      do state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      while (state >= limit);
      return state % length;
    });
    let split = false;
    const shifted = scenarios.map(series => series.map((records, index) =>
      records.map(record => {
        const startDay = first + ((record.startDay - first + shifts[index]) % length);
        const day = startDay + (record.day - record.startDay);
        if (day > last) split = true;
        return { startDay, day };
      })));
    if (split) continue;
    accepted++;
    if (survey(shifted, settings).filter(ranges => ranges.length).length >= observed) atLeast++;
  }
  return { accepted, atLeast, observed };
}
