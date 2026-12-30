import { galacticPhases } from "./galactic-events.js";

const get = id => document.getElementById(id);
const recordsSelect = get("deep-phase-record");
const gridSelect = get("deep-phase-grid");
const input = get("deep-phase-age");
const chart = get("deep-phase-chart").getContext("2d");
const status = get("deep-phase-info");
const format = new Intl.NumberFormat("en", { maximumFractionDigits: 6 });
let entries = [];
let variants = [];

export function setPhaseMap(records, grid) {
  const current = entries[Number(recordsSelect.value)];
  const next = records.indexOf(current);
  entries = records;
  variants = grid;
  recordsSelect.replaceChildren(...entries.map(([name], index) => new Option(name, index)));
  if (entries.length) recordsSelect.value = String(Math.max(0, next));
  recordsSelect.disabled = gridSelect.disabled = !entries.length;
  if (next < 0) input.value = "500";
  render();
}

const phaseColor = phase => "hsl(" + (175 + 360 * phase) % 360 + " 76% 76%)";

function render() {
  chart.clearRect(0, 0, chart.canvas.width, chart.canvas.height);
  const record = entries[Number(recordsSelect.value)];
  if (!record) {
    input.disabled = true;
    status.textContent = "Choose an Earth-history series and an age span containing a source record.";
    return;
  }
  const [name, younger, older] = record;
  input.disabled = younger === older;
  const inspected = younger + (older - younger) * input.valueAsNumber / 1000;
  const center = variants[Math.floor(variants.length / 2)];
  const models = gridSelect.value === "all" ? variants : [center];
  const x = phase => 125 + phase * 590;
  const y = phase => 372 - phase * 320;
  chart.font = "16px system-ui";

  for (let i = 0; i <= 4; i++) {
    const phase = i / 4;
    chart.strokeStyle = i % 2 ? "#334b60" : "#628091";
    chart.lineWidth = 1;
    chart.beginPath();
    chart.moveTo(x(phase), y(0));
    chart.lineTo(x(phase), y(1));
    chart.moveTo(x(0), y(phase));
    chart.lineTo(x(1), y(phase));
    chart.stroke();
    chart.fillStyle = "#d1dfe5";
    chart.fillText(phase.toFixed(2), x(phase) - 15, 399);
    chart.fillText(phase.toFixed(2), 76, y(phase) + 6);
  }
  chart.fillStyle = "#e7edee";
  chart.fillText("Radial phase · 0 outer, 0.5 inner", 283, 438);
  chart.fillText("Vertical phase", 75, 29);
  chart.fillText("0 high · 0.5 low", 735, 70);
  chart.fillText("0.25 / 0.75", 735, 104);
  chart.fillText("midplane crossings", 735, 128);
  chart.fillText("Galactic orbit phase", 735, 230);
  for (let i = 0; i < 120; i++) {
    chart.fillStyle = phaseColor(i / 120);
    chart.fillRect(735 + i, 246, 1, 10);
  }
  chart.fillStyle = "#d1dfe5";
  chart.fillText("0", 735, 279);
  chart.fillText("1 turn", 808, 279);

  const steps = Math.min(550, Math.max(1, Math.ceil((older - younger) / 0.08)));
  for (const model of models) {
    chart.globalAlpha = models.length > 1 && model !== center ? 0.42 : 1;
    let previous;
    for (let step = 0; step <= steps && older > younger; step++) {
      const current = galacticPhases(younger + (older - younger) * step / steps, model);
      if (previous && Math.abs(current[0] - previous[0]) < 0.5 && Math.abs(current[1] - previous[1]) < 0.5) {
        chart.strokeStyle = phaseColor(current[2]);
        chart.lineWidth = 2;
        chart.beginPath();
        chart.moveTo(x(previous[0]), y(previous[1]));
        chart.lineTo(x(current[0]), y(current[1]));
        chart.stroke();
      }
      previous = current;
    }
    const [radial, vertical, orbit] = galacticPhases(inspected, model);
    chart.fillStyle = phaseColor(orbit);
    chart.beginPath();
    chart.arc(x(radial), y(vertical), model === center ? 6 : 4, 0, Math.PI * 2);
    chart.fill();
  }
  chart.globalAlpha = 1;
  const [radial, vertical, orbit] = galacticPhases(inspected, center);
  status.textContent = name + " · " + format.format(inspected) + " Ma · Center model phases " +
    radial.toFixed(3) + " radial, " + vertical.toFixed(3) + " vertical, " + orbit.toFixed(3) + " around the Galactic center.";
}

recordsSelect.addEventListener("change", () => {
  input.value = "500";
  render();
});
gridSelect.addEventListener("change", render);
input.addEventListener("input", render);
