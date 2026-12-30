import { ageFiles, textField, validEntry, validateOptions } from "./deep-time-data.js";
import { timingOffsets } from "./deep-time-offsets.js";
import { glacialStudy, validOnsets } from "./glacial-chronology.js";
import { compareAges, isModel, ma, makeVariants, matchingRecords, modelGrid, validAge } from "./deep-time-search.js";

const format = "CADENCE deep-time comparison";
const units = "Ma ago, span in Myr, whole-year grid";
const digest = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const own = (value, key) => object(value) && Object.hasOwn(value, key);
const keysMatch = (value, keys) => object(value) && Object.keys(value).length === keys.size &&
  Object.keys(value).every(key => keys.has(key));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function requireData(ok, message) {
  if (!ok) throw new Error(message);
}

// Only the inputs actually used by this comparison get credits. In particular,
// matching a local series by name would let an import inherit an archive credit.
export function ageCredits(catalog, series) {
  if (!catalog?.ageSeries || !catalog?.deepTimeInputs) return undefined;
  const files = new Map();
  const origins = new Map();
  for (const group of series) {
    if (!group.file) continue;
    const metadata = catalog.ageSeries.find(row => row.id === group.id && row.file === group.file);
    const dataset = catalog.datasets.find(row => row.file === group.file);
    const origin = catalog.origins[group.origin];
    if (!dataset || !origin || metadata?.origin !== group.origin) return undefined;
    const { file, sha256, reuse, derivedFrom } = dataset;
    files.set(file, { sha256, reuse, ...(derivedFrom && { derivedFrom }) });
    origins.set(group.origin, origin);
  }
  return { snapshot: catalog.snapshot, inputs: catalog.deepTimeInputs, reviewed: catalog.reviewed,
    files: Object.fromEntries(files), origins: Object.fromEntries(origins) };
}

export function recordedResults(comparison) {
  const chronology = glacialStudy(comparison);
  return {
    bands: comparison.bands.map(b => [ma(b.last), ma(b.first), b.count]),
    byVariant: comparison.results.map(ranges => ranges.map(([start, end]) => [ma(end), ma(start)])),
    records: matchingRecords(comparison, comparison.settings.width),
    ...(chronology && { chronology }),
  };
}

export function makeBundle(comparison, credits, baseline, offsets) {
  const { options, series, variants } = comparison;
  return { format, schema: 1, units, options, series, variants, result: recordedResults(comparison),
    ...(credits && { credits }), ...(baseline && { baseline }), ...(offsets && { offsets }) };
}

function checkGroups(series) {
  const message = "Invalid or incomplete age series in this bundle.";
  requireData(Array.isArray(series) && series.length >= 2, message);
  const ids = new Set();
  for (const group of series) {
    requireData(object(group) && ["id", "label", "topic", "kind"].every(key => textField(group[key])), message);
    const { id, file, label, entries } = group;
    requireData(validOnsets(group), "Invalid or incomplete glacial age histories in this bundle.");
    requireData(!ids.has(id), "A series appears twice in this bundle.");
    ids.add(id);
    if (isModel(id)) {
      requireData(!own(group, "file") && !own(group, "entries") && !own(group, "origin"), message);
      continue;
    }
    requireData(textField(group.clock) && textField(group.note) &&
      Array.isArray(entries) && entries.length && entries.every(validEntry), message);
    if (id.startsWith("custom:")) {
      requireData(id === "custom:" + label && !own(group, "file") && !own(group, "origin"), message);
    } else {
      requireData(/^[A-Za-z][A-Za-z0-9]*$/.test(id) && ageFiles.includes(file) && textField(group.origin), message);
    }
  }
  return [...ids];
}

function checkCredits(credits, series) {
  if (credits === undefined) return;
  const message = "Invalid source credits in this age bundle.";
  const records = series.filter(group => group.file);
  const files = new Set(records.map(group => group.file));
  const origins = new Set(records.map(group => group.origin));
  requireData(object(credits) && digest(credits.snapshot) && textField(credits.reviewed) &&
    keysMatch(credits.files, files) && keysMatch(credits.origins, origins) &&
    object(credits.inputs) && digest(credits.inputs["deep-time-search.js"]) &&
    Object.values(credits.inputs).every(digest), message);
  for (const entry of Object.values(credits.files)) {
    requireData(object(entry) && digest(entry.sha256) && textField(entry.reuse) &&
      (!own(entry, "derivedFrom") || (object(entry.derivedFrom) && Object.values(entry.derivedFrom).every(digest))), message);
  }
  for (const entry of Object.values(credits.origins)) {
    requireData(object(entry) && ["credit", "status", "basis", "note"].every(key => textField(entry[key])) &&
      object(entry.refs) && Object.values(entry.refs).every(ref => textField(ref) && ref.startsWith("https://")), message);
  }
  for (const group of records) {
    const refs = new Set(Object.values(credits.origins[group.origin].refs));
    requireData(group.entries.every(row => refs.has(row[3])), message);
  }
}

function checkVariants(variants, ids, options) {
  const message = "Invalid Galactic teaching variants in this bundle.";
  const modelIds = new Set(ids.filter(isModel));
  const grid = modelGrid(options.radial, options.vertical, options.phase);
  requireData(Array.isArray(variants) && variants.length === (modelIds.size ? grid.length : 0), message);
  for (const [i, item] of variants.entries()) {
    requireData(object(item) && object(item.model) && keysMatch(item.ages, modelIds) &&
      Object.keys(grid[i]).every(key => grid[i][key] === item.model[key]), message);
    for (const id of modelIds) {
      const ages = item.ages[id];
      requireData(Array.isArray(ages) && ages.length && ages.every((age, j) =>
        validAge(age) && (!j || age > ages[j - 1])), message);
    }
  }
}

// Replay stored ages even if a future model implementation changes. Stored
// results are for comparison only. Recompute the interval sweep locally.
export function restoreBundle(value) {
  requireData(object(value) && value.format === format && value.schema === 1 && value.units === units &&
    object(value.options) && object(value.result), "Choose a CADENCE Deep Time comparison JSON file.");
  const options = validateOptions(value.options);
  const ids = checkGroups(value.series);
  checkVariants(value.variants, ids, options);
  checkCredits(value.credits, value.series);
  const comparison = compareAges(value.series, options, value.variants);
  const fresh = makeVariants(ids, options);
  const variantsChanged = fresh.some((variant, index) =>
    Object.keys(variant.ages).some(key => !same(variant.ages[key], value.variants[index].ages[key])));
  const result = recordedResults(comparison);
  const resultChanged = !same(result.bands, value.result.bands) || !same(result.byVariant, value.result.byVariant) ||
    !same(result.records, value.result.records) || !same(result.chronology, value.result.chronology);
  if (own(value, "baseline")) {
    const baseline = value.baseline;
    requireData(object(baseline) && ["accepted", "atLeast", "observed"].every(key =>
      Number.isInteger(baseline[key]) && baseline[key] >= 0) && baseline.accepted <= 99 &&
      baseline.atLeast <= baseline.accepted && baseline.observed <= comparison.results.length,
    "Invalid timing-shift result in this bundle.");
  }
  let offsets, offsetsChanged = false;
  if (own(value, "offsets")) {
    requireData(object(value.offsets) && textField(value.offsets.id), "Missing offset series in this bundle.");
    offsets = timingOffsets(comparison, value.offsets.id);
    offsetsChanged = Object.keys(offsets).some(key => !same(offsets[key], value.offsets[key]));
  }
  return { comparison, credits: value.credits, variantsChanged, resultChanged, baseline: value.baseline,
    ...(offsets && { offsets, offsetsChanged }) };
}
