import { ageWarnings } from "./deep-time-data.js";
import { archiveComparisons, bandText, evidenceAt, formatAge, isModel, ma, matchingRecords, minimumSpan, modelGrid, spanSensitivity, tick } from "./deep-time-search.js";
import { setPhaseMap } from "./deep-time-phase.js";
import { ageChart, chartBounds } from "./deep-time-chart.js";
import { timingOffsets } from "./deep-time-offsets.js";
import { isOnset } from "./glacial-chronology.js";

const get = id => document.getElementById(id);
const draw = ageChart(get("deep-chart"));
const years = value => Math.abs(value).toLocaleString("en-US") + (value === 1 ? " year" : " years");
const number = value => value.toLocaleString("en-US");
const percent = (part, total) => part && part / total < 0.0005 ? "<0.1%" :
  part < total && part / total >= 0.9995 ? ">99.9%" : (part / total * 100).toFixed(1) + "%";

function element(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

function sourceRow([name, younger, older, source]) {
  const item = document.createElement("li");
  const text = name + " · " + bandText(tick(older), tick(younger)) + " Ma";
  // Imported source labels are untrusted. Only absolute web links are active.
  if (/^https?:\/\/[^/\s]/i.test(source)) {
    const link = element("a", text);
    link.href = source;
    item.append(link);
  } else {
    item.textContent = text + " · " + source;
  }
  return item;
}

export function sourceList(series, credits, replaying) {
  get("deep-source-note").textContent = "Full input records before the age filter. " +
    (credits ? (replaying ? "Saved" : "Catalog") + " snapshot " + credits.snapshot.slice(0, 12) + "." :
      "Only the individual source labels are available.");
  get("deep-sources").replaceChildren(...series.map(group => {
    const block = document.createElement("details");
    const count = group.entries?.length;
    block.append(element("summary", group.label + " · " + group.kind + (count ? " (" + count + ")" : "")));
    if (isModel(group.id)) {
      const link = element("a", "Galactic model and assumptions");
      link.href = "guides/galactic-cadences.html";
      block.append(link);
      return block;
    }
    block.append(element("p", group.clock.replace(/\.$/, "") + ". " + group.note));
    if (group.file && credits) {
      const origin = credits.origins[group.origin];
      const file = credits.files[group.file];
      block.append(element("p", origin.credit + " · " + origin.basis + ". " + origin.note),
        element("code", group.file + " · SHA-256 " + file.sha256));
      if (!replaying) {
        const link = element("a", "Source and reuse notes");
        link.href = "sources/?q=" + group.file + "#credit-" + group.file + "-" + group.origin;
        block.append(link);
      }
    }
    const list = document.createElement("ul");
    list.append(...group.entries.map(sourceRow));
    block.append(list);
    return block;
  }));
}

export function clearResults() {
  draw();
  setPhaseMap([], []);
  get("deep-threshold").textContent = get("deep-limits").textContent = get("deep-empty").textContent = "";
  get("deep-inspector").hidden = get("deep-limit").hidden = get("deep-cloud-scope").hidden = true;
  get("deep-matches").replaceChildren();
  get("deep-matches").closest(".table-scroll").hidden = true;
  get("deep-sensitivity").hidden = true;
  get("deep-archives-check").hidden = true;
  get("deep-offsets").hidden = true;
  get("deep-chart-controls").hidden = true;
  get("deep-band-status").textContent = "";
  get("deep-evidence").replaceChildren();
  get("deep-scale").textContent = "";
}

export function showOffsets(comparison, preferred) {
  const { series, scenarios, settings } = comparison;
  const panel = get("deep-offsets");
  panel.hidden = scenarios.length !== 1 || scenarios[0].some(rows => !rows.length) || settings.first === settings.last;
  if (panel.hidden) return undefined;
  const selector = get("deep-offset-series");
  const moving = series.find(row => row.id === preferred) ??
    series.find(row => isOnset(row.id)) ??
    series.find(row => row.id.startsWith("lr04")) ?? series.find(row => row.id.startsWith("dh2")) ??
    series.find(row => row.id.startsWith("china")) ?? series[0];
  selector.replaceChildren(...series.map(row => new Option(row.label, row.id)));
  selector.value = moving.id;
  const result = timingOffsets(comparison, moving.id);
  const { eligible, total, accepted, observed, atLeast, distribution } = result;
  const withMatches = accepted - (distribution.find(([count]) => count === 0)?.[1] ?? 0);
  const reference = observed ? atLeast : withMatches;
  get("deep-offset-result").textContent = "At their original ages, " + number(observed) + " of " + number(eligible) +
    " records fit. " + number(reference) + " of " + number(accepted) + " usable offsets (" +
    percent(reference, accepted) + ") " + (observed ? "match or exceed that count." : "produce at least one match.");
  get("deep-offset-bars").replaceChildren(...distribution.map(([count, frequency]) => {
    const row = element("div", "");
    if (count === observed) row.className = "observed";
    const name = count + (count === 1 ? " match" : " matches") + (count === observed ? " · actual" : "");
    const track = element("span", "");
    track.className = "track";
    const bar = element("span", "");
    bar.style.width = 100 * frequency / accepted + "%";
    track.append(bar);
    row.title = number(frequency) + " offsets";
    row.append(element("span", name), track, element("span", percent(frequency, accepted)));
    return row;
  }));
  get("deep-offset-note").textContent = "Checked all " + number(total) +
    " whole-year offsets, including zero. Excluded " + number(total - accepted) +
    " that would split a range at the edge of the timeline.";
  return result;
}

function inspect(comparison, time) {
  const { sample, model, groups } = evidenceAt(comparison, time);
  const { series, settings } = comparison;
  get("deep-inspector").hidden = false;
  get("deep-inspect-title").textContent = "Evidence at " + formatAge(time) + " Ma";
  const evidence = get("deep-evidence");
  evidence.replaceChildren();
  if (model) evidence.append(element("p", "Example variant " + (sample + 1) +
    " · radial " + model.radial + ", vertical " + model.vertical + ", phase " + model.phase + " Myr."));
  const list = document.createElement("ul");
  for (const [index, records] of groups.entries()) {
    const row = element("li", "");
    row.append(element("strong", series[index].label), " · ");
    row.append(records.map(record => {
      const age = bandText(record.older, record.younger) + " Ma";
      const clipped = record.older !== record.startDay || record.younger !== record.day;
      return (record.name ? record.name + ", " : "") + age +
        (clipped ? " (inside search bounds " + bandText(record.startDay, record.day) + " Ma)" : "");
    }).join(" / "));
    list.append(row);
  }
  evidence.append(list);
  if (!settings.guaranteed && settings.width) {
    evidence.append(element("p", "Each listed range can contribute at least one age in the highlighted window."));
  }
}

function bandNavigator(comparison) {
  const { bands, settings } = comparison;
  const controls = get("deep-chart-controls");
  const older = get("deep-previous");
  const newer = get("deep-next");
  const zoom = get("deep-zoom");
  const status = get("deep-band-status");
  let active = 0;
  let zoomed = false;
  controls.hidden = get("deep-window-key").hidden = !bands.length;
  get("deep-model-key").hidden = !comparison.variants.length;
  status.textContent = "";
  older.hidden = newer.hidden = bands.length <= 1;

  function show(index) {
    if (!bands[index]) return;
    active = index;
    older.disabled = active === bands.length - 1;
    newer.disabled = active === 0;
    const time = bands[index].last;
    const focused = chartBounds(settings, time);
    zoom.disabled = focused.first === settings.first && focused.last === settings.last;
    if (zoom.disabled) zoomed = false;
    zoom.setAttribute("aria-pressed", String(zoomed));
    zoom.textContent = zoomed ? "Show full timeline" : "Zoom to match";
    const span = zoomed ? focused : settings;
    status.textContent = "Band " + (index + 1) + " of " + bands.length + " · chart shows " +
      bandText(span.first, span.last) + " Ma. " + (zoomed ? "Search and totals unchanged." : "");
    const rows = get("deep-matches").rows;
    for (const [i, row] of Array.from(rows).entries()) {
      row.querySelector("button").setAttribute("aria-pressed", String(i === index));
    }
    inspect(comparison, time);
    draw(comparison, time, zoomed);
  }
  older.onclick = () => show(active + 1);
  newer.onclick = () => show(active - 1);
  zoom.onclick = () => {
    zoomed = !zoomed;
    show(active);
  };
  return show;
}

function changeSpan(span) {
  const input = get("deep-width");
  input.value = ma(span);
  input.dispatchEvent(new Event("input"));
  get("deep-result").focus();
}

function showArchives(comparison, minimum) {
  const rows = archiveComparisons(comparison, minimum);
  get("deep-archives-check").hidden = !rows.length;
  if (!rows.length) return;
  const { width } = comparison.settings;
  const full = rows.at(-1);
  const eachFits = rows.slice(1, -1).every(row => row.bands);
  const n = rows[0].bands;
  let text = "At " + years(width) + ", the orbit alone allows " + n + (n === 1 ? " band" : " bands") +
    " of window end ages. ";
  if (!full.bands && minimum !== null && eachFits) {
    text += "Each archive fits separately. A shared window needs " + years(minimum - width) + " more.";
  } else if (full.bands) {
    text += "One window can include all the selected records.";
  } else if (minimum === null) {
    text += "At least one series lacks a record inside these search bounds.";
  } else {
    text += "Check the required spans for each record below.";
  }
  get("deep-archives-summary").textContent = text;
  const scale = Math.max(1, width, ...rows.map(row => row.minimum ?? 0));
  const list = get("deep-archives-rows");
  list.style.setProperty("--limit", (100 * width / scale) + "%");
  list.replaceChildren(...rows.map(({ label, minimum, bands }) => {
    const item = element("li", "");
    const track = element("span", "");
    track.className = "track";
    const bar = element("span", "");
    bar.style.width = 100 * (minimum ?? 0) / scale + "%";
    track.append(bar);
    const detail = minimum === null ? "No data" : years(minimum) + (bands ? " · fits" : " · too long");
    item.className = bands ? "fits" : "outside";
    item.append(element("span", label), track, element("span", detail));
    return item;
  }));
}

function showSensitivity(comparison, minimum) {
  const { series, variants, settings } = comparison;
  const area = get("deep-sensitivity");
  area.hidden = !series.some(group => !isModel(group.id));
  if (area.hidden) return;
  const columns = spanSensitivity(comparison, minimum);
  area.style.setProperty("--span-count", columns.length);
  const headings = get("deep-spans");
  const body = get("deep-counts");
  headings.replaceChildren();
  body.replaceChildren();
  const title = headings.insertRow();
  const name = element("th", "Selected records");
  name.scope = "col";
  title.append(name);
  for (const column of columns) {
    const cell = element("th", "");
    cell.scope = "col";
    if (column.years === settings.width) {
      cell.className = "current-span";
      cell.textContent = years(column.years);
      cell.setAttribute("aria-current", "true");
    } else {
      const button = element("button", years(column.years));
      button.type = "button";
      button.addEventListener("click", () => changeSpan(column.years));
      cell.append(button);
    }
    title.append(cell);
  }
  columns[0].records.forEach(({ id }, i) => {
    const row = body.insertRow();
    const name = element("th", series.find(item => item.id === id).label);
    name.scope = "row";
    row.append(name);
    for (const column of columns) {
      const { matched, eligible } = column.records[i];
      const cell = row.insertCell();
      if (column.years === settings.width) cell.className = "current-span";
      cell.textContent = eligible ? matched + " / " + eligible : "No records";
    }
  });
  get("deep-count-note").textContent = (variants.length ?
    "Counts include a source record if any one teaching variant works. " : "") +
    "The same broad interval can support several nearby records, so the counts can be statistically dependent.";
}

export function showResults(comparison) {
  const { series, options, variants, scenarios, settings, bands, supporting } = comparison;
  const { first, last, width } = settings;
  const ids = series.map(group => group.id);
  const grid = variants.length ? variants.map(row => row.model) : modelGrid(options.radial, options.vertical, options.phase);
  const records = series.flatMap(group => (group.entries ?? []).filter(
    ([, younger, older]) => tick(older) <= last && tick(younger) >= first));
  setPhaseMap(records, grid);
  get("deep-scale").textContent = "Searching " + years(-first) + " to " + years(-last) +
    " ago with a maximum span of " + years(width) + ".";
  get("deep-cloud-scope").hidden = !ids.includes("lynx") && !ids.includes("lynxWide");
  get("deep-limits").textContent = ageWarnings(ids).join(" ");
  const status = get("deep-result");
  if (bands.length) {
    const age = bands[0].last;
    const scale = ma(age) < 1 ? " (" + number(Math.abs(age) / 1000) + " ka)" : "";
    status.textContent = "Latest matching end age " + formatAge(age) + " Ma" + scale + " · " +
      (variants.length ? supporting + " of " + variants.length + " teaching variants match somewhere in this span."
        : series.length + " selected series support a common window.");
  } else {
    status.textContent = "No joint match within " + years(width) + (variants.length ? " across the 27 teaching variants." : ".");
  }
  const min = minimumSpan(comparison);
  get("deep-limit").hidden = false;
  get("deep-threshold").textContent = min === null
    ? "Widening the span alone cannot produce a match. Check the age bounds and range rule."
    : "Smallest " + (settings.guaranteed ? "guaranteed" : "possible") + " span" +
      (variants.length ? " in any one variant" : "") + " · " + years(min) + " (" + ma(min) + " Myr).";
  const use = get("deep-use-minimum");
  use.hidden = min === null || min === width;
  use.onclick = () => changeSpan(min);
  showArchives(comparison, min);
  showSensitivity(comparison, min);
  const empty = series.filter((_, i) => scenarios.every(scenario => !scenario[i].length));
  get("deep-empty").textContent = empty.length ? "No eligible records for " + empty.map(row => row.label).join(", ") + "." : "";
  const table = get("deep-matches");
  table.replaceChildren();
  table.closest(".table-scroll").hidden = !bands.length;
  const showBand = bandNavigator(comparison);
  for (const [index, band] of bands.entries()) {
    const row = table.insertRow();
    row.insertCell().textContent = bandText(band.first, band.last);
    row.insertCell().textContent = variants.length ? band.count + " / " + variants.length + " variants" : "All selected series";
    const button = element("button", "Inspect " + formatAge(band.last) + " Ma");
    button.type = "button";
    button.addEventListener("click", () => {
      showBand(index);
      get("deep-inspect-title").focus();
    });
    row.insertCell().append(button);
  }
  if (bands.length) showBand(0);
  else {
    get("deep-inspector").hidden = true;
    get("deep-evidence").replaceChildren();
    draw(comparison);
  }
}

export function showDirections(study, choose) {
  const { choices, rows, best, rotations } = study;
  const fits = rows.filter(row => row.fits).length;
  const bestCount = rows.filter(row => row.minimum === best).length;
  const width = Math.round(study.options.width * 1e6);
  const detail = best === null ? "No combination has records for all variables in this age range." :
    "The shortest span is " + years(best) + (bestCount === 1 ? "." : ", shared by " + bestCount + " choices.");
  get("deep-direction-result").textContent = fits + " of " + rows.length + " choices fit within " +
    years(width) + ". " + detail;
  const title = element("tr", "");
  const headings = [...choices.map(field => field.label), "Span (yr)", "End (ka)", "View"];
  for (const label of headings) {
    const cell = element("th", label);
    cell.scope = "col";
    title.append(cell);
  }
  get("deep-direction-head").replaceChildren(title);
  const body = get("deep-direction-rows");
  body.replaceChildren(...rows.map(data => {
    const row = element("tr", "");
    const labels = choices.map(({ ids }, i) => data.ids[i] === ids[0] ? "Low" : "High");
    for (const label of labels) {
      const cell = row.insertCell();
      cell.className = label.toLowerCase();
      cell.textContent = label;
    }
    const span = row.insertCell();
    span.textContent = data.minimum === null ? "No data" : number(data.minimum) + (data.fits ? " · fits" : "");
    if (data.fits) span.className = "fits";
    row.insertCell().textContent = data.endMa === null ? "—" : number(Math.round(data.endMa * 1e6) / 1000);
    const action = row.insertCell();
    if (data.selected) {
      row.setAttribute("aria-current", "true");
      action.textContent = "Current";
    } else {
      const button = element("button", "Open");
      button.type = "button";
      button.setAttribute("aria-label", "Open " + choices.map((c, i) => c.label + " " + labels[i].toLowerCase()).join(", "));
      button.addEventListener("click", () => choose(data.ids));
      action.append(button);
    }
    Array.from(row.cells).forEach((cell, i) => { cell.dataset.field = headings[i]; });
    return row;
  }));
  get("deep-direction-timing").hidden = !rotations.length;
  get("deep-direction-counts").replaceChildren(...rotations.map(row =>
    element("li", row.label + " · " + number(row.withFit) + " of " + number(row.accepted) +
      " usable shifts (" + percent(row.withFit, row.accepted) + ") match or beat " + years(best) + ".")));
}

function lagLabel(value) {
  return value === 0 ? "No timing shift" : Math.abs(value) + " kyr " + (value < 0 ? "earlier" : "later");
}

function showLags({ scanSize, scan, control, rows }) {
  get("deep-lag-check").hidden = !scanSize;
  get("deep-lag-controls").hidden = !scanSize;
  const summary = get("deep-lag-summary");
  if (!scanSize) {
    summary.textContent = "Widen the age bounds. No onset estimates stay within them for the full ±10 kyr scan.";
    return;
  }
  const slider = get("deep-lag");
  const bars = get("deep-lag-bars");
  bars.replaceChildren(...scan.map(({ lagYears, matches }) => {
    const bar = element("span", "");
    bar.style.height = matches / scanSize * 100 + "%";
    bar.title = lagLabel(lagYears / 1000) + " · " + number(matches) + " fits";
    if (!lagYears) bar.className = "zero";
    return bar;
  }));
  function inspectLag() {
    const index = slider.valueAsNumber - Number(slider.min);
    Array.from(bars.children).forEach((bar, i) => bar.classList.toggle("active", i === index));
    const { matches, lagYears } = scan[index];
    const value = lagLabel(lagYears / 1000) + " · " + number(matches) + " of " + number(scanSize) +
      " estimates fit (" + percent(matches, scanSize) + ").";
    get("deep-lag-reading").textContent = value;
    get("deep-lag-events").replaceChildren(...rows.map(({ name, scanEligible, lagMatches }) => {
      const line = element("li", "");
      const bar = element("span", "");
      bar.style.width = (scanEligible ? 100 * lagMatches[index] / scanEligible : 0) + "%";
      line.append(bar, element("b", name), element("span", scanEligible ?
        number(lagMatches[index]) + " / " + number(scanEligible) : "Outside"));
      return line;
    }));
    slider.setAttribute("aria-valuetext", value);
  }
  const unshifted = scan.find(item => item.lagYears === 0).matches;
  const most = Math.max(...scan.map(item => item.matches));
  const best = scan.filter(item => item.matches === most);
  summary.textContent = "With no shift, " + number(unshifted) + " estimates fit. " +
    (best.length === scan.length ? "Every position gives the same count." :
      "The highest count is " + number(most) + (best.length === 1 ?
        " (" + lagLabel(best[0].lagYears / 1000).toLowerCase() + ")" : " at " + best.length + " positions") + ".");
  const rotations = get("deep-lag-rotations");
  const scores = get("deep-lag-scores");
  scores.replaceChildren();
  if (control) {
    const { total, accepted, atZero, atBest } = control;
    rotations.textContent = "Of " + number(total) + " yearly rotations, " + number(accepted) +
      " keep each onset’s range of estimates and all 21 offsets together. This includes the original dates.";
    const line = (label, count, target) => element("li", label + " · " + number(count) + " of " + number(accepted) +
      " rotations (" + percent(count, accepted) + ") reach at least " + number(target) + " fits.");
    scores.append(line("Zero lag only", atZero, unshifted), line("Best of 21 offsets", atBest, most));
  } else {
    rotations.textContent = "For this check, set the older limit to 0.654 Ma or less. That is how far the North Atlantic isotope table extends.";
  }
  bars.onclick = event => {
    const { left, width } = bars.getBoundingClientRect();
    const i = Math.min(scan.length - 1, Math.max(0, Math.floor((event.clientX - left) * scan.length / width)));
    slider.value = String(scan[i].lagYears / 1000);
    inspectLag();
  };
  slider.oninput = inspectLag;
  get("deep-lag-reset").onclick = () => {
    slider.value = "0";
    inspectLag();
    slider.focus();
  };
  slider.value = "0";
  inspectLag();
}

export function showGlacialStudy(comparison, study, swap) {
  const { id, rows, distribution, usable, complete, draws } = study;
  get("deep-onsets").hidden = false;
  const atCenter = rows.filter(row => row.nominal).length;
  const inRange = rows.filter(row => row.nominal !== null).length;
  const bounds = matchingRecords(comparison, comparison.settings.width).find(row => row.id === id);
  const limit = bounds.eligible ? bounds.matched + " of " + bounds.eligible + " published ranges fit. " :
    "No published ranges are eligible. ";
  get("deep-onset-result").textContent = limit + (inRange ? atCenter + " of " + inRange +
    " central ages fit. " : "No central ages are in range. ") + (usable ?
    number(usable - distribution[0]) + " of " + number(usable) + " eligible histories include at least one match." :
    "No age-model estimates are in range.");
  const control = get("deep-onset-switch");
  control.hidden = !swap;
  control.textContent = id === "terminationFull" ? "Include the three starred events" : "Use only the six full terminations";
  control.onclick = swap;
  get("deep-onset-rows").replaceChildren(...rows.map(({ name, yearsBP, nominal, matched, eligible }) => {
    const row = element("li", "");
    const point = element("span", "");
    point.append(element("b", name), " · " + (yearsBP / 1000).toFixed(1) + " ka");
    const track = element("span", "");
    track.className = "track";
    const bar = element("span", "");
    bar.style.width = (eligible ? 100 * matched / eligible : 0) + "%";
    track.append(bar);
    const center = element("span", nominal === null ? "Outside" : nominal ? "Center fits" : "Center misses");
    if (nominal) center.className = "fits";
    const tally = element("span", eligible ? number(matched) + " / " + number(eligible) : "Outside");
    if (eligible) tally.className = "has-count";
    tally.title = eligible ? percent(matched, eligible) + " of eligible model ages fit" : "No estimates in range";
    row.append(point, center, track, tally);
    return row;
  }));
  get("deep-onset-distribution").textContent = usable ? "Histories by number of matching onsets · " +
    distribution.flatMap((count, i) => count ? [number(count) + " with " + i] : []).join(", ") + ". " +
    (complete < draws ? number(complete) + " of " + number(draws) + " histories keep all selected onsets in range." : "") : "";
  showLags(study);
}
