import { bindComparison, plot } from "./field-tools.js";
import { readEvents } from "./overlap-events.js";

export const byId = id => document.getElementById(id);
export const tell = (id, value) => { byId(id).textContent = value; };
export const tint = ["#66dccb", "#f6be67", "#e59dd3", "#95baff", "#ff8c75"];
export const minute = ms => new Date(Math.round(ms / 60000) * 60000).toISOString().slice(0, 16).replace("T", " ");
export const day = ms => new Date(ms).toISOString().slice(0, 10);

// One disposable worker per search. Editing inputs cancels even CPU-bound work.
export function search(task, values, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("observatory-worker.js", import.meta.url));
    function finish(callback, value) {
      worker.terminate();
      signal.removeEventListener("abort", cancel);
      callback(value);
    }
    function cancel() { finish(reject, signal.reason); }
    signal.addEventListener("abort", cancel);
    worker.onerror = e => finish(reject, new Error(e.message || "Could not start this calculation."));
    worker.onmessage = ({ data }) => data.error
      ? finish(reject, new Error(data.error)) : finish(resolve, data.output);
    worker.postMessage({ task, values });
  });
}

export function bindSearch(id, task, render) {
  bindComparison(byId(id + "-form"), async (values, signal) => {
    const result = await search(task, values, signal);
    return () => render(result, values);
  });
}

// Exports use fixed labels, dates, validated numbers and model output only.
export function download(id, name, contents, type = "text/csv") {
  const link = byId(id);
  if (link.protocol === "blob:") URL.revokeObjectURL(link.href);
  const blob = new Blob([contents], { type: type + ";charset=utf-8" });
  link.href = URL.createObjectURL(blob);
  link.download = name;
}
export function csv(id, file, header, rows) {
  const quote = v => '"' + String(v ?? "").replaceAll('"', '""') + '"';
  download(id, file + ".csv", [header, ...rows].map(row => row.map(quote).join(",")).join("\r\n") + "\r\n");
}

// Keep the calendar's date precision explicit. Exact instants, time
// scale, observer and calculation choices belong in the source column.
export function overlapText(rows) {
  const date = ms => new Date(ms).toISOString().split("T")[0];
  const text = ["event\tstart\tend\tsource", ...rows.map(([label, start, end, source]) =>
    [label, date(start), date(end), source].join("\t"))].join("\n") + "\n";
  readEvents(text);
  return text;
}

export function saveDates(id, file, rows) {
  const link = byId(id);
  link.hidden = !rows.length;
  if (rows.length) download(id, file + ".tsv", overlapText(rows), "text/tab-separated-values");
  else {
    if (link.protocol === "blob:") URL.revokeObjectURL(link.href);
    link.removeAttribute("href");
  }
}

function label(n) { return Number(n.toPrecision(4)).toString(); }

// Curves contain [x,y] pairs. A missing y breaks the line, including at a wrap.
export function lines(id, curves, { range, bounds, marks = [], formatX = label, formatY = label, xlabel = "" } = {}) {
  let lo = Infinity, hi = -Infinity, start = Infinity, end = -Infinity;
  for (const { points } of curves) {
    for (const [t, v] of points) {
      start = Math.min(t, start);
      end = Math.max(t, end);
      if (!Number.isFinite(v)) continue;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }
  if (range) [start, end] = range;
  if (!Number.isFinite(start)) { start = 0; end = 1; }
  const single = start === end;
  if (bounds) [lo, hi] = bounds;
  if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
  if (lo === hi || !bounds) {
    const pad = (hi - lo || 1) * 0.08;
    lo -= pad;
    hi += pad;
  }
  plot(byId(id), (ctx, { left, right, top, bottom, width, x, y }) => {
    const X = t => x(single ? 0.5 : (t - start) / (end - start));
    const Y = v => y((v - lo) / (hi - lo));
    ctx.fillStyle = "#c2d3da";
    ctx.textAlign = "right";
    ctx.strokeStyle = "#304858";
    for (let j = 0; j <= 4; j++) {
      ctx.fillText(formatY(lo + (hi - lo) * j / 4), left - 5, y(j / 4) + 4, left - 7);
      ctx.beginPath();
      ctx.moveTo(left, y(j / 4));
      ctx.lineTo(right, y(j / 4));
      ctx.stroke();
    }
    const count = width < 480 ? 2 : width < 800 ? 3 : 5;
    if (single) {
      ctx.textAlign = "center";
      ctx.fillText(formatX(start), x(0.5), bottom + 19, right - left);
    }
    for (let j = 0; !single && j <= count; j++) {
      ctx.textAlign = !j ? "left" : j === count ? "right" : "center";
      ctx.fillText(formatX(start + (end - start) * j / count), x(j / count), bottom + 19,
        (right - left) / count * (j === 0 || j === count ? 0.61 : 0.75));
    }
    ctx.textAlign = "center";
    ctx.fillText(xlabel, x(0.5), bottom + 41, right - left);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 2, top - 2, right - left + 4, bottom - top + 4);
    ctx.clip();
    for (const { at, level, color = "#8298ab" } of marks) {
      if (single && at != null && at !== start) continue;
      ctx.strokeStyle = color;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(at == null ? left : X(at), level == null ? top : Y(level));
      ctx.lineTo(at == null ? right : X(at), level == null ? bottom : Y(level));
      ctx.stroke();
    }
    curves.forEach(({ points, color, dots = false, dash = [], size = 2 }, i) => {
      ctx.strokeStyle = ctx.fillStyle = color ?? tint[i % tint.length];
      ctx.lineWidth = 1.9;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let move = true;
      for (const [j, [t, v]] of points.entries()) {
        if (!Number.isFinite(v)) { move = true; continue; }
        if (dots || points.length === 1) {
          ctx.moveTo(X(t) + size, Y(v));
          ctx.arc(X(t), Y(v), size, 0, 2 * Math.PI);
        } else if (move) {
          // A lone reading on either side of a gap has no connecting line.
          if (!Number.isFinite(points[j + 1]?.[1])) ctx.fillRect(X(t) - size, Y(v) - size, 2 * size, 2 * size);
          ctx.moveTo(X(t), Y(v));
        }
        else ctx.lineTo(X(t), Y(v));
        move = false;
      }
      if (dots || points.length === 1) ctx.fill();
      else ctx.stroke();
    });
    ctx.restore();
  });
}

// Animation is opt-in and always has a keyboard-accessible stepper.
export function playback(button, slider, render, delay = 80, increment = Number(slider.step || 1)) {
  let timer;
  function pause() {
    const played = timer !== undefined;
    clearInterval(timer);
    timer = undefined;
    button.textContent = "Play";
    if (played) slider.dispatchEvent(new Event("change"));
  }
  button.addEventListener("click", () => {
    if (timer) return pause();
    button.textContent = "Pause";
    timer = setInterval(() => {
      const next = slider.valueAsNumber + (typeof increment === "function" ? increment() : increment);
      slider.value = next > Number(slider.max) ? slider.min : next;
      render();
    }, delay);
  });
  slider.addEventListener("input", pause);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  return pause;
}

// Earlier charts can still expand after the browser visits a section URL.
// Keep the requested panel in view until the reader takes control.
function followSection() {
  // Module scripts run before the browser assigns :target on initial load.
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches("section.comparison")) return;
  const control = new AbortController();
  const layout = new ResizeObserver(() => {
    if (!control.signal.aborted) target.scrollIntoView({ block: "start", behavior: "instant" });
  });
  const release = () => {
    layout.disconnect();
    control.abort();
    clearTimeout(timeout);
  };
  const timeout = setTimeout(release, 30000);
  for (const event of ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"]) {
    addEventListener(event, release, { once: true, passive: true, signal: control.signal });
  }
  for (const section of document.querySelectorAll("main > section")) {
    layout.observe(section);
    if (section === target) break;
  }
}
if (typeof document !== "undefined") {
  if (location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") followSection();
  addEventListener("hashchange", () => requestAnimationFrame(followSection));
}
