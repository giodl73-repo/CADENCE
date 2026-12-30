// A copied page link should return to the last comparison the reader used.
// Background calculations on first load must preserve the requested section.
function viewURL(control) {
  const url = new URL(location.href);
  const panel = control?.closest(".observatory .comparison[id]");
  if (panel) url.hash = panel.id;
  return url;
}

// Shared controls for the worked comparisons. Each form owns its named URL parameters.
export function bindComparison(form, calculate) {
  const params = new URLSearchParams(location.search);
  const fields = [...form.elements].filter(field => field.name);
  const status = form.querySelector('[role="status"]');
  const results = document.getElementById(form.getAttribute("aria-controls"));
  const defaults = new Map(fields.map(field => [field, field.value]));
  for (const field of fields) {
    if (params.has(field.name)) field.value = params.get(field.name);
  }
  let current;
  async function run(submitted = false) {
    current?.abort();
    current = new AbortController();
    const { signal } = current;
    results.hidden = true;
    if (fields.some(field => field.tagName === "SELECT" && field.selectedIndex === -1)) {
      status.textContent = "The link includes an unknown option. Choose an available value and calculate again.";
      return;
    }
    if (!form.checkValidity()) {
      status.textContent = "Check the highlighted inputs and calculate again.";
      return;
    }
    try {
      const values = Object.fromEntries(fields.map(field =>
        [field.name, field.type === "number" ? field.valueAsNumber : field.value]));
      const calculation = calculate(values, signal);
      if (calculation && typeof calculation.then === "function") {
        status.textContent = "Calculating…";
        const display = await calculation;
        if (signal.aborted) return;
        display?.();
      }
      const url = viewURL(submitted ? form : null);
      for (const field of fields) {
        if (field.value !== defaults.get(field) || url.searchParams.has(field.name)) {
          url.searchParams.set(field.name, field.value);
        }
      }
      if (url.href !== location.href) history.replaceState(null, "", url);
      results.hidden = false;
      status.textContent = "";
    } catch (error) {
      if (!signal.aborted) status.textContent = error.message || String(error);
    }
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    run(true);
  });
  form.addEventListener("invalid", () => {
    current?.abort();
    results.hidden = true;
    status.textContent = "Check the highlighted inputs and calculate again.";
  }, true);
  form.addEventListener("input", () => {
    current?.abort();
    results.hidden = true;
    status.textContent = "Calculate to update the results and page link.";
  });
  run();
}

export async function bindData(form, source, calculate) {
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    const data = await source;
    bindComparison(form, (values, signal) => calculate(data, values, signal));
    button.disabled = false;
  } catch (error) {
    form.querySelector('[role="status"]').textContent = "Could not load this comparison. Reload to try again.";
  }
}

export function saveCursor(control, key, value) {
  const url = viewURL(control);
  if (url.hash === location.hash && url.searchParams.get(key) === String(value)) return;
  url.searchParams.set(key, value);
  history.replaceState(null, "", url);
}

// Replay a chart cursor without submitting the whole comparison.
export function bindCursor(field, key, redraw) {
  const saved = new URLSearchParams(location.search).get(key);
  if (saved !== null) {
    if (field.type === "range" && saved.trim() && Number.isFinite(Number(saved))) field.value = saved;
    if (field.type === "number") {
      field.value = saved;
      if (!field.value || !field.checkValidity()) field.value = field.defaultValue;
    }
    if (field.options && [...field.options].some(option => option.value === saved)) field.value = saved;
  }
  function save() {
    if (!field.value || !field.checkValidity()) return;
    saveCursor(field, key, field.value);
  }
  field.addEventListener("input", () => {
    redraw();
    save();
  });
  field.addEventListener("change", save);
}

export function tableRows(body, rows) {
  const container = body.closest(".reader-results");
  const labels = container && Array.from(container.querySelectorAll("thead th"), th => th.textContent);
  container?.classList.toggle("stack-results", rows.length < 10);
  body.replaceChildren();
  for (const values of rows) {
    const row = body.insertRow();
    for (const [index, value] of values.entries()) {
      const cell = row.insertCell();
      cell.textContent = value;
      if (labels) cell.dataset.column = labels[index] ?? "";
    }
  }
}

// Wide charts use CSS-pixel coordinates so their labels stay readable on a phone.
// The result block may be hidden until a calculation finishes. ResizeObserver
// supplies its first real width when the block is displayed.
const plots = new WeakMap();
export function plotFraction(canvas, clientX) {
  const { left, right } = plots.get(canvas);
  const offset = clientX - canvas.getBoundingClientRect().left;
  return Math.max(0, Math.min(1, (offset - left) / (right - left)));
}

export function plot(canvas, draw) {
  let plot = plots.get(canvas);
  if (!plot) {
    plot = { draw };
    plot.render = () => {
      const width = canvas.clientWidth;
      if (!width || (width === plot.width && plot.draw === plot.last)) return;
      plot.width = width;
      plot.last = plot.draw;
      const height = Math.max(236, Math.min(390, Math.round(width * 0.4)));
      const scale = Math.min(devicePixelRatio || 1, 3);
      canvas.style.height = height + "px";
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d");
      ctx.scale(canvas.width / width, canvas.height / height);
      ctx.font = (width < 600 ? 13 : 16) + "px system-ui";
      const left = width < 600 ? 45 : 61, right = width - 22;
      plot.left = left;
      plot.right = right;
      const bottom = height - 50, top = 22;
      plot.draw(ctx, { width, height, left, right, top, bottom,
        x: t => left + (right - left) * t, y: t => bottom - (bottom - top) * t });
    };
    plot.observer = new ResizeObserver(plot.render);
    plot.observer.observe(canvas);
    plots.set(canvas, plot);
  }
  plot.draw = draw;
  if (canvas.clientWidth) plot.render();
  else requestAnimationFrame(plot.render);
}

export async function loadModel() {
  const response = await fetch(new URL("cadence.wasm", import.meta.url));
  if (!response.ok) throw new Error("The Rust model could not load.");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  return instance.exports;
}

export async function loadData(name) {
  const response = await fetch(new URL("data/" + name, import.meta.url));
  if (!response.ok) throw new Error("The comparison data could not load. Reload to try again.");
  return response.json();
}
