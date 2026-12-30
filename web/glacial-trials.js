import { sunlight } from "./sunlight.js";
import { ageQuery } from "./deep-time-data.js";
import { compareAges } from "./deep-time-search.js";
import { matchingEnds } from "./overlap-windows.js";
import { lagGrid, makeRotation, rotationScores, isOnset } from "./glacial-chronology.js";

const elements = [["precession", "Precession"], ["tilt", "Tilt"], ["ecc", "Eccentricity"]];
const names = new Map([...elements, ["juneFlux", "June-solstice flux"], ["summerTotal", "equinox-to-equinox energy"],
  ["summerExcess", "energy in excess of 275 W/m²"], ["brightEnergy", "energy on bright days"],
  ["brightDays", "number of bright days"]]);
export const trialChoices = [];
// Each orbital variable can be high, low or absent. Remove the empty set.
// The five sunlight measures each contribute an individual high and low.
for (let mask = 1; mask < 27; mask++) {
  trialChoices.push(elements.flatMap(([id], i) => {
    const digit = Math.floor(mask / 3 ** i) % 3;
    return digit ? [id + (digit === 1 ? "Low" : "High")] : [];
  }));
}
for (const { id } of Object.values(sunlight)) trialChoices.push([id + "High"], [id + "Low"]);
export const trialInputs = [...new Set(trialChoices.flat())];

export function choiceLabel(ids) {
  return ids.map(id => (id.endsWith("High") ? "High " : "Low ") +
    names.get(id.replace(/(Low|High)$/, ""))).join(" + ");
}

export const closestLag = lags => lags.reduce((a, b) => Math.abs(a) <= Math.abs(b) ? a : b);

export function matchesChoice(ids, selected) {
  return ids.length + 1 === selected.size && ids.every(id => selected.has(id));
}

// Rank the original and rotated timings against the SAME pool of usable
// placements, with ties. The smallest tail count found at each placement
// lets the reference search choose among all definitions on equal terms.
function tailRanks(counts, excluded, n, minimum) {
  const tail = new Uint32Array(n + 1);
  for (let i = 0; i < minimum.length; i++) {
    if (!excluded[i]) tail[counts[i]]++;
  }
  for (let j = n; j > 0; j--) tail[j - 1] += tail[j];
  for (let i = 0; i < minimum.length; i++) {
    if (!excluded[i] && tail[counts[i]] < minimum[i]) minimum[i] = tail[counts[i]];
  }
  return { fits: counts[0], asGood: tail[counts[0]] };
}

function adjust(rows, key, minimum, accepted) {
  const best = new Uint32Array(accepted + 1);
  for (const count of minimum) if (count <= accepted) best[count]++;
  for (let i = 1; i <= accepted; i++) best[i] += best[i - 1];
  for (const row of rows) row[key].any = best[row[key].asGood];
}

// The 21-sample maximum is a sliding window for each residue modulo
// 1,000 years. Keep the largest unexpired value at the front of the queue.
// This avoids a separate 21-point scan at every year in every series.
export function lagMaxima(values, peaks) {
  const size = peaks.length;
  const step = lagGrid[1] - lagGrid[0];
  const from = lagGrid[0], to = lagGrid.at(-1);
  const index = new Int32Array(Math.ceil(size / step) + lagGrid.length);
  const scores = new Uint16Array(index.length);
  for (let r = 0; r < step; r++) {
    let a = 0, b = 0;
    for (let i = r + from; i < size + to; i += step) {
      const center = i - to;
      const value = values[i < 0 ? i + size : i >= size ? i - size : i];
      while (a < b && index[a] < center + from) a++;
      while (a < b && scores[b - 1] <= value) b--;
      index[b] = i;
      scores[b++] = value;
      if (center >= 0) peaks[center] = scores[a];
    }
  }
}

export function trialStudy(groups, onset, options, progress = () => {}) {
  if (!isOnset(onset.id)) throw new Error("Choose one onset record.");
  const { settings } = compareAges([onset], options);
  const { first, last, width, guaranteed } = settings;
  const base = makeRotation(onset.onsets, settings);
  if (!base) throw new Error("Choose an interval within 0–654 ka that includes an onset and its full offset scan.");
  const { length, splits, scanSize, accepted } = base;
  const zeroMin = new Uint32Array(length).fill(accepted + 1);
  const lagMin = new Uint32Array(length).fill(accepted + 1);
  const peaks = new Uint16Array(length);
  const rows = [];
  for (const ids of trialChoices) {
    const fixed = compareAges(ids.map(id => groups.get(id)), options).scenarios[0];
    const ends = matchingEnds(fixed, width, guaranteed, first, last, false);
    const values = rotationScores(base, ends);
    lagMaxima(values, peaks);
    const zero = tailRanks(values, splits, scanSize, zeroMin);
    const best = tailRanks(peaks, splits, scanSize, lagMin);
    const lags = lagGrid.filter(lag => values[(lag + length) % length] === best.fits);
    rows.push({ ids, zero, best, lags });
    progress(rows.length);
  }
  adjust(rows, "zero", zeroMin, accepted);
  adjust(rows, "best", lagMin, accepted);
  return { onset: onset.id, options, accepted, total: length, scanSize, rows };
}

export function trialCsv(study, snapshot) {
  const { options, onset, rows, accepted, total, scanSize } = study;
  const header = ["onsets", "conditions", "younger_yr_BP", "older_yr_BP", "span_years", "rule",
    "eligible_estimates", "usable_rotations", "total_rotations", "zero_fits", "zero_this_choice",
    "zero_any_choice", "best_fits", "best_this_choice", "best_any_choice", "best_lags_years_positive_later",
    "catalog", "relative_link"];
  const values = rows.map(({ ids, zero, best, lags }) => [onset, ids.join("+"),
    Math.round(options.younger * 1e6), Math.round(options.older * 1e6), Math.round(options.width * 1e6),
    options.rule, scanSize, accepted, total, zero.fits, zero.asGood, zero.any, best.fits, best.asGood, best.any,
    lags.join(" "), snapshot, "deep-time.html?" + ageQuery([...ids, onset], options, snapshot) +
      "&lag=" + closestLag(lags) / 1000 + "#deep-lags"]);
  return [header, ...values].map(row => row.join(",")).join("\r\n") + "\r\n";
}
