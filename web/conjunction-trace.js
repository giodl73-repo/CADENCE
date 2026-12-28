const get = id => document.getElementById(id);
const panel = get("sky-trace-panel");
const choice = get("sky-trace-match");
const hours = get("sky-trace-hours");
const cursor = get("sky-trace-cursor");
const canvas = get("sky-trace-chart");
const chart = canvas.getContext("2d");
const colors = ["#9be0d6", "#a6bfff", "#edbdf2"];
const gold = "#f5cc91";
const pale = "#e7edee";
const minute = 60000;
const stamp = time => time.slice(0, time.indexOf("T") + 6).replace("T", " ") + " UT";
let worker;
let query;
let matches;
let trace;

export function setAngularTrace(search, results) {
  worker?.terminate();
  worker = undefined;
  panel.hidden = !results?.length;
  query = search;
  matches = results;
  if (panel.hidden) return;
  choice.replaceChildren(...matches.map((result, index) => new Option(stamp(result.time), index)));
  load();
}

function load() {
  worker?.terminate();
  trace = undefined;
  chart.clearRect(0, 0, canvas.width, canvas.height);
  get("sky-trace-key").replaceChildren();
  get("sky-trace-readout").textContent = "";
  get("sky-trace-status").textContent = "Calculating the angular trace…";
  cursor.disabled = true;
  const match = matches[Number(choice.value)];
  const running = new Worker(new URL("conjunction-worker.js", import.meta.url));
  worker = running;
  function finish(error) {
    running.terminate();
    worker = undefined;
    if (error) get("sky-trace-status").textContent = error;
  }
  running.onmessage = ({ data }) => {
    if (worker !== running) return;
    finish(data.error);
    if (data.error) return;
    trace = data.trace;
    cursor.max = String(trace.length - 1);
    cursor.value = String(trace.findIndex(sample => sample.time === match.time));
    cursor.disabled = false;
    const entries = trace[0].pairs.map((pair, index) => [pair.first + "–" + pair.second, colors[index]]);
    if (entries.length > 1) entries.push(["Widest pair", pale]);
    entries.push(["Angular cutoff", gold]);
    get("sky-trace-key").replaceChildren(...entries.map(([name, color]) => {
      const key = document.createElement("span");
      key.textContent = "━ " + name;
      key.style.color = color;
      return key;
    }));
    get("sky-trace-status").textContent = "Samples every 10 minutes, plus the modeled closest approach and observing opportunity when in view.";
    draw();
  };
  running.onerror = () => {
    if (worker === running) finish("The angular trace could not load.");
  };
  running.postMessage({ ...query, trace: { center: match.time, hours: Number(hours.value), opportunity: match.opportunity?.time } });
}

function draw() {
  if (!trace?.length) return;
  const match = matches[Number(choice.value)];
  const center = Date.parse(match.time);
  const first = Date.parse(trace[0].time);
  const last = Date.parse(trace.at(-1).time);
  const limit = query.limit;
  const max = Math.max(...trace.map(sample => sample.widest), limit) * 1.12;
  const selected = trace[cursor.valueAsNumber];
  const x = time => 65 + (Date.parse(time) - first) / Math.max(1, last - first) * 900;
  const y = value => 280 - value / max * 231;
  const line = (points, color, width) => {
    chart.strokeStyle = color;
    chart.lineWidth = width;
    chart.beginPath();
    for (const [px, py] of points) chart.lineTo(px, py);
    chart.stroke();
  };
  chart.clearRect(0, 0, canvas.width, canvas.height);
  chart.font = "16px system-ui";
  chart.fillStyle = "#f5cc911a";
  for (const [index, sample] of trace.entries()) {
    const next = trace[index + 1];
    if (next && sample.widest <= limit && next.widest <= limit) {
      chart.fillRect(x(sample.time), 49, x(next.time) - x(sample.time), 231);
    }
  }
  chart.fillStyle = pale;
  chart.fillText("Separation (°)", 65, 30);
  for (let i = 0; i <= 4; i++) {
    const value = max * i / 4;
    line([[65, y(value)], [965, y(value)]], "#506476", 1);
    chart.fillText(value.toFixed(value >= 1 ? 1 : 2), 5, y(value) + 5);
    const time = first + (last - first) * i / 4;
    const offset = (time - center) / (60 * minute);
    chart.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center";
    chart.fillText(offset.toFixed(1) + " h", 65 + i * 225, 307);
    chart.textAlign = "left";
  }
  chart.fillText("Hours from closest approach", 395, 331);
  trace[0].pairs.forEach((_, index) =>
    line(trace.map(sample => [x(sample.time), y(sample.pairs[index].degrees)]), colors[index], 2.2));
  if (trace[0].pairs.length > 1) {
    line(trace.map(sample => [x(sample.time), y(sample.widest)]), pale, 1);
  }
  line([[65, y(limit)], [965, y(limit)]], gold, 1.5);
  line([[x(selected.time), 49], [x(selected.time), 280]], pale, 1);
  const pairs = selected.pairs.map(pair => pair.first + "–" + pair.second + " " + pair.degrees.toFixed(2) + "°");
  get("sky-trace-readout").textContent = stamp(selected.time) + " · " + pairs.join(" · ") +
    (selected.widest <= limit ? " · All pairs within cutoff" : " · Widest pair outside cutoff") +
    (selected.visible ? " · Site meets altitude and twilight limits." : " · Site outside altitude or twilight limits.");
}

for (const field of [choice, hours]) field.addEventListener("change", load);
cursor.addEventListener("input", draw);
canvas.addEventListener("click", event => {
  if (!trace?.length) return;
  const rect = canvas.getBoundingClientRect();
  const position = (event.clientX - rect.left) / rect.width * canvas.width;
  const fraction = (position - 65) / 900;
  const first = Date.parse(trace[0].time);
  const time = first + fraction * (Date.parse(trace.at(-1).time) - first);
  cursor.value = String(trace.reduce((best, sample, index) =>
    Math.abs(Date.parse(sample.time) - time) < Math.abs(Date.parse(trace[best].time) - time) ? index : best, 0));
  draw();
});
