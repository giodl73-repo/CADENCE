const get = id => document.getElementById(id);
const slider = get("mechanism-month");
const jumps = document.querySelectorAll("[data-month]");
let model;

function drawSpiral(id, turns, phase) {
  const canvas = get(id);
  const ctx = canvas.getContext("2d");
  const centerX = canvas.width / 2, centerY = canvas.height / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  function point(progress) {
    const angle = Math.PI * 2 * turns * progress + Math.PI / 2;
    const radius = 22 + 123 * progress;
    return [centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
  }

  ctx.strokeStyle = "#789099";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 480; i++) ctx.lineTo(...point(i / 480));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(...point(phase), 6, 0, Math.PI * 2);
  ctx.fillStyle = "#f5cc91";
  ctx.fill();
}

function render() {
  const month = slider.valueAsNumber;
  const metonicPhase = model.lunation_dial_phase(month, 235);
  const sarosPhase = model.lunation_dial_phase(month, 223);
  const completedSaros = Math.floor(month / 223);
  get("mechanism-time").textContent = month + " months";
  get("metonic-status").textContent = `Month ${1 + month % 235} of 235 · ${Math.floor(month / 235)} complete calendar cycles.`;
  get("mechanism-saros-status").textContent = `Month ${1 + month % 223} of 223 · ${completedSaros} complete Saros cycles.`;
  get("exeligmos").textContent = `Exeligmos sector ${completedSaros % 3 + 1} of 3. One mean Saros is about ${model.saros_clock_offset(1, 0).toFixed(2)} hours longer than a whole number of days. Three Saros cycles add almost a full day.`;
  drawSpiral("metonic-dial", 5, metonicPhase);
  drawSpiral("saros-dial", 4, sarosPhase);
}

try {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error();
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  get("metonic-residual").textContent = `235 mean lunar months are about ${(24 * model.lunisolar_residual_days(235, 19)).toFixed(2)} hours longer than 19 mean tropical years.`;
  render();
  slider.disabled = false;
  slider.addEventListener("input", render);
  for (const button of jumps) {
    button.disabled = false;
    button.addEventListener("click", () => {
      slider.value = button.dataset.month;
      render();
    });
  }
  get("mechanism-status").textContent = "Drag or jump to a cycle boundary.";
} catch {
  get("mechanism-status").textContent = "The Rust model could not load. The mechanism guide explains the cycles.";
}
