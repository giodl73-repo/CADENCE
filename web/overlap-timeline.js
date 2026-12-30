import { matchingEnds } from "./overlap-windows.js";

const get = id => document.getElementById(id);
const panel = get("overlap-visual");
const canvas = get("timeline-chart");
const context = canvas.getContext("2d");
const scale = get("timeline-span");
const cursor = get("timeline-cursor");
const earlier = get("timeline-earlier");
const later = get("timeline-later");
const center = get("timeline-latest");
const labels = get("timeline-labels");
const colors = ["#9be0d6", "#a6bfff", "#edbdf2", "#b7d89a", "#f4b989"];
const firstIsoDay = -100000000;
let data;
let view;
let panEnd;

export function updateTimeline(settings) {
  data = settings;
  panEnd = undefined;
  panel.hidden = !data || !data.series.some(records => records.length);
  center.disabled = !data?.latest;
  if (panel.hidden) return;
  labels.replaceChildren(...data.names.map((name, index) => {
    const label = document.createElement("div");
    label.textContent = name;
    label.style.color = colors[index % colors.length];
    label.title = name;
    return label;
  }));
  plot();
}

function plot() {
  if (panel.hidden) return;
  const { series, cutoff, tolerance, guaranteed, latest, formatDay } = data;
  const firstLoaded = series.reduce((first, records) =>
    records.reduce((minimum, record) => Math.min(minimum, record.startDay), first), cutoff);
  const span = Number(scale.value);
  const minimumEnd = Math.min(cutoff, firstLoaded + span - 1);
  const defaultEnd = latest ? latest.last + Math.floor(span / 3) : cutoff;
  const last = scale.value === "all" ? cutoff : Math.min(cutoff, Math.max(minimumEnd, panEnd ?? defaultEnd));
  const first = scale.value === "all" ? firstLoaded : Math.max(firstIsoDay, last - span + 1);
  const width = canvas.clientWidth;
  if (width <= 0) return;
  // Measure the same rows the reader sees. Narrow displays and long names
  // need several lines, so a fixed row height puts dates beside the wrong name.
  const top = labels.getBoundingClientRect().top;
  const tracks = Array.from(labels.children, element => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top - top, height: rect.height };
  });
  const height = Math.ceil(labels.getBoundingClientRect().height) + 16;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.style.height = height + "px";
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  const left = 8;
  const right = width - 8;
  const x = day => left + (day - first) / (last - first + 1) * (right - left);
  const matching = matchingEnds(series, tolerance, guaranteed, first, last);
  const preferred = Math.min(last, Math.max(first, latest?.last ?? last));
  view = { first, last, x, left, right, height, matching, tracks };
  cursor.min = String(first);
  cursor.max = String(last);
  cursor.value = String(preferred);
  earlier.disabled = scale.value === "all" || last <= minimumEnd;
  later.disabled = scale.value === "all" || last >= cutoff;
  get("timeline-dates").textContent = formatDay(first) + " to " + formatDay(last) + " · Calendar dates";
  const count = matching.reduce((sum, [a, b]) => sum + b - a + 1, 0);
  get("timeline-count").textContent = count.toLocaleString() + (count === 1 ? " matching end date" : " matching end dates") + " in view. Nearby matches can share events.";
  draw();
}

function draw() {
  const { series, latest, names, formatDay } = data;
  const { first, last, x, left, right, height, matching, tracks } = view;
  const selected = cursor.valueAsNumber;
  const mid = day => (x(day) + x(day + 1)) / 2;
  const width = right + left;
  const bottom = height - 16;
  context.clearRect(0, 0, width, height);
  context.font = "11px system-ui";
  context.save();
  context.beginPath();
  context.rect(left, 18, right - left, bottom - 18);
  context.clip();
  for (let index = 0; index < series.length; index++) {
    context.fillStyle = index % 2 ? "#112432" : "#162b3c";
    context.fillRect(left, tracks[index].top, right - left, tracks[index].height - 2);
  }
  for (const [start, end] of matching) {
    const pixels = Math.max(1, x(end + 1) - x(start));
    context.fillStyle = "#f5cc9124";
    context.fillRect(x(start), 40, pixels, bottom - 40);
    context.fillStyle = "#f5cc91";
    context.fillRect(x(start), 35, pixels, 5);
  }
  if (latest && latest.first <= last && latest.last >= first) {
    const start = x(latest.first);
    const pixels = Math.max(3, x(latest.last + 1) - start);
    context.strokeStyle = "#f5cc91";
    context.strokeRect(start, 45, pixels, bottom - 48);
  }
  const found = new Map();
  for (const [index, records] of series.entries()) {
    const y = tracks[index].top + tracks[index].height / 2;
    context.fillStyle = colors[index % colors.length];
    for (const { startDay, day, startDate, date } of records) {
      if (startDay > last || day < first) continue;
      if (startDay <= selected && selected <= day) {
        if (!found.has(index)) found.set(index, new Set());
        found.get(index).add(startDate === date ? date : startDate + " to " + date);
      }
      if (startDate === date) {
        const pixel = mid(day);
        context.fillRect(pixel - 1.25, y - 5, 2.5, 10);
      } else {
        const start = x(Math.max(first, startDay));
        context.globalAlpha = .64;
        context.fillRect(start, y - 7, Math.max(2, x(Math.min(last, day) + 1) - start), 14);
        context.globalAlpha = 1;
      }
    }
  }
  context.fillStyle = "#e7edee";
  context.fillRect(mid(selected), 24, 1, bottom - 24);
  context.restore();
  context.fillStyle = "#aabecb";
  const labelSpace = context.measureText(formatDay(first)).width + context.measureText(formatDay(last)).width;
  const ticks = labelSpace + 8 > right - left ? 0 : Math.min(last - first, Math.max(1, Math.floor(width / 120)));
  for (let index = 0; index <= ticks; index++) {
    const day = ticks ? first + Math.round((last - first) * index / ticks) : first;
    context.textAlign = !ticks ? "center" : index === 0 ? "left" : index === ticks ? "right" : "center";
    context.fillText(formatDay(day), !ticks ? width / 2 : index === 0 ? left : index === ticks ? right : mid(day), 19);
  }
  const match = matching.some(([start, end]) => selected >= start && selected <= end);
  const details = [...found].map(([index, dates]) => names[index] + " (" + [...dates].join(", ") + ")");
  get("timeline-inspect").textContent = formatDay(selected) + (match ? " · Matching end date" : "") +
    (details.length ? " · " + details.join(" · ") : " · No event on this date.");
}

scale.addEventListener("change", () => {
  panEnd = undefined;
  plot();
});
earlier.addEventListener("click", () => {
  panEnd = view.last - Number(scale.value);
  plot();
});
later.addEventListener("click", () => {
  panEnd = view.last + Number(scale.value);
  plot();
});
center.addEventListener("click", () => {
  if (scale.value === "all") scale.value = "365";
  panEnd = undefined;
  plot();
});
cursor.addEventListener("input", draw);
canvas.addEventListener("click", event => {
  const position = event.clientX - canvas.getBoundingClientRect().left;
  const fraction = (position - view.left) / (view.right - view.left);
  cursor.value = String(Math.floor(view.first + fraction * (view.last - view.first + 1)));
  draw();
});
get("timeline-use-date").addEventListener("click", () => {
  const cutoff = get("event-before");
  cutoff.value = data.formatDay(cursor.valueAsNumber);
  cutoff.dispatchEvent(new Event("input"));
});
const bounds = new ResizeObserver(plot);
bounds.observe(canvas);
bounds.observe(labels);
