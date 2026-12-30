import { bindComparison, bindCursor, plot, tableRows } from "./field-tools.js";
import { hour, isoMinute } from "./solar-time-model.js";
import { fullMoonRises, observingWindows, planets, skyDay, verticalGap } from "./night-sky-model.js";

const get = id => document.getElementById(id);
const slider = get("sky-minute");
const colors = ["#c3c8da", "#7fded6", "#fe987b", "#ecc87c", "#b8db84", "#96b6ff", "#d49ced"];
const degrees = value => value.toFixed(1) + "°";
let samples, windows, zone;

const local = time => time === undefined ? "—" : isoMinute(time + zone * hour);

function chart(index) {
  plot(get("sky-heights"), (pen, { width, left, top, bottom, x, y }) => {
    const height = altitude => y((altitude + 90) / 180);
    pen.fillStyle = "#d4e2ea";
    pen.textAlign = "center";
    for (let h = 0; h <= 24; h += width < 500 ? 6 : 3) {
      pen.fillText(h + "h", x(h / 24), bottom + 26);
    }
    pen.textAlign = "right";
    for (let altitude = -90; altitude <= 90; altitude += 30) {
      const row = height(altitude);
      pen.fillText(altitude + "°", left - 7, row + 5);
      pen.fillStyle = altitude === 0 ? "#b0c3d4" : "#334b5f";
      pen.fillRect(left, row, x(1) - left, 1);
      pen.fillStyle = "#d4e2ea";
    }
    for (let i = -1; i < planets.length; i++) {
      pen.lineWidth = width < 500 ? 1.6 : 2.5;
      pen.strokeStyle = i < 0 ? "#fff" : colors[i];
      pen.setLineDash(i < 0 ? [8, 6] : []);
      pen.beginPath();
      samples.forEach((sample, j) => pen.lineTo(x(j / 288),
        height(i < 0 ? sample.sun : sample.objects[i].altitude)));
      pen.stroke();
    }
    pen.fillStyle = "#e7edee";
    pen.fillRect(x(index / 288), top - 8, 1.5, bottom - top + 16);
  });
}

function inspect() {
  const index = slider.valueAsNumber / 5;
  const sample = samples[index];
  const date = new Date(sample.instant);
  chart(index);
  get("sky-clock").textContent = local(sample.instant).slice(11);
  slider.setAttribute("aria-valuetext", get("sky-clock").textContent);
  get("sky-now").textContent = isoMinute(sample.instant) + " UT · Sun altitude " + degrees(sample.sun) +
    " (dashed line). Azimuth increases clockwise from north.";
  const rows = planets.map((name, i) => [
    name, degrees(sample.objects[i].altitude), degrees(sample.objects[i].azimuth),
    Astronomy.Illumination(name, date).mag.toFixed(2), degrees(Astronomy.AngleFromSun(name, date)), windows[i],
  ]);
  tableRows(get("planet-rows"), rows);
  Array.from(get("planet-rows").rows).forEach((row, i) => { row.cells[0].style.color = colors[i]; });
  const gap = verticalGap(sample);
  get("vertical-gap").textContent = "Venus minus Jupiter · azimuth " + gap.azimuth.toFixed(3) +
    "°, altitude " + gap.altitude.toFixed(2) + "°. " +
    (gap.above ? "Both are above the geometric horizon." : "At least one is below the geometric horizon.");
}

function calculate({ date, latitude, longitude, offset, altitude, twilight }) {
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  zone = offset;
  samples = skyDay(Astronomy, observer, Date.parse(date + "T00:00:00Z") - zone * hour);
  windows = planets.map((_, i) => {
    const intervals = observingWindows(samples, i, altitude, Number(twilight));
    return intervals.map(w => local(w.start).slice(11) + "–" + local(w.end).slice(11)).join(", ") || "—";
  });
  inspect();
  const moons = fullMoonRises(Astronomy, observer, Number(date.slice(0, 4)), zone);
  const lags = moons.map(row => row.lag).filter(Number.isFinite);
  get("rise-summary").textContent = lags.length
    ? lags.length + " of " + moons.length + " Full Moons have paired crossings. Signed offsets range from " +
      Math.min(...lags).toFixed(1) + " to " + Math.max(...lags).toFixed(1) + " minutes. Negative means earlier."
    : "No paired crossings for this site and year.";
  tableRows(get("rise-rows"), moons.map(row =>
    [local(row.time), local(row.sunset), local(row.moonrise), row.lag?.toFixed(1) ?? "—"]));
}

bindCursor(slider, "minute", inspect);
bindComparison(get("sky-location"), calculate);
