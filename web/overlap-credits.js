import { readEvents } from "./overlap-events.js";

// Tag only packaged records. A derived selection verifies the entire
// input before converting it to dates. Imports never acquire these tags.
export async function archiveEvents(file, response, catalog, convert = text => text) {
  const bytes = await response.arrayBuffer();
  const entry = catalog?.datasets?.find(row => row.file === file);
  if (entry && globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (entry.sha256 !== hex) throw new Error("Archive does not match catalog: " + file);
  }
  const records = readEvents(convert(new TextDecoder().decode(bytes)));
  for (const record of records) record.archive = file;
  return records;
}

// Credits use 1-based inclusive data-row spans in the exported table, excluding
// the header. The hashes describe complete original files, never just this subset.
export function selectedCredits(catalog, records) {
  if (!catalog?.series || !catalog?.datasets || !catalog?.origins) return undefined;
  const datasets = new Map();
  const series = new Map();
  const origins = new Map();
  const byName = new Map(catalog.series.map(item => [item.event, item]));
  const byFile = new Map(catalog.datasets.map(item => [item.file, item]));
  for (const [i, record] of records.entries()) {
    if (!record.archive) continue;
    const item = byName.get(record.event);
    const source = byFile.get(record.archive);
    if (!item || item.file !== record.archive || !source) continue;
    const providers = [item.origin, ...(item.additionalOrigins ?? [])];
    if (providers.some(key => !Object.hasOwn(catalog.origins, key))) continue;
    if (!datasets.has(item.file)) {
      const { file, sha256, reuse } = source;
      datasets.set(file, { file, sha256, reuse, rows: [] });
    }
    const spans = datasets.get(item.file).rows;
    if (spans.at(-1)?.[1] === i) spans.at(-1)[1]++;
    else spans.push([i + 1, i + 1]);
    if (!series.has(item.event)) {
      const { event, file, origin, clock, kind, additionalOrigins } = item;
      series.set(event, { event, file, origin, clock, kind, ...(additionalOrigins && { additionalOrigins }) });
      for (const key of providers) origins.set(key, catalog.origins[key]);
    }
  }
  if (!datasets.size) return undefined;
  return { reviewed: catalog.reviewed, datasets: [...datasets.values()],
    series: [...series.values()], origins: Object.fromEntries(origins) };
}

// Replay uses only embedded metadata. Rebuild row tags so a later export of
// fewer events will retain the right credits and renumber its spans.
export function restoreCredits(credits, records) {
  if (credits === undefined) return;
  const invalid = () => { throw new Error("Invalid archive credits in research bundle."); };
  if (!Array.isArray(credits?.datasets) || !Array.isArray(credits.series) ||
      typeof credits.reviewed !== "string" || !credits.origins || typeof credits.origins !== "object") invalid();
  const files = new Map();
  for (const row of credits.series) {
    if (!row || !["event", "file", "origin", "kind", "clock"].every(key => typeof row[key] === "string") ||
        files.has(row.event) || (row.additionalOrigins !== undefined && !Array.isArray(row.additionalOrigins))) invalid();
    const providers = [row.origin, ...(row.additionalOrigins ?? [])];
    if (new Set(providers).size !== providers.length ||
        providers.some(key => typeof key !== "string" || !Object.hasOwn(credits.origins, key) ||
          typeof credits.origins[key]?.credit !== "string" || typeof credits.origins[key]?.basis !== "string")) invalid();
    files.set(row.event, row.file);
  }
  const seen = new Set();
  for (const source of credits.datasets) {
    if (!source || typeof source.file !== "string" || seen.has(source.file) ||
        !/^[a-f0-9]{64}$/.test(source.sha256) || typeof source.reuse !== "string" ||
        !Array.isArray(source.rows)) invalid();
    seen.add(source.file);
    for (const span of source.rows) {
      if (!Array.isArray(span) || span.length !== 2 || !span.every(Number.isSafeInteger) ||
          span[0] < 1 || span[1] > records.length || span[0] > span[1]) invalid();
      for (let i = span[0] - 1; i < span[1]; i++) {
        const record = records[i];
        if (record.archive || files.get(record.event) !== source.file) invalid();
        record.archive = source.file;
      }
    }
  }
}
