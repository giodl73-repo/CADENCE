import { galacticEventLabels } from "./galactic-events.js";
import { isModel, validAge } from "./deep-time-search.js";
import { isOnset, validOnsets } from "./glacial-chronology.js";
import { sunlightMeasures } from "./sunlight.js";
export { sunlightMeasures };

export const ageFiles = ["earth-history.json", "orbital-ages.json", "lr04-untuned.json", "cave-ages.json", "glacial-onsets.json"];
export const lr04Ids = ["lr04High", "lr04Low"];
function pairs(ids, suffix) {
  return new Map(ids.flatMap(id => [[id, id + suffix], [id + suffix, id]]));
}
export const pairedAge = pairs(lr04Ids, "Untuned");
export const pairedBounds = pairs(["dh2High", "dh2Low"], "Bounds");

// Never combine the same underlying record with itself when switching versions.
function alternative(ids, pairs, suffix) {
  const paired = ids.filter(id => pairs.has(id));
  if (!paired.length || new Set(paired.map(id => id.endsWith(suffix))).size !== 1) return null;
  return ids.map(id => pairs.get(id) ?? id);
}
export const alternativeChronology = ids => alternative(ids, pairedAge, "Untuned");
export const alternativeBounds = ids => alternative(ids, pairedBounds, "Bounds");
export const defaults = { younger: 65, older: 67, width: 0.02, rule: "possible", radial: 160, vertical: 68, phase: 8 };
export const presets = {
  earth: [["chicxulub", "kpg", "deccan"], 65, 67, 0.02],
  galactic: [["plane", "inner", "extinction"], 220, 280, 10],
  cloud: [["lynx", "iron60", "northernIce"], 0.5, 3.5, 0],
  "cloud-mpt": [["lynx", "mpt"], 0.5, 3.5, 0],
  ice: [["lgm", "lr04High", "periDecember"], 0.01, 0.035, 0.003],
  cycles: [["precessionHigh", "tiltLow", "eccHigh", "lr04High"], 0, 0.8, 0.005],
  caves: [["precessionHigh", "tiltLow", "eccHigh", "chinaHigh", "dh2Low"], 0.026, 0.582, 0.005],
  archives: [["precessionHigh", "tiltLow", "eccHigh", "lr04High", "chinaHigh", "dh2Low"], 0.026, 0.582, 0.005],
  terminations: [["precessionLow", "tiltHigh", "terminationFull"], 0, 0.65, 0.005],
  sunlight: [["juneFluxHigh", "terminationFull"], 0, 0.65, 0.005],
  caloric: [["caloricSummerHigh", "precessionLow", "tiltHigh", "terminationFull"], 0, 0.65, 0.005],
};

export function presetSelection(name, params) {
  const [ids, younger, older, width] = presets[name];
  let choice = ids;
  if (params?.get("chronology") === "untuned") choice = alternativeChronology(choice) ?? choice;
  if (params?.get("dh2") === "bounds") choice = alternativeBounds(choice) ?? choice;
  if (params?.get("onsets") === "all") choice = choice.map(id => isOnset(id) ? "terminationAll" : id);
  if (name === "sunlight" && sunlightMeasures.some(([id]) => id === params?.get("metric"))) {
    choice = [params.get("metric") + "High", choice[1]];
  }
  return { ids: choice, options: { ...defaults, younger, older, width } };
}

export function validateOptions(values) {
  if (![values.younger, values.older, values.width].every(validAge) || values.older < values.younger) {
    throw new Error("Use ages and a span from 0 to 550, in whole years (0.000001 Ma). Keep the older bound at or above the younger bound.");
  }
  if (!["possible", "guaranteed"].includes(values.rule)) throw new Error("Choose an age-range rule.");
  for (const [key, min, max] of [["radial", 130, 190], ["vertical", 45, 95], ["phase", -25, 25]]) {
    if (!Number.isInteger(values[key]) || values[key] < min || values[key] > max) {
      throw new Error("Check the teaching-model settings. Use a whole number from " + min + " to " + max + " for " + key + ".");
    }
  }
  return Object.fromEntries(Object.keys(defaults).map(key => [key, values[key]]));
}

export function ageQuery(ids, values, snapshot) {
  const params = new URLSearchParams(values);
  for (const id of ids) params.append("event", id);
  if (!ids.length) params.append("event", "");
  if (snapshot) params.set("catalog", snapshot);
  return params;
}

export function ageWarnings(ids) {
  const notes = [];
  if (ids.includes("lynx") && ids.includes("lynxWide")) {
    notes.push("Both Lynx selections describe the same proposed encounter. Try one at a time.");
  }
  if (ids.includes("boundaries") && ids.includes("kpg")) {
    notes.push("The chart and dated K–Pg horizon refer to the same boundary.");
  }
  if (ids.includes("localCloud")) notes.push("The two cloud-entry ages are alternatives for one event.");
  if (ids.some(id => lr04Ids.includes(id))) {
    notes.push("The LR04 chronology is orbitally tuned. Its isotope signal reflects ice volume and deep-water temperature.");
  }
  if (ids.some(id => pairedAge.has(id) && id.endsWith("Untuned"))) {
    notes.push(ids.some(id => lr04Ids.includes(id)) ?
      "These LR04 series use the same stack on two chronologies. Check one age model at a time." :
      "Untuned ages use a sedimentation model. The isotope measurements and the selected peaks are unchanged.");
  }
  if (ids.some(id => id === "chinaHigh" || id === "chinaLow")) {
    notes.push("Chinese cave samples trace regional monsoon conditions. Their brackets show sample spacing.");
  }
  if (ids.some(id => pairedBounds.has(id))) {
    notes.push(!alternativeBounds(ids) ?
      "The two Devils Hole 2 bounds reuse the same samples. Test one definition at a time." :
      ids.some(id => pairedBounds.has(id) && id.endsWith("Bounds")) ?
        "Devils Hole 2 uses reported 2σ age bounds. The errors can be correlated." :
        "Devils Hole 2 uses neighboring sample ages. Try the 2σ dating bounds too.");
  }
  if (ids.some(isOnset)) {
    notes.push("North Atlantic onsets use published 95% limits. The separate age-model test keeps onset depths fixed.");
    if (ids.filter(isOnset).length > 1) notes.push("The six full onsets also appear in the nine-event set. Choose one set at a time.");
    if (ids.some(id => id.startsWith("china"))) notes.push("Asian monsoon cave records help date the North Atlantic stack. The two chronologies share evidence.");
    if (ids.some(id => id.startsWith("lr04"))) notes.push("The North Atlantic stack used LR04 as an initial alignment target.");
    if (ids.some(isModel)) notes.push("Remove Galactic variants to run the separate 1,000-chronology test.");
  }
  const solarIds = ids.filter(id => sunlightMeasures.some(([key]) => id === key + "High" || id === key + "Low"));
  if (solarIds.length) notes.push("Sunlight at 65° N is calculated above the atmosphere. Temperature and ice loss also depend on local climate.");
  if (solarIds.length + ids.filter(id => /^(peri[A-Z]|precession|tilt|ecc)/.test(id)).length > 1) {
    notes.push("These orbital features come from the same La2004 solution.");
  }
  if (ids.some(isModel)) notes.push("Galactic variant counts show sensitivity to the selected parameters. No probabilities are assigned.");
  return notes;
}

export const textField = value => typeof value === "string" && value.trim() !== "" &&
  value.length <= 4096 && !/[\u0000-\u001f\u007f]/.test(value);

export const validEntry = row => Array.isArray(row) && row.length === 4 && textField(row[0]) &&
  validAge(row[1]) && validAge(row[2]) && row[1] <= row[2] && textField(row[3]);

export function readAges(text) {
  const [header, ...rows] = text.replace(/^\uFEFF/, "").replace(/[\r\n]+$/, "").split(/\r?\n/);
  if (header !== "event\tyounger_ma\tolder_ma\tsource" || !rows.length) throw new Error("Use the four TSV columns shown above.");
  const incoming = new Map();
  const decimal = /^(?:\d+\.?\d*|\.\d+)$/;
  for (const [index, row] of rows.entries()) {
    const cells = row.split("\t").map(value => value.trim());
    const [name, first, last, source] = cells;
    const entry = [name, Number(first), Number(last), source];
    if (cells.length !== 4 || !decimal.test(first) || !decimal.test(last) || !validEntry(entry) || name.length > 240) {
      throw new Error("Check row " + (index + 2) + ". Supply a name, two ages from 0 to 550 Ma in whole years, and a source.");
    }
    const id = "custom:" + name;
    if (!incoming.has(id)) incoming.set(id, {
      id, label: name, kind: "Local import", topic: "Your records", clock: "Ma ago as supplied",
      note: "Verify the time origin, source and dating uncertainty in the imported record.", entries: [],
    });
    incoming.get(id).entries.push(entry);
  }
  return incoming;
}

export function modelSeries(id) {
  return { id, label: galacticEventLabels[id], kind: "Teaching model", topic: "Galactic motion" };
}

export async function loadGroupFile(file, response, catalog) {
  if (!response?.ok) throw new Error("Could not load " + file + ".");
  const bytes = await response.arrayBuffer();
  const info = catalog?.datasets?.find(row => row.file === file);
  if (catalog && !info?.ages) throw new Error("Refresh the catalog for " + file + ".");
  if (info && globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (hash !== info.sha256) throw new Error("File differs from catalog. Reload before using " + file + ".");
  }
  const groups = JSON.parse(new TextDecoder().decode(bytes));
  return Object.entries(groups).map(([id, group]) => {
    if (isModel(id) || !/^[A-Za-z][A-Za-z0-9]*$/.test(id) || !group.entries?.length ||
        !group.entries.every(validEntry)) throw new Error("Invalid age records in " + file + ".");
    const record = { ...group, id, file };
    if (!validOnsets(record)) throw new Error("Invalid glacial chronologies in " + file + ".");
    return record;
  });
}

export async function loadAgeSources() {
  const request = path => fetch("data/" + path).catch(() => null);
  const files = ageFiles.map(request);
  const response = await request("catalog.json");
  const data = response?.ok ? await response.json().catch(() => null) : null;
  const catalog = data?.schema === 2 && data.ageSeries && data.deepTimeInputs ? data : undefined;
  const groups = new Map();
  const errors = [];
  for (const [i, file] of ageFiles.entries()) {
    try {
      for (const series of await loadGroupFile(file, await files[i], catalog)) groups.set(series.id, series);
    } catch (error) {
      errors.push(error.message);
    }
  }
  for (const id of Object.keys(galacticEventLabels)) groups.set(id, modelSeries(id));
  return { groups, catalog, errors };
}
