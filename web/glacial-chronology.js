import { matchingEnds } from "./overlap-windows.js";
import { merged, rotation } from "./deep-time-offsets.js";

const names = ["TI", "TII", "TIIIa*", "TIII", "TIV", "TV", "TVI*", "TVIIa*", "TVII"];
const draws = 1000;
const lagRange = 10000;
const file = "glacial-onsets.json";
export const isOnset = id => id === "terminationFull" || id === "terminationAll";

export function validOnsets(group) {
  if (!isOnset(group.id)) return group.file !== file && !Object.hasOwn(group, "onsets");
  const expected = group.id === "terminationAll" ? names : names.filter(name => !name.endsWith("*"));
  const events = group.onsets;
  return group.file === file && group.origin === "hobart2023" && Array.isArray(group.entries) &&
    Array.isArray(events) && events.length === expected.length && group.entries.length === expected.length &&
    events.every((event, i) => {
      if (!event || event.name !== expected[i] || !Array.isArray(group.entries[i])) return false;
      const [label, lower, upper] = group.entries[i];
      return typeof label === "string" && label.startsWith(event.name + " onset at ") &&
        Number.isInteger(event.yearsBP) && event.yearsBP > lower * 1e6 && event.yearsBP < upper * 1e6 &&
        Number.isFinite(event.depthMcd) && event.depthMcd >= 0 && event.depthMcd <= 41.5 &&
        (!i || event.depthMcd > events[i - 1].depthMcd) &&
        Array.isArray(event.drawsBP) && event.drawsBP.length === draws &&
        event.drawsBP.every((year, j) => Number.isInteger(year) && year >= 0 && year <= 700000 &&
          (!i || year > events[i - 1].drawsBP[j]));
    });
}

// A point within the age filter belongs to a joint window if a feasible
// end for all the other records lies between that point and point + width.
// The common end can always slide back to the last contributor.
function pointTest(ends, { width, first, last }) {
  return yearBP => {
    const t = -yearBP;
    if (t < first || t > last) return null;
    let a = 0, b = ends.length;
    while (a < b) {
      const i = (a + b) >> 1;
      if (ends[i][1] < t) a = i + 1;
      else b = i;
    }
    return a < ends.length && ends[a][0] <= t + width;
  };
}

// All offsets have the same eligible age estimates. Use a single mask
// for the rotations that would break an onset's age spread at the seam.
export const lagGrid = Array.from({ length: 21 }, (_, i) => i * 1000 - lagRange);
const inScan = (age, first, last) => age - lagRange >= -last && age + lagRange <= -first;

export function makeRotation(onsets, { first, last, width }) {
  // The original North Atlantic table stops at 654 ka.
  if (-first > 654000) return undefined;
  const length = last - first + 1;
  const splits = new Int16Array(length + 1);
  const multiplicity = new Map();
  let scanSize = 0;
  for (const { drawsBP } of onsets) {
    const ages = drawsBP.filter(age => inScan(age, first, last));
    if (!ages.length) continue;
    scanSize += ages.length;
    const youngest = Math.min(...ages) - lagRange;
    const span = Math.max(...ages) + lagRange - youngest;
    for (const [a, b] of rotation(-first - span + 1, -first, youngest, length)) {
      splits[a]++;
      splits[b + 1]--;
    }
    for (const age of ages) multiplicity.set(age, (multiplicity.get(age) ?? 0) + 1);
  }
  if (!scanSize) return undefined;
  let accepted = 0;
  for (let i = 0; i < length; i++) {
    if (i) splits[i] += splits[i - 1];
    if (!splits[i]) accepted++;
  }
  return { first, width, length, multiplicity, scanSize, splits, accepted };
}

export function rotationScores({ first, width, length, multiplicity }, ends) {
  const change = new Int32Array(length + 1);
  // An allowed window end t puts the onset in [t - width, t].
  // Reverse into positive BP ages and merge before counting each point.
  const allowed = merged(ends.map(([a, b]) => [-b, Math.min(-first, width - a)]));
  for (const [age, weight] of multiplicity) {
    for (const [lo, hi] of allowed) {
      const a = (lo - age + length) % length;
      const b = (hi - age + length) % length;
      change[a] += weight;
      change[b + 1] -= weight;
      if (a > b) change[0] += weight;
    }
  }
  for (let i = 1; i < length; i++) change[i] += change[i - 1];
  return change;
}

function lagControl(onsets, ends, settings, scan) {
  const base = makeRotation(onsets, settings);
  if (!base) return undefined;
  const { length, splits, accepted } = base;
  const change = rotationScores(base, ends);
  const unshifted = scan.find(row => row.lagYears === 0).matches;
  const best = Math.max(...scan.map(row => row.matches));
  let atZero = 0, atBest = 0;
  for (let i = 0; i < length; i++) {
    if (splits[i]) continue;
    if (change[i] >= unshifted) atZero++;
    // Each accepted rotation has all its estimates at least lagRange
    // from both edges. The rotation index itself can still pass zero.
    for (let j = 0; j < lagGrid.length; j++) {
      const k = i + lagGrid[j];
      if (change[k < 0 ? k + length : k >= length ? k - length : k] >= best) {
        atBest++;
        break;
      }
    }
  }
  return { total: length, accepted, atZero, atBest };
}

function fixedEnds(groups, index, { width, guaranteed, first, last }) {
  return matchingEnds(groups.filter((_, i) => i !== index), width, guaranteed, first, last, false);
}

export function glacialStudy({ series, scenarios, settings, variants }) {
  const selected = series.filter(group => isOnset(group.id));
  if (selected.length !== 1 || series.length < 2 || variants.length) return undefined;
  const onset = selected[0];
  const ends = fixedEnds(scenarios[0], series.indexOf(onset), settings);
  const match = pointTest(ends, settings);
  const counts = new Uint8Array(draws);
  const available = new Uint8Array(draws);
  // The same event/draw pairs must remain in bounds for the complete scan.
  // Positive lag means the onset follows the other records. Test this by
  // moving the onset back to the assumed earlier date of those records.
  const scan = lagGrid.map(lagYears => ({ lagYears, matches: 0 }));
  let scanSize = 0;
  const rows = onset.onsets.map(({ name, yearsBP, drawsBP }) => {
    let eligible = 0, matched = 0, scanEligible = 0;
    const lagMatches = Array(scan.length).fill(0);
    for (const [j, age] of drawsBP.entries()) {
      const hit = match(age);
      if (hit === null) continue;
      eligible++;
      available[j]++;
      if (hit) {
        matched++;
        counts[j]++;
      }
      if (inScan(age, settings.first, settings.last)) {
        scanSize++;
        scanEligible++;
        for (let k = 0; k < scan.length; k++) {
          if (match(age + scan[k].lagYears)) {
            scan[k].matches++;
            lagMatches[k]++;
          }
        }
      }
    }
    return { name, yearsBP, nominal: match(yearsBP), matched, eligible, scanEligible, lagMatches };
  });
  const distribution = new Array(rows.length + 1).fill(0);
  let usable = 0, complete = 0;
  for (let j = 0; j < draws; j++) {
    if (available[j]) {
      usable++;
      distribution[counts[j]]++;
      if (available[j] === rows.length) complete++;
    }
  }
  const control = scanSize ? lagControl(onset.onsets, ends, settings, scan) : undefined;
  return { id: onset.id, rows, draws, usable, complete, distribution, scanSize, scan,
    ...(control && { control }) };
}

export function lagCsv({ settings, series, options }, { scan, scanSize, control, rows: events }, snapshot) {
  const headings = ["onset_lag_years_positive_later", "fits", "eligible_estimates", "best_in_scan",
    "younger_yr_BP", "older_yr_BP", "span_years", "rule", "rotations_ge_zero_lag",
    "rotations_ge_scan_maximum", "usable_rotations", "total_rotations", "catalog",
    ...series.map((_, i) => "series_" + (i + 1)), ...events.flatMap(r => [r.name + "_fits", r.name + "_eligible"])];
  const names = series.map(group => group.file && /^[a-z][a-z0-9]*$/i.test(group.id) ? group.id : "local");
  const best = Math.max(...scan.map(row => row.matches));
  const rows = scan.map(({ lagYears, matches }, i) => [lagYears, matches, scanSize, matches === best,
    -settings.last, -settings.first, settings.width, options.rule, control?.atZero, control?.atBest,
    control?.accepted, control?.total, snapshot, ...names, ...events.flatMap(r => [r.lagMatches[i], r.scanEligible])]);
  return [headings, ...rows].map(line => line.join(",")).join("\r\n") + "\r\n";
}

export function glacialCsv(comparison) {
  const { series, settings, scenarios, options } = comparison;
  const index = series.findIndex(group => isOnset(group.id));
  const { onsets } = series[index];
  const match = pointTest(fixedEnds(scenarios[0], index, settings), settings);
  const lines = [["model_column", "younger_yr_BP", "older_yr_BP", "span_years", "rule",
    ...onsets.flatMap(({ name }) => [name + "_yr_BP", name + "_fit"]), "eligible", "matched"]];
  for (let j = 0; j < draws; j++) {
    const row = [j + 1, -settings.last, -settings.first, settings.width, options.rule];
    let eligible = 0, matched = 0;
    for (const event of onsets) {
      const age = event.drawsBP[j];
      const hit = match(age);
      if (hit !== null) eligible++;
      if (hit) matched++;
      row.push(age, hit === null ? "outside" : Number(hit));
    }
    lines.push([...row, eligible, matched]);
  }
  return lines.map(line => line.join(",")).join("\r\n") + "\r\n";
}
