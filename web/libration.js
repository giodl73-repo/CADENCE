import { loadEphemeris } from "./ephemeris.js";

const day = 86400000;
const get = id => document.getElementById(`libration-${id}`);
const year = get("year");
const slider = get("day");
const full = get("full");
const status = get("status");
const chart = get("chart");
const pen = chart.getContext("2d");
const utc = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");
const traces = [["elon", "#93e4d2"], ["elat", "#f5cc91"]];
let firstDay;

function draw(time) {
  const moon = Astronomy.Libration(new Date(time));
  const first = time - 30 * day;
  const samples = Array.from({ length: 61 }, (_, i) => Astronomy.Libration(new Date(first + i * day)));
  const limit = Math.max(8, Math.ceil(Math.max(...samples.flatMap(sample =>
    [Math.abs(sample.elon), Math.abs(sample.elat)]))));
  const x = i => 50 + i * 640 / 60;
  const y = angle => 146 - angle / limit * 112;
  pen.clearRect(0, 0, chart.width, chart.height);
  pen.font = "17px system-ui";
  pen.fillStyle = "#e7edee";
  pen.strokeStyle = "#506476";
  pen.lineWidth = 1;
  for (const angle of [-limit, 0, limit]) {
    pen.beginPath();
    pen.moveTo(x(0), y(angle));
    pen.lineTo(x(60), y(angle));
    pen.stroke();
    pen.fillText(`${angle}°`, 8, y(angle) + 6);
  }
  [0, 15, 30, 45, 60].forEach(i => pen.fillText(utc(first + i * day).slice(5, 10), x(i) - 20, 291));
  for (const [field, color] of traces) {
    pen.strokeStyle = color;
    pen.lineWidth = 3;
    pen.beginPath();
    samples.forEach((sample, i) => {
      if (i) pen.lineTo(x(i), y(sample[field]));
      else pen.moveTo(x(i), y(sample[field]));
    });
    pen.stroke();
  }
  pen.strokeStyle = "#e7edee";
  pen.lineWidth = 1;
  pen.beginPath();
  pen.moveTo(x(30), y(limit));
  pen.lineTo(x(30), y(-limit));
  pen.stroke();
  slider.setAttribute("aria-valuetext", `${utc(time)} UTC`);
  status.textContent = `${utc(time)} UTC · longitude ${moon.elon.toFixed(2)}° · latitude ${moon.elat.toFixed(2)}° · apparent diameter ${(60 * moon.diam_deg).toFixed(2)} arcminutes`;
}

function showYear() {
  const selectedYear = year.valueAsNumber;
  firstDay = Date.UTC(selectedYear, 0, 1);
  const end = Date.UTC(selectedYear + 1, 0, 1);
  slider.max = (end - firstDay) / day - 1;
  full.replaceChildren(new Option("Choose a date", ""));
  let time = firstDay;
  while (time < end) {
    const match = Astronomy.SearchMoonPhase(180, new Date(time), 40);
    if (!match || match.date.getTime() >= end) break;
    const instant = match.date.getTime();
    full.add(new Option(utc(instant), instant));
    time = instant + day;
  }
  full.selectedIndex = 1;
  showFullMoon();
}

function showFullMoon() {
  if (!full.value) return;
  const time = Number(full.value);
  slider.value = Math.floor((time - firstDay) / day);
  draw(time);
}

try {
  await loadEphemeris();
  showYear();
  for (const input of [get("load"), slider, full]) input.disabled = false;
  get("form").addEventListener("submit", event => {
    event.preventDefault();
    showYear();
  });
  full.addEventListener("change", showFullMoon);
  slider.addEventListener("input", () => {
    full.value = "";
    draw(firstDay + Number(slider.value) * day);
  });
} catch (error) {
  status.textContent = error.message;
}
