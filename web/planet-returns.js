import { bindComparison, bindCursor, bindData, loadData, tableRows } from "./field-tools.js";
import { hour, isoMinute } from "./solar-time-model.js";
import { jdDate, marsEncounter, mercuryIntervals, regulusWindows, venusLoop } from "./planet-returns-model.js";

const get = id => document.getElementById(id);
const day = get("venus-day");
const pen = get("venus-chart").getContext("2d");
const angle = number => number.toFixed(3) + "°";
let venus;

function historicalStamp(jd) {
  const date = jdDate(jd);
  const year = date.getUTCFullYear();
  const era = year <= 0 ? (1 - year) + " BCE" : year + " CE";
  return era + " · " + date.toISOString().slice(-19, -8).replace("T", " ");
}

function showRegulus(groups, { first, last, limit, elongation }) {
  const matches = regulusWindows(groups, limit, first, last, elongation).reverse();
  get("regulus-count").textContent = matches.length + " encounters across " + (last - first + 1) +
    " years · maximum " + limit + "° · Sun separation at least " + elongation + "°.";
  tableRows(get("regulus-rows"), matches.map(([start, end, peak, jr, vr, vj, sun]) =>
    [historicalStamp(peak), Math.round((end - start) * 24) + " h", angle(jr), angle(vr), angle(vj), angle(sun)]));
}

function drawVenus() {
  const width = Math.ceil(Math.max(...venus.map(point => Math.abs(point.offset))));
  const height = Math.ceil(Math.max(...venus.map(point => Math.abs(point.latitude))));
  const x = point => 300 + 220 * point.offset / width;
  const y = point => 155 - 120 * point.latitude / height;
  pen.clearRect(0, 0, 560, 340);
  pen.fillStyle = "#e7edee";
  pen.strokeStyle = "#506476";
  pen.font = "17px system-ui";
  pen.lineWidth = 1;
  pen.beginPath();
  pen.moveTo(300, 30);
  pen.lineTo(300, 280);
  pen.moveTo(70, 155);
  pen.lineTo(530, 155);
  pen.stroke();
  pen.fillText("Latitude", 8, 19);
  pen.fillText(height + "°", 30, 40);
  pen.fillText("−" + height + "°", 24, 280);
  pen.fillText("−" + width + "°", 64, 300);
  pen.fillText("+" + width + "°", 495, 300);
  pen.fillText("Longitude relative to conjunction", 153, 325);
  pen.lineWidth = 3;
  for (let i = 1; i < venus.length; i++) {
    pen.strokeStyle = venus[i].speed < 0 ? "#f5cc91" : "#93e4d2";
    pen.beginPath();
    pen.moveTo(x(venus[i - 1]), y(venus[i - 1]));
    pen.lineTo(x(venus[i]), y(venus[i]));
    pen.stroke();
  }
  const point = venus[day.valueAsNumber];
  pen.beginPath();
  pen.arc(x(point), y(point), 6, 0, 2 * Math.PI);
  pen.fill();
  day.setAttribute("aria-valuetext", isoMinute(point.time));
  get("venus-position").textContent = isoMinute(point.time) + " UT · longitude " + angle(point.longitude) +
    " · latitude " + angle(point.latitude) + " · longitude rate " + angle(point.speed) + "/day.";
}

function showReturns({ year }) {
  const start = new Date(Date.UTC(year, 0, 1));
  const mars = marsEncounter(Astronomy, start);
  const difference = (mars.brightest.time - mars.aligned.time) / hour;
  get("mars-status").textContent = "Brightest sample relative to opposition · " + difference + " hours.";
  tableRows(get("mars-rows"), [
    ["Opposition", mars.aligned], ["Brightest sample", mars.brightest],
    ["Nearest Earth sample", mars.closest], ["Nearest perihelion", mars.perihelion],
  ].map(([name, point]) => [name, isoMinute(point.time), point.magnitude.toFixed(3),
    point.earthAU.toFixed(4), point.sunAU.toFixed(4), angle(point.phase)]));
  venus = venusLoop(Astronomy, start);
  const backwards = venus.filter(point => point.speed < 0);
  get("venus-reversal").textContent = "Westward daily samples from " + isoMinute(backwards[0].time).slice(0, 10) +
    " through " + isoMinute(backwards.at(-1).time).slice(0, 10) + ".";
  drawVenus();
  const intervals = mercuryIntervals(Astronomy, start);
  const mean = intervals.reduce((total, row) => total + row.days, 0) / intervals.length;
  get("mercury-status").textContent = "Nine intervals average " + mean.toFixed(2) + " days.";
  tableRows(get("mercury-rows"), intervals.map(row =>
    [isoMinute(row.start).slice(0, 10), isoMinute(row.end).slice(0, 10), row.days.toFixed(2)]));
}

bindCursor(day, "venusDay", drawVenus);
bindComparison(get("return-form"), showReturns);
bindData(get("regulus-form"), loadData("regulus-windows.json"), showRegulus);
