import { bindData, loadData, tableRows, saveCursor } from "./field-tools.js";
import { byId, tell, csv, download } from "./observatory.js";
import { crossings, compareEpoch, epochs, starName, crossingTsv, partners, handoff, motionComparison,
  targetId, solarEclipse, mercuryEast } from "./mars-crossings-model.js";

const el = key => byId("mars-" + key);
const say = (key, value) => tell("mars-" + key, value);
const ratio = (hits, trials) => trials ? hits + " / " + trials : "—";
const years = era => epochs[era].join("–");
const direction = row => row.direction < 0 ? "West" : "East";
const status = row => !row.used ? "Omitted" : row.boundary ? "Boundary" :
  row.marked ? "Marked" : row.previous ? "Other" : "First";
const form = el("form"), slider = el("index");
let current, options, motion, snapshot;
const choices = ["with", "extra", "days"];

function shareLink() {
  const params = new URLSearchParams(current.settings);
  const block = current.result.windows[slider.valueAsNumber - 1];
  if (block) params.set("marsMark", block.points[0].date);
  if (options) for (const name of choices) params.set(el(name).id, el(name).value);
  el("share").href = "planet-groups.html?" + params + "#mars-star";
}

function updatePartners(save = false) {
  if (!options || !current) return;
  const rows = [options.get(el("with").value)];
  if (el("extra").value) rows.push(options.get(el("extra").value));
  const state = handoff(current.settings, rows, el("days").value, snapshot);
  el("links").hidden = Boolean(state.error);
  if (state.error) {
    say("coverage", state.error);
  } else {
    say("coverage", state.warning || rows.map(r => r.event + " · " + r.first + " to " + r.last).join(". "));
    el("open").href = state.used;
    el("marked").hidden = !current.result.marks.length;
    el("marked").href = state.marked;
  }
  if (save) for (const id of choices) saveCursor(el(id), el(id).id, el(id).value);
  shareLink();
}

function initPartners(catalog) {
  snapshot = catalog.snapshot;
  options = new Map(partners(catalog).map(row => [row.event, row]));
  for (const name of ["with", "extra"]) {
    const groups = new Map();
    for (const { topic, event } of options.values()) {
      if (!groups.has(topic)) {
        const group = document.createElement("optgroup");
        group.label = topic;
        groups.set(topic, group);
        el(name).append(group);
      }
      groups.get(topic).append(new Option(event, event));
    }
  }
  const params = new URLSearchParams(location.search);
  el("with").value = params.get("mars-with") ?? solarEclipse;
  el("extra").value = params.get("mars-extra") ?? "";
  el("days").value = params.get("mars-days") ?? "7";
  if (el("extra").selectedIndex < 0) el("with").value = "";
  for (const name of choices) el(name).addEventListener("input", () => updatePartners(true));
  for (const example of ["three", "clear"]) {
    el(example).addEventListener("click", () => {
      el("with").value = solarEclipse;
      el("extra").value = example === "three" ? mercuryEast : "";
      el("days").value = "7";
      updatePartners(true);
    });
  }
}

function showBlock(save = false) {
  const { result } = current;
  const n = result.windows.length;
  el("view").hidden = !n;
  if (n) {
    const index = slider.valueAsNumber - 1;
    const { points, drift, counts, match, shift, close } = result.windows[index];
    const tiles = counts.map((value, i) => {
      const cell = document.createElement("div");
      cell.setAttribute("role", "listitem");
      const start = document.createElement("small"), end = document.createElement("small");
      const number = document.createElement("b");
      start.textContent = points[i].year;
      number.textContent = value;
      end.textContent = points[i + 1].year;
      cell.setAttribute("aria-label", value + " intervening crossings from " + start.textContent + " to " + end.textContent);
      cell.append(start, number, end);
      return cell;
    });
    el("pattern").replaceChildren(...tiles);
    el("pattern").classList.toggle("miss", !match);
    const sequence = shift < 0 ? "Different counts" : shift === 0 ? "Original order" : "Same cycle, shifted start";
    const gap = Math.abs(drift).toLocaleString("en-US", { maximumFractionDigits: 2 });
    say("span", points[0].date + " to " + points[5].date + ". " + sequence + ". " +
      gap + " days " + (drift < 0 ? "short of" : "over") + " 79 sidereal years. " +
      (match ? "Match." : close ? "Only the time fits." : "Outside the time limit."));
    say("position", (index + 1) + " / " + n);
    slider.setAttribute("aria-valuetext", "Gap ending on " + points[0].date);
    if (save) saveCursor(slider, "marsMark", points[0].date);
  }
  shareLink();
}

function advance(wanted) {
  const { windows } = current.result;
  const i = slider.valueAsNumber;
  for (let distance = 0; distance < windows.length; distance++) {
    const at = (i + distance) % windows.length;
    if (windows[at].match === wanted) {
      slider.value = at + 1;
      showBlock(true);
      return;
    }
  }
}

slider.addEventListener("input", () => showBlock(true));
el("hit").addEventListener("click", () => advance(true));
el("miss").addEventListener("click", () => advance(false));

function renderRows(result, settings) {
  const { marsEra, marsStar, marsLoop, marsBand, marsTolerance } = settings;
  const rows = result.rows;
  tableRows(el("table"), rows.map(row => [row.date, direction(row), row.separation.toFixed(3) + "°",
    row.calendar ?? "—", row.elapsed?.toFixed(4) ?? "—", status(row)]));
  for (const [i, row] of rows.entries()) {
    if (row.marked) el("table").rows[i].className = "mars-mark";
  }
  const key = "mars-" + marsStar + "-" + marsEra;
  const compare = motion && [targetId, "frozen"].includes(marsStar);
  el("motion").hidden = !compare;
  if (compare) {
    const largest = rows.reduce((a, b) => Math.abs(motion.get(a.jd).hours) > Math.abs(motion.get(b.jd).hours) ? a : b);
    const hours = motion.get(largest.jd).hours;
    const days = rows.filter(row => motion.get(row.jd).changed).length;
    say("motion", "Stellar motion changes the calendar date of " + days + " of " + rows.length +
      " crossings. The largest time shift is at the " + largest.date + " crossing. The moving-star result is " +
      Math.abs(hours).toFixed(2) + " hours " + (hours < 0 ? "earlier" : "later") + " than the fixed-star result.");
  }
  csv("mars-csv", key, ["star_or_variant", "era", "loops", "interval_rule", "days_allowed", "jd_tdb",
    "date_tdb", "direction", "separation_deg", "in_triple", "used", "previous_used_jd_tdb",
    "calendar_days", "elapsed_days", "classification", "moving_minus_fixed_hours"], rows.map(r => [marsStar, marsEra, marsLoop,
    marsBand, marsTolerance, r.jd.toFixed(6), r.date, direction(r), r.separation, +r.inLoop, +r.used,
    r.previous?.toFixed(6), r.calendar, r.elapsed?.toFixed(6), status(r), compare ? motion.get(r.jd).hours.toFixed(6) : ""]));
  download("mars-tsv", key + ".tsv", crossingTsv(result, marsStar, marsLoop, marsBand, false), "text/tab-separated-values");
  el("short").hidden = !result.marks.length;
  if (result.marks.length) {
    download("mars-short", key + "-marked.tsv", crossingTsv(result, marsStar, marsLoop, marsBand, true),
      "text/tab-separated-values");
  }
}

async function loadCrossings() {
  const [data, catalog] = await Promise.all([loadData("mars-crossings.json"), loadData("catalog.json").catch(() => null)]);
  motion = motionComparison(data);
  if (catalog) initPartners(catalog);
  else {
    say("coverage", "The calendar catalog is unavailable. Use the TSV downloads in Find overlaps.");
    for (const id of [...choices, "three", "clear"]) el(id).disabled = true;
  }
  return data;
}

bindData(form, loadCrossings(), (data, settings) => {
  const { marsEra, marsStar, marsLoop, marsBand } = settings;
  const tolerance = Number(settings.marsTolerance);
  const read = key => crossings(data[key].events, marsLoop, marsBand);
  const series = read(marsStar);
  const result = compareEpoch(series, marsEra, tolerance);
  const { windows, pairs, matches, doubles, rows, marks, west, used } = result;
  const saved = new URLSearchParams(location.search).get("marsMark");
  const found = windows.findIndex(w => w.points[0].date === saved);
  slider.max = Math.max(1, windows.length);
  slider.value = Math.max(0, found) + 1;
  slider.disabled = windows.length < 2;
  el("hit").disabled = !matches || windows.length < 2;
  el("miss").disabled = matches === windows.length || windows.length < 2;
  current = { settings, result };
  say("count", starName(marsStar) + " · " + years(marsEra) + ". " + rows.length + " crossings, " +
    west + " westward. Used " + used + " and marked " + marks.length + " gaps.");
  const score = windows.length === 1 ? "The only window " + (matches ? "matches. " : "misses. ") :
    matches + " of " + windows.length + " windows match. ";
  const twice = pairs.length === 1 ? "The only pair of consecutive cycles " + (doubles ? "matches." : "misses.") :
    pairs.length ? doubles + " of " + pairs.length + " longer windows contain a double." :
    "Eleven marked gaps are needed to test two cycles together.";
  say("score", windows.length ? score + twice : "A single test needs at least six marked gaps.");
  showBlock();
  tableRows(el("eras"), ["earlier", "reported", "later"].map(era => {
    const v = compareEpoch(series, era, tolerance);
    return [years(era), v.marks.length, ...[v.ordered, v.timed, v.matches].map(n => ratio(n, v.windows.length)),
      ratio(v.doubles, v.pairs.length)];
  }));
  const headings = el("eras").closest("table").tHead.rows[0].cells;
  for (const row of el("eras").rows) {
    for (const cell of row.cells) cell.dataset.label = headings[cell.cellIndex].textContent;
  }
  say("method", years(marsEra) + " · Same gap rule, loop treatment and time allowance throughout. " +
    "A dash means too few marked gaps for that test.");
  tableRows(el("controls"), [...form.elements.marsStar.options].map(({ value: k }) => {
    const v = compareEpoch(read(k), marsEra, tolerance);
    return [starName(k), data[k].latitude.toFixed(2) + "°", v.west, v.marks.length,
      ratio(v.matches, v.windows.length), ratio(v.doubles, v.pairs.length)];
  }));
  renderRows(result, settings);
  updatePartners();
});
