import { comparePeaks, peakCurve, peakMeasures, peakCsv, readHistories } from "./peak-matches.js";

const el = name => document.getElementById("peak-" + name);
const text = (id, s) => { el(id).textContent = s; };
const years = n => n.toLocaleString("en-US") + " years";
const ka = n => (n / 1000).toFixed(2);
const level = n => n === null ? "unavailable" : n.toFixed(1) + " m";
const strength = (value, units) => value.toFixed(units === "GJ/m²" ? 3 : 1);
const closest = (rows, distance) => rows.reduce((a, b) => distance(a) <= distance(b) ? a : b);

function drawPlot({ rows }, selected, units) {
  const svg = el("plot");
  const width = svg.clientWidth, height = 238;
  if (!width) return;
  const sea = el("axis").value === "sea" && !el("axis").options[1].disabled;
  const value = row => sea ? row.level : row.value;
  const values = rows.map(value);
  const bottom = height - 52;
  const min = Math.min(...values), max = Math.max(...values);
  const decimals = max - min < 1 ? 2 : max - min < 10 ? 1 : 0;
  const x = age => 47 + (width - 61) * Math.min(age / 650000, 1);
  const y = v => bottom - (v - min) * (bottom - 36) / (max - min || 1);
  const fragment = document.createDocumentFragment();
  function add(tag, attrs, content) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, v] of Object.entries(attrs)) node.setAttribute(name, v);
    if (content !== undefined) node.textContent = content;
    fragment.append(node);
    return node;
  }
  add("text", { x: 10, y: 17 }, sea ? "Sea level (m)" : units);
  for (let i = 0; i <= 3; i++) {
    const v = min + (max - min) * i / 3;
    add("line", { x1: x(0), x2: x(650000), y1: y(v), y2: y(v) });
    add("text", { x: 37, y: y(v) + 4, "text-anchor": "end" }, v.toFixed(decimals));
    if (max === min) break;
  }
  for (let age = 0; age <= 600; age += width < 480 ? 200 : 100) {
    add("text", { x: x(age * 1000), y: height - 28, "text-anchor": "middle" }, age);
  }
  add("text", { x: width / 2, y: height - 8, "text-anchor": "middle" }, "Thousands of years before 1950");
  const sx = x(selected.age);
  add("path", { d: "M" + sx + " 24V" + (bottom + 10), stroke: "#f5cc91", "stroke-dasharray": "3 4" });
  for (const row of rows) {
    const cx = x(row.age), cy = y(value(row));
    if (!row.included) add("path", { d: "M" + cx + " " + cy + "m-3,-3 l6,6 m0,-6 l-6,6", stroke: "#b2bfca" });
    else if (row.matches.length) add("circle", { cx, cy, r: 5, fill: "#a1ded7" });
    else add("path", { d: "M" + cx + " " + cy + "m0,-4.5 l4.5,4.5 -4.5,4.5 -4.5,-4.5 Z",
      stroke: "#f5cc91", fill: "#0c1722", "stroke-width": 1.6 });
  }
  add("circle", { cx: sx, cy: y(value(selected)), r: 9, fill: "none", stroke: "#fff", "stroke-width": 1.7 });
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  svg.replaceChildren(fragment);
  svg.onclick = event => {
    const clicked = event.clientX - svg.getBoundingClientRect().left;
    const vertical = event.clientY - svg.getBoundingClientRect().top;
    const row = closest(rows, r => Math.hypot(x(r.age) - clicked, y(value(r)) - vertical));
    el("index").value = rows.indexOf(row) + 1;
    el("index").dispatchEvent(new Event("input"));
  };
}

function listRows({ rows }, units) {
  text("unit", units);
  const body = el("table").tBodies[0];
  body.replaceChildren(...rows.map(row => {
    const tr = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = ka(row.age);
    tr.append(heading);
    for (const v of [strength(row.value, units), row.included ? "Yes" : "No", row.matches.join(", ") || "—",
      row.count ?? "—", row.level?.toFixed(1) ?? "—"]) tr.insertCell().textContent = v;
    return tr;
  }));
}

export function installPeakStudy() {
  const params = new URLSearchParams(location.search);
  const controls = ["measure", "events", "rule", "radius", "strength", "lead", "axis"];
  const index = el("index");
  for (const [key, item] of Object.entries(peakMeasures)) el("measure").add(new Option(item.label, key));
  for (const name of controls) {
    const requested = params.get(name === "measure" ? "peak" : name);
    if (Array.from(el(name).options).some(option => option.value === requested)) el(name).value = requested;
  }
  if (params.has("span")) {
    const n = Number(params.get("span"));
    if (n >= 0 && n <= 15000 && n % 500 === 0 && String(n) === params.get("span")) el("width").value = n;
  }
  if (["radius", "strength", "lead"].some(key => el(key).value !== { radius: "1", strength: "100", lead: "20" }[key])) el("more").open = true;

  let age = Number(params.get("at"));
  let wasm, orbit, sea, source, histories, result;
  const curves = new Map();
  function inspect() {
    if (!result) return;
    const { rows, options } = result;
    const { units } = peakMeasures[options.key];
    const row = rows[Number(index.value) - 1];
    age = row.age;
    const hit = row.matches.length ? "Near " + row.matches.join(" and ") :
      "Nearest onset " + row.closest.name + " needs a span of " + years(row.closest.distance);
    const prior = row.level === null ? "" : " Sea level at " + row.seaAge + " ka BP was " + level(row.level) + ".";
    const count = row.count === null ? "" : " " + row.count.toLocaleString("en-US") +
      " of 1,000 fixed-depth age histories match.";
    text("selection", ka(age) + " ka BP · " + strength(row.value, units) + " " + units + " · " + hit + "." +
      (row.included ? "" : " Excluded by rank.") + prior + count);
    index.setAttribute("aria-valuetext", ka(age) + " ka BP");
    drawPlot(result, row, units);
    const share = new URLSearchParams({ peak: options.key, events: options.events, rule: options.rule,
      span: options.width, radius: options.radius, strength: options.strength, lead: options.lead,
      axis: el("axis").value, at: age });
    el("share").href = "compare.html?" + share + "#skipped-peaks";
    text("share", source === "local" ? "Link to settings with packaged orbit" : "Link to this view");
  }

  function refresh() {
    const key = el("measure").value;
    const events = el("events").value;
    const rule = el("rule").value;
    const radius = Number(el("radius").value), width = Number(el("width").value);
    const strength = Number(el("strength").value), lead = Number(el("lead").value);
    text("limit", years(width));
    el("width").setAttribute("aria-valuetext", years(width));
    text("method", key === "table" ? "Historical calculation using the older sector ordering and 1,368 W/m². " +
      (radius === 4 ? "Four neighbors on each side reproduce the published peak indices." :
        "Choose four neighbors on each side to check the published peak indices.") :
      key === "caloric" ? "Energy over the brightest continuous half of a tropical year, using 1,361 W/m²." : "");
    if (!orbit?.length || !wasm) {
      el("results").hidden = true;
      if (orbit) text("status", !orbit.length ? "Load an orbit to compare peaks." : "The Rust sunlight model is unavailable.");
      return;
    }
    const measure = peakMeasures[key];
    if (!curves.has(key)) curves.set(key, peakCurve(wasm, orbit, key));
    const study = comparePeaks(curves.get(key), sea, histories, { key, events, rule, radius, width, strength, lead });
    const { rows, hits, onsets, matched, missed, eligible } = study;
    el("results").hidden = !rows.length;
    if (!rows.length) {
      result = null;
      text("status", "No peaks meet this rule.");
      return;
    }
    result = study;
    const details = ["Each onset and peak counts once."];
    if (eligible < rows.length) details.push("Using " + eligible + " of " + rows.length + " peaks by rank.");
    if (!histories) details.push(histories === null ? "Age histories unavailable. Published ages still work." :
      "Loading age histories…");
    if (!sea.length) details.push("Earlier sea level unavailable.");
    text("status", details.join(" "));
    text("hit-onsets", hits.size + " of " + onsets.length);
    text("hit-peaks", matched.count + " of " + eligible);
    text("misses", missed.count);
    el("omitted").hidden = eligible === rows.length;
    el("axis").options[1].disabled = !sea.length;
    const hasLevels = matched.level !== null && missed.level !== null;
    text("state", hasLevels ? "Median sea level " + lead + " kyr before the peak was " + level(matched.level) +
      " for matches and " + level(missed.level) + " for peaks without a match." :
      sea.length ? "Both groups need at least one peak to compare earlier sea level." : "");
    text("caution", (sea.length && study.overlaps ? "For " + study.overlaps +
      (study.overlaps === 1 ? " matched peak" : " matched peaks") +
      ", the earlier sample could fall during or after onset. " : "") +
      "Lower sea level can indicate more land ice. The records share dating assumptions. A timing match alone cannot show what triggered melting.");
    index.max = rows.length;
    const row = closest(rows, age > 0 && age <= 651000 ? r => Math.abs(r.age - age) : r => -r.value);
    index.value = rows.indexOf(row) + 1;
    listRows(study, measure.units);
    const deep = new URLSearchParams({ example: "sunlight", metric: measure.id, onsets: events,
      rule, width: width / 1e6 });
    el("deep").hidden = !measure.id || radius !== 1 || rule === "central" || strength !== 100 || source === "local";
    el("deep").href = "deep-time.html?" + deep + "#deep-onsets";
    inspect();
  }

  index.addEventListener("input", inspect);
  el("highest").addEventListener("click", () => {
    index.value = result.rows.indexOf(closest(result.rows, row => -row.value)) + 1;
    inspect();
  });
  el("download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([peakCsv(result, source)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cadence-summer-peaks.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  for (const name of controls) el(name).addEventListener("change", refresh);
  el("width").addEventListener("input", refresh);
  window.addEventListener("resize", inspect);
  fetch("data/glacial-onsets.json")
    .then(response => response.ok ? response.json() : null)
    .then(data => { histories = readHistories(data); })
    .catch(() => { histories = null; })
    .then(refresh);
  return (model, rows, levels, orbitType) => {
    if (orbit === rows && sea === levels && source === orbitType) return;
    if (orbit !== rows) curves.clear();
    wasm = model;
    orbit = rows;
    sea = levels;
    source = orbitType;
    refresh();
  };
}
