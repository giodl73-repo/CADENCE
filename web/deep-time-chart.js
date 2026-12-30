import { isModel, ma } from "./deep-time-search.js";

// A display-only crop. Keep the inspected window in view with an equal
// margin on both sides where the available timeline permits it.
export function chartBounds({ first, last, width }, marker) {
  if (marker === undefined || last - first < 3) return { first, last };
  const margin = Math.max(1, width, Math.round((last - first) / 50));
  const span = Math.min(last - first, Math.max(width + 2 * margin, 3));
  const start = Math.max(first, Math.min(last - span, marker - width - margin));
  return { first: start, last: start + span };
}

// Use CSS pixels for all layout. Place long labels above the lanes so a
// phone retains the same time axis and readable text as the desktop chart.
export function ageChart(canvas) {
  const context = canvas.getContext("2d");
  let current;
  let marker;
  let zoomed;
  let lastWidth;

  const render = () => {
    canvas.hidden = !current;
    if (!current) return;
    const { scenarios, bands, settings, series } = current;
    const { first, last } = zoomed ? chartBounds(settings, marker) : settings;
    const { width } = settings;
    const size = Math.floor(canvas.getBoundingClientRect().width);
    if (!size) return;
    lastWidth = size;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const left = 12;
    const right = size - left;
    const x = time => first === last ? size / 2 : left + (time - first) * (right - left) / (last - first);
    const font = "14px system-ui";
    context.font = font;
    let height = 54;
    const lanes = series.map(({ label }) => {
      const lines = [];
      let line = "";
      for (const word of label.split(/\s+/)) {
        if (line && context.measureText(line + " " + word).width > size - 28) {
          lines.push(line);
          line = "";
        }
        line += (line ? " " : "") + word;
      }
      lines.push(line);
      const y = height;
      height += lines.length * 19 + 37;
      return { lines, y, track: height - 28 };
    });
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.height = height + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.font = font;
    const axis = time => {
      const kyr = ma(first) <= 2;
      return new Intl.NumberFormat("en", { maximumFractionDigits: kyr ? 3 : 6 }).format(
        kyr ? Math.abs(time) / 1000 : ma(time)) + (kyr ? " ka" : " Ma");
    };
    const widest = Math.max(context.measureText(axis(first)).width, context.measureText(axis(last)).width, 90);
    const ticks = Math.min(5, last - first, Math.max(1, Math.floor((right - left) / (widest + 40))));
    for (let i = 0; i <= ticks; i++) {
      const t = ticks ? Math.round(first + (last - first) * i / ticks) : first;
      context.textAlign = !ticks ? "center" : !i ? "left" : i === ticks ? "right" : "center";
      context.fillStyle = "#dbe6ed";
      context.fillText(axis(t), x(t), 21, ticks ? (right - left) / 2 : right - left);
      context.fillStyle = "#304655";
      context.fillRect(x(t), 29, 1, height - 35);
    }
    const bar = (start, end, y, depth) => {
      if (start > last || end < first) return;
      start = Math.max(first, start);
      end = Math.min(last, end);
      const w = Math.max(3, x(end) - x(start));
      const from = Math.max(left, Math.min((x(start) + x(end) - w) / 2, right - w));
      context.fillRect(from, y, w, depth);
    };
    context.fillStyle = "#233b4d";
    context.fillRect(left, 34, right - left, 9);
    for (const band of bands) {
      context.globalAlpha = 0.32 + 0.68 * band.count / scenarios.length;
      context.fillStyle = "#f5cc91";
      bar(band.first, band.last, 34, 9);
    }
    context.globalAlpha = 1;
    context.textAlign = "left";
    for (const [i, lane] of lanes.entries()) {
      const { lines, y, track } = lane;
      const model = isModel(series[i].id);
      const records = new Map();
      for (const scenario of scenarios) {
        for (const record of scenario[i]) {
          if (record.startDay <= last && record.day >= first) records.set(record.startDay + ":" + record.day, record);
        }
      }
      context.fillStyle = records.size ? "#e7edee" : "#a5b4bf";
      lines.forEach((line, j) => context.fillText(line, left, y + j * 19 + 13, right - left));
      context.fillStyle = "#203648";
      context.fillRect(left, track, right - left, 17);
      if (marker !== undefined) {
        context.fillStyle = "#6b583c";
        bar(Math.max(marker - width, first), marker, track, 17);
      }
      context.fillStyle = model ? "#b1bcff" : "#9be0d6";
      for (const record of records.values()) bar(record.startDay, record.day, track + 3, 11);
      if (marker !== undefined) {
        context.fillStyle = "#ffc468";
        context.fillRect(x(marker) - 1, track - 3, 2, 23);
      }
    }
  };
  new ResizeObserver(() => {
    if (current && Math.floor(canvas.getBoundingClientRect().width) !== lastWidth) render();
  }).observe(canvas);
  return (comparison, time, zoom = false) => {
    current = comparison;
    marker = time;
    zoomed = zoom;
    render();
  };
}
