import { bindComparison, loadData, plot, plotFraction, tableRows } from "./field-tools.js";
import { byId, tell, tint, download, playback } from "./observatory.js";
import { timeline, atYear, example, publishedTimeline, closestSpan } from "./climate-timeline-model.js";

const form = byId("records-form"), input = byId("observations"), cursor = byId("focus");
const saved = new URLSearchParams(location.search);
const getCaves = async () => publishedTimeline(...await Promise.all(
  ["cave-ages.json", "glacial-onsets.json"].map(loadData)));
const format = n => n.toLocaleString("en-US");
let sample = "demo", restart = true;
input.value = example;
if (saved.get("sample") === "caves") {
  byId("records").inert = true;
  try {
    input.value = await getCaves();
    sample = "caves";
  } catch {
    tell("open-status", "Published data unavailable. Showing the illustration. Try loading the caves again.");
  } finally {
    byId("records").inert = false;
  }
}
let data, margin = 0, charts = [];
function saveView() {
  const url = new URL(location.href);
  if (sample === "caves") url.searchParams.set("sample", sample);
  else url.searchParams.delete("sample");
  if (sample) url.searchParams.set("age", cursor.value);
  else url.searchParams.delete("age");
  if (url.href !== location.href) history.replaceState(null, "", url);
}

function compareWindows() {
  byId("closest-windows").hidden = data.groups.length < 2;
  const lines = data.input.split("\n");
  for (const [key, whole] of [["meet", false], ["cover", true]]) {
    const best = closestSpan(data.records, whole);
    const a = byId(key + "-tsv");
    if (!best) {
      if (a.protocol === "blob:") URL.revokeObjectURL(a.href);
      a.removeAttribute("href");
      byId("inspect-" + key).onclick = null;
      continue;
    }
    const label = whole ? "Whole ranges" : "Closest possible dates";
    tell(key + "-summary", label + " · " + format(best.years) + (best.years === 1 ? " year" : " years") +
      " · " + format(best.lo) + (best.years ? "–" + format(best.hi) : "") + " cal yr BP.");
    download(key + "-tsv", "timeline-" + key + ".tsv",
      [lines[0], ...best.chosen.map(i => lines[i + 1])].join("\n") + "\n", "text/tab-separated-values");
    byId("inspect-" + key).onclick = () => {
      stop();
      cursor.value = Math.floor((best.lo + best.hi) / 2);
      form.elements.margin.value = Math.ceil(best.years / 2);
      form.requestSubmit();
      cursor.focus();
    };
  }
}
function draw() {
  if (!data) return;
  const bp = cursor.valueAsNumber;
  const matches = atYear(data.records, bp, margin);
  tell("focus-age", bp.toLocaleString("en-US") + " cal yr BP · " + matches.length +
    " record(s) intersect ±" + margin + " yr.");
  tableRows(byId("selected-records"), matches.map(r => [r.name, r.proxy, r.region + " · " + r.scale,
    r.lo === r.hi ? r.lo : r.lo + "–" + r.hi, r.precision, r.value == null ? "Event" : r.value + " " + r.unit,
    r.clock, r.source]));
  const span = data.older - data.younger;
  for (const { canvas, group, i } of charts) {
    const v = group.samples.map(r => r.value).filter(Number.isFinite);
    const min = v.length ? Math.min(...v) : 0, max = v.length ? Math.max(...v) : 1;
    plot(canvas, (ctx, { left, right, top, bottom, x, y, width }) => {
      const side = i % 2 && width > 530;
      const X = t => x(span ? (data.older - t) / span : 0.5) - (side ? left - 22 : 0);
      const Y = n => y(n == null || max === min ? .5 : .1 + .8 * (n - min) / (max - min));
      ctx.strokeStyle = "#3a5363";
      ctx.fillStyle = "#c4d7e2";
      for (const level of new Set(v.length ? [min, (min + max) / 2, max] : [])) {
        ctx.beginPath(); ctx.moveTo(X(data.older), Y(level)); ctx.lineTo(X(data.younger), Y(level)); ctx.stroke();
        ctx.textAlign = side ? "left" : "right";
        ctx.fillText(String(+level.toPrecision(4)), side ? X(data.younger) + 4 : left - 4, Y(level) - 5, left - 5);
      }
      ctx.textAlign = "center";
      const steps = width < 560 ? 2 : 4;
      for (const t of new Set(Array.from({ length: steps + 1 }, (_, j) => Math.round(data.older - span * j / steps)))) {
        ctx.textAlign = t === data.younger ? "right" : t === data.older ? "left" : "center";
        ctx.fillText(String(t), X(t), bottom + 19, (right - left) / steps);
      }
      ctx.textAlign = "center";
      ctx.fillText("Calendar years BP", x(.5), bottom + 42);
      ctx.fillStyle = "#ffffff15";
      ctx.fillRect(X(Math.min(data.older, bp + margin)), top,
        X(Math.max(data.younger, bp - margin)) - X(Math.min(data.older, bp + margin)), bottom - top);
      ctx.strokeStyle = "#e8eff2";
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(bp), top); ctx.lineTo(X(bp), bottom); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = ctx.fillStyle = tint[i % tint.length];
      for (const [a, b] of group.segments) {
        ctx.beginPath(); ctx.moveTo(X(a.lo), Y(a.value)); ctx.lineTo(X(b.lo), Y(b.value)); ctx.stroke();
      }
      for (const r of group.samples) {
        const a = X(r.hi), b = X(r.lo), level = Y(r.value);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(a, level); ctx.lineTo(b, level); ctx.stroke();
        ctx.beginPath();
        if (r.value == null) {
          const m = (a + b) / 2;
          ctx.moveTo(m - 6, level); ctx.lineTo(m, level + 6); ctx.lineTo(m + 6, level); ctx.lineTo(m, level - 6);
        } else {
          for (const u of [a, b]) { ctx.moveTo(u + 3, level); ctx.arc(u, level, 3, 0, 2 * Math.PI); }
        }
        ctx.fill();
      }
    });
  }
}
const stop = playback(byId("focus-play"), cursor, draw, 100, () =>
  Math.max(1, Math.round((data.older - data.younger) / 240)));
cursor.addEventListener("input", draw);
cursor.addEventListener("change", saveView);
form.addEventListener("input", stop);
bindComparison(form, values => {
  stop();
  const age = !data && /^\d+$/.test(saved.get("age")) ? Number(saved.get("age")) :
    restart ? null : cursor.valueAsNumber;
  data = timeline(input.value, values.gap);
  margin = values.margin;
  cursor.min = data.younger;
  cursor.max = data.older;
  cursor.value = age !== null && age >= data.younger && age <= data.older ? age :
    data.records.find(r => r.precision === "JJA")?.lo ?? data.records[0].lo;
  restart = false;
  saveView();
  tell("records-summary", data.records.length + " records · " + data.groups.length + " series · " +
    format(data.younger) + " to " + format(data.older) + " calendar years BP. " +
    (sample === "caves" ? "Published records." : sample ? "Illustrative records." : "Local records.") +
    " Check each row’s chronology before comparing.");
  compareWindows();
  byId("profiles").replaceChildren();
  charts = data.groups.map((group, i) => {
    const h = document.createElement("h3"), canvas = document.createElement("canvas");
    h.textContent = group.name + " · " + group.samples[0].proxy + " (" + group.unit + ")";
    canvas.setAttribute("aria-label", h.textContent + " against years BP");
    canvas.addEventListener("click", event => {
      stop();
      const offset = i % 2 && canvas.clientWidth > 530 ? (canvas.clientWidth < 600 ? 45 : 61) - 22 : 0;
      cursor.value = Math.round(data.older - plotFraction(canvas, event.clientX + offset) * (data.older - data.younger));
      draw();
      saveView();
    });
    byId("profiles").append(h, canvas);
    return { canvas, group, i };
  });
  download("timeline-tsv", "climate-timeline.tsv", data.input, "text/tab-separated-values");
  download("transfer-tsv", "age-events.tsv", data.ages, "text/tab-separated-values");
  draw();
});
let version = 0;
input.addEventListener("input", () => {
  version++;
  sample = null;
  saveView();
  tell("open-status", "");
});
async function replace(source, kind = null) {
  const ticket = ++version;
  tell("open-status", "Loading…");
  try {
    const next = await source();
    timeline(next, 0);
    if (ticket !== version) return;
    sample = kind;
    restart = true;
    input.value = next;
    saveView();
    tell("open-status", "Loaded. Save the full TSV to keep these rows.");
    form.requestSubmit();
  } catch (error) {
    if (ticket === version) tell("open-status", error.message + " The editor is unchanged.");
  }
}
byId("use-demo").onclick = () => replace(() => example, "demo");
byId("use-caves").onclick = () => replace(getCaves, "caves");
byId("open-records").onchange = event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (file) replace(() => {
    if (file.size > 4000000) throw new Error("Choose a TSV under 4 MB.");
    return file.text();
  });
};
