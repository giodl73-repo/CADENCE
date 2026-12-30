import { loadEphemeris } from "./ephemeris.js";
import { bindData, loadData, tableRows } from "./field-tools.js";
import { outsideSun, solarReflex } from "./solar-reflex.js";

const get = id => document.getElementById(id);

bindData(get("radius-count"), loadData("solar-counts.json"), (data, { first, last }) => {
  const result = outsideSun(data, first, last);
  const fmt = n => n.toLocaleString("en");
  get("outside-count").textContent = "Outside the nominal radius on " + fmt(result.counts[1]) +
    " of " + fmt(result.days) + " sampled days (" + result.percent[1].toFixed(2) + "%).";
  tableRows(get("radius-rows"), result.percent.map((p, i) => [
    fmt(data.radiiKm[i] ?? data.radiiKm[1]), i === 3 ? "12:00" : "00:00", fmt(result.counts[i]), p.toFixed(4) + "%",
  ]));
});

bindData(get("velocity"), loadEphemeris(), (_, { start, years }) => {
  const { series, fits } = solarReflex(Astronomy, start, Number(years));
  get("fit-stats").textContent = series.length.toLocaleString("en") + " modeled velocities per view. " +
    "Trial periods use Jupiter’s sidereal and Earth-relative cycles.";
  tableRows(get("velocity-rows"), fits.map(r => [
    r.period.toFixed(2), r.fixed.toFixed(2), r.moving.toFixed(2),
  ]));
  const ctx = get("velocity-chart").getContext("2d");
  ctx.clearRect(0, 0, 880, 340);
  ctx.font = "16px system-ui";
  ctx.textAlign = "right";
  const y = v => 155 - 6.5 * v;
  for (let n = -20; n <= 20; n += 10) {
    ctx.fillStyle = "#506476";
    ctx.fillRect(62, y(n), 785, 1);
    ctx.fillStyle = "#c2d5dd";
    ctx.fillText(n, 48, y(n) + 5);
  }
  ctx.fillText("m/s", 48, 14);
  ctx.textAlign = "center";
  for (let i = 0; i <= 4; i++) {
    ctx.fillText(start + i * Number(years) / 4, 62 + 785 * i / 4, 318);
  }
  for (const key of ["moving", "fixed"]) {
    ctx.beginPath();
    ctx.strokeStyle = key === "fixed" ? "#93e4d2" : "#f5cc91aa";
    ctx.lineWidth = key === "fixed" ? 3 : 1.5;
    series.forEach((s, i) => ctx.lineTo(62 + 785 * i / (series.length - 1), y(s[key])));
    ctx.stroke();
  }
});
