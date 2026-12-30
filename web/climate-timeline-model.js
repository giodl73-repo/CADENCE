// Whole calendar years before 1950. A season is an annotation within the
// source's labeled year, never a fractional date invented for comparison.
import { readAges } from "./deep-time-data.js";

export const fields = ["series", "proxy", "region", "scale", "younger_bp", "older_bp",
  "precision", "value", "unit", "chronology", "source"];
export const example = [fields,
  ["Lake", "Pollen", "North shore", "local", 8050, 8050, "year", 27, "%", "demo A", "Illustration A, fig. 1"],
  ["Lake", "Pollen", "North shore", "local", 8020, 8020, "JJA", 31, "%", "demo A", "Illustration A, fig. 1"],
  ["Lake", "Pollen", "North shore", "local", 7960, 7960, "year", 23, "%", "demo A", "Illustration A, fig. 1"],
  ["Shelf", "Water temperature", "West basin", "regional", 8040, 8040, "year", 11.5, "°C", "demo B", "Illustration B, table 2"],
  ["Shelf", "Water temperature", "West basin", "regional", 8010, 8030, "range", 10.4, "°C", "demo B", "Illustration B, table 2"],
  ["Shelf", "Water temperature", "West basin", "regional", 7970, 7970, "year", 11, "°C", "demo B", "Illustration B, table 2"],
  ["Shoreline", "Retreat", "West basin", "regional", 8000, 8025, "range", "NA", "event", "demo C", "Illustration C, p. 3"]
].map(row => row.join("\t")).join("\n");

const bad = (i, why) => { throw new Error("Row " + (i + 2) + " · " + why); };
const year = s => /^\d{1,9}$/.test(s) && Number(s) <= 550000000;
const decimal = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i;
export function timeline(input, maxGap) {
  if (input.length > 2000000 || !Number.isFinite(maxGap) || maxGap < 0)
    throw new Error("Use at most two million characters and a nonnegative gap.");
  const [header, ...lines] = input.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  if (header !== fields.join("\t") || !lines.length || lines.length > 4000)
    throw new Error("Use the example TSV header and 1–4,000 data rows.");
  const sets = new Map();
  const ages = ["event\tyounger_ma\tolder_ma\tsource"];
  const clean = [header];
  const records = lines.map((line, i) => {
    const cells = line.split("\t").map(x => x.trim());
    if (cells.length !== fields.length || cells.some((x, j) => !x || x.length > 240 ||
      /[\x00-\x1f\x7f"]/.test(x) || (j !== 7 && /^[=+@-]/.test(x))))
      bad(i, "Fill all eleven cells. Avoid quotes, leading formula signs and fields over 240 characters.");
    const [name, proxy, region, scale, low, high, precision, raw, unit, clock, source] = cells;
    if (!year(low) || !year(high) || +low > +high) bad(i, "Use ordered whole ages from 0 to 550 million years BP.");
    if (!["local", "regional", "global"].includes(scale)) bad(i, "Choose local, regional or global.");
    if (+low < +high ? precision !== "range" : !["year", "MAM", "JJA", "SON", "DJF"].includes(precision))
      bad(i, "Use range with unequal bounds or year, MAM, JJA, SON or DJF with equal bounds.");
    if (raw !== "NA" && (!decimal.test(raw) || !Number.isFinite(+raw) || Math.abs(+raw) > 1e30))
      bad(i, "Use a numerical observation or NA for an event.");
    const signature = [proxy, region, scale, unit, clock].join("\t");
    if (!sets.has(name)) sets.set(name, { name, signature, unit, samples: [] });
    const group = sets.get(name);
    if (sets.size > 12 || signature !== group.signature)
      bad(i, "Use up to twelve series. Give a different proxy, place, unit, scale or chronology its own series name.");
    clean.push(cells.join("\t"));
    const record = { name, proxy, region, scale, lo: +low, hi: +high, precision, value: raw === "NA" ? null : +raw,
      unit, clock, source };
    group.samples.push(record);
    const cite = [source, proxy, region, scale, precision, low + "–" + high + " cal yr BP (1950)",
      clock, raw + " " + unit].join(" · ");
    ages.push([name, (+low / 1e6).toFixed(6), (+high / 1e6).toFixed(6), cite].join("\t"));
    return record;
  });
  const groups = [...sets.values()];
  for (const group of groups) {
    group.samples.sort((a, b) => b.hi - a.hi || b.lo - a.lo);
    group.segments = [];
    group.samples.forEach((r, i, all) => {
      const prev = all[i - 1];
      if (prev && prev.lo === prev.hi && r.lo === r.hi && prev.value != null && r.value != null &&
          prev.lo > r.hi && prev.lo - r.hi <= maxGap) group.segments.push([prev, r]);
    });
  }
  const tsv = ages.join("\n") + "\n";
  readAges(tsv); // The actual importer must accept every exported group.
  return { groups, records, younger: Math.min(...records.map(r => r.lo)), older: Math.max(...records.map(r => r.hi)),
    ages: tsv, input: clean.join("\n") + "\n" };
}

export function atYear(records, bp, tolerance) {
  return records.filter(r => r.lo <= bp + tolerance && r.hi >= bp - tolerance);
}

// Sweep possible older endpoints, youngest first. For each series seen so far
// keep its largest feasible younger endpoint. Their minimum limits the window.
// This avoids enumerating the product of up to twelve series.
export function closestSpan(records, whole = false) {
  const series = new Set(records.map(r => r.name));
  if (series.size < 2) return null;
  const enter = whole ? "hi" : "lo", reach = whole ? "lo" : "hi";
  const newestLimit = new Map();
  let best;
  for (const row of records.slice().sort((a, b) => a[enter] - b[enter])) {
    const hi = row[enter];
    newestLimit.set(row.name, Math.max(row[reach], newestLimit.get(row.name) ?? -Infinity));
    if (newestLimit.size !== series.size) continue;
    const lo = Math.min(hi, ...newestLimit.values());
    // Equal spans retain the most recent solution, including point overlaps.
    if (!best || hi - lo < best.years) best = { lo, hi, years: hi - lo };
    if (!best.years) break;
  }
  const chosen = [];
  records.forEach((r, i) => {
    if (series.has(r.name) && r[enter] <= best.hi && r[reach] >= best.lo) {
      chosen.push(i);
      series.delete(r.name);
    }
  });
  return { ...best, chosen };
}

export function publishedTimeline(caves, onsets) {
  const rows = [fields];
  for (const [id, name, place, scope, clock] of [
    ["chinaHigh", "China highs", "Chinese caves", "regional", "Cheng 2016, neighboring sample bracket"],
    ["dh2HighBounds", "Nevada highs", "Devils Hole 2", "local", "Wendt 2025, two-sigma age limits"],
    ["terminationFull", "Onsets", "North Atlantic", "regional", "Hobart 2023, 95% onset limits"],
  ]) {
    for (const [label, lo, hi, cite] of (caves[id] ?? onsets[id]).entries) {
      const event = id === "terminationFull";
      const value = event ? "NA" : label.match(/δ¹⁸O (-?[\d.]+)‰/u)?.[1];
      if (!value) throw new Error("Check the cave isotope labels before importing.");
      rows.push([name, event ? "Benthic decline" : "δ¹⁸O", place, scope, Math.round(lo * 1e6),
        Math.round(hi * 1e6), lo === hi ? "year" : "range", value, event ? "event" : "‰ VPDB",
        clock, label + " · " + cite]);
    }
  }
  return rows.map(row => row.join("\t")).join("\n");
}
