import { sunspotIntervals } from "./history-model.js";
const get = id => document.getElementById(id);
const month = get("solar-month");
const play = get("solar-play");
const chart = get("solar-chart").getContext("2d");
const galactic = get("galactic-chart").getContext("2d");
const age = get("galactic-age");
const ink = "#a1ded7";
const gold = "#f5cc91";
const display = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const monthIndex = label => Number(label.slice(0, 4)) * 12 + "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(label.slice(5, 8));
const path = (context, points, color) => {
  context.strokeStyle = color;
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.stroke();
};
function dot(context, x, y, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, 5, 0, Math.PI * 2);
  context.fill();
}

function drawGalaxy() {
  const angle = age.valueAsNumber / 230 * Math.PI * 2;
  galactic.clearRect(0, 0, 700, 320);
  galactic.strokeStyle = ink;
  galactic.beginPath();
  galactic.arc(350, 160, 125, 0, Math.PI * 2);
  galactic.stroke();
  dot(galactic, 350, 160, ink);
  dot(galactic, 350 + 125 * Math.cos(angle), 160 - 125 * Math.sin(angle), gold);
  get("galactic-phase").textContent = age.value + " million years ago · " + (age.valueAsNumber / 230).toFixed(2) + " schematic turns";
}
age.addEventListener("input", drawGalaxy);
drawGalaxy();

try {
  const [vectorsResponse, historyResponse] = await Promise.all([fetch("data/solar-barycenter.json"), fetch("data/cadence-history.tsv")]);
  if (!vectorsResponse.ok || !historyResponse.ok) throw new Error("Data request failed.");
  const { rows, source } = await vectorsResponse.json();
  const extrema = (await historyResponse.text()).split(/\r?\n/).filter(line => line.startsWith("SILSO sunspot ")).map(line => line.split("\t"));
  get("solar-source").href = source;
  month.max = rows.length - 1;
  month.value = rows.length - 49;
  month.disabled = false;
  play.disabled = false;

  function render() {
    const index = month.valueAsNumber;
    const [label, , x, y, z] = rows[index];
    const scale = 0.00013;
    const plot = ([, , px, py]) => [350 + px * scale, 210 - py * scale];
    chart.clearRect(0, 0, 700, 420);
    path(chart, [[156, 210], [544, 210]], "#506476");
    path(chart, [[350, 16], [350, 404]], "#506476");
    path(chart, rows.slice(Math.max(0, index - 120), index + 1).map(plot), ink);
    dot(chart, 350, 210, ink);
    dot(chart, ...plot(rows[index]), gold);
    get("solar-sample").textContent = label + " TDB · " + display.format(Math.hypot(x, y, z)) + " km from the barycenter.";
    const latest = kind => extrema.findLast(([name, date]) => name.endsWith(kind) &&
      Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1 <= monthIndex(label))?.[1].slice(0, 7) ?? "outside archive";
    get("solar-extrema").textContent = "Latest catalogued sunspot extrema through this sample month · minimum " + latest("minimum") + " · maximum " + latest("maximum") + ".";
  }
  get("solar-magnetic").textContent = "Sunspot activity varies over roughly 11 years. The Hale magnetic cycle spans roughly two sunspot cycles. Barycentric position and sunspot extrema are independent inputs to this comparison.";
  const cycles = sunspotIntervals(extrema);
  get("solar-cycles").textContent = "SILSO · " + cycles.count + " intervals between minima range from " +
    cycles.low.toFixed(2) + " to " + cycles.high.toFixed(2) + " years, with a mean of " + cycles.mean.toFixed(2) + " years.";
  month.addEventListener("input", render);
  let timer;
  play.addEventListener("click", () => {
    if (timer) {
      clearInterval(timer);
      timer = undefined;
      play.textContent = "Play";
      return;
    }
    play.textContent = "Pause";
    timer = setInterval(() => {
      month.value = (month.valueAsNumber + 1) % rows.length;
      render();
    }, 125);
  });
  render();
} catch (error) {
  get("solar-sample").textContent = "Solar motion data could not load. " + error.message;
}
