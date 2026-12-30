import { bindCursor, bindData, loadData, loadModel, tableRows } from "./field-tools.js";
import { hour, isoMinute, nearAphelia, solarYear, winterDays } from "./solar-time-model.js";

const get = id => document.getElementById(id);
const day = get("solar-day");
const curve = get("solar-curve");
const threshold = get("ancient-hours");
const pen = get("analemma-chart").getContext("2d");
const seasonNames = ["March · 0°", "June · 90°", "September · 180°", "December · 270°"];
const signed = n => (n > 0 ? "+" : "") + n.toFixed(2);
let series;

function draw() {
  const x = point => 250 + point.minutes * 10;
  const y = point => 208 - point.dec * 7;
  const active = series.points[day.valueAsNumber];
  pen.clearRect(0, 0, 480, 440);
  pen.font = "16px system-ui";
  pen.fillStyle = "#c9d7df";
  pen.strokeStyle = "#395261";
  pen.lineWidth = 1;
  for (const angle of [-20, -10, 0, 10, 20]) {
    const height = y({ dec: angle });
    const width = x({ minutes: angle });
    pen.beginPath();
    pen.moveTo(50, height);
    pen.lineTo(450, height);
    pen.moveTo(width, 35);
    pen.lineTo(width, 388);
    pen.stroke();
    pen.fillText(angle + "°", 6, height + 5);
    pen.fillText(angle, width - 9, 409);
  }
  pen.fillText("Declination", 12, 22);
  pen.fillText("Apparent − mean time (min)", 133, 433);
  for (const [key, color] of [["reference", "#93e4d2"], [curve.value, "#f5cc91"]]) {
    pen.strokeStyle = color;
    pen.lineWidth = key === "reference" ? 4 : 2;
    pen.beginPath();
    for (const item of series.points) pen.lineTo(x(item[key]), y(item[key]));
    pen.stroke();
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(x(active[key]), y(active[key]), key === "reference" ? 7 : 4, 0, 2 * Math.PI);
    pen.fill();
  }
  const describe = point => signed(point.minutes) + " min, " + signed(point.dec) + "°";
  day.setAttribute("aria-valuetext", active.date);
  get("solar-day-value").textContent = active.date + " · ephemeris " + describe(active.reference) +
    " · comparison " + describe(active[curve.value]) + ".";
}

function daylight(observer, season, zone) {
  const rows = winterDays(Astronomy, observer, season.date.getTime(), zone);
  const available = rows.filter(row => row.seconds !== undefined);
  const shortest = available.sort((a, b) => a.seconds - b.seconds)[0];
  const local = time => isoMinute(time + zone * hour);
  get("daylight-status").textContent = "Solstice at " + local(season.date.getTime()) + " local time. " +
    (shortest ? "Shortest complete sunrise-to-sunset interval in this sample begins on " + shortest.date + "."
      : "No complete sunrise-to-sunset intervals in this window.");
  tableRows(get("daylight-rows"), rows.map(row => row.seconds === undefined ? [row.date, "—", "—", "—", "—"] :
    [row.date, local(row.rise).slice(11), local(row.set),
      new Date(Math.round(row.seconds) * 1000).toISOString().slice(11, 19),
      row.seconds === shortest.seconds ? "Shortest" : "+" + (row.seconds - shortest.seconds).toFixed(1) + " s"]));
}

function showYear({ year, latitude, longitude, zone }, data, model) {
  const firstYear = !series;
  series = solarYear(Astronomy, model.solar_clock, year);
  day.max = series.points.length - 1;
  if (firstYear) {
    bindCursor(day, "day", draw);
    bindCursor(curve, "curve", draw);
  }
  draw();
  get("sun-extremes").textContent = "Daily sampling gives " + signed(series.min.reference.minutes) + " min on " +
    series.min.date + " and " + signed(series.max.reference.minutes) + " min on " + series.max.date +
    ". USNO comparison error against this ephemeris, RMS " + series.rms.toFixed(1) +
    " s, maximum " + series.maxError.toFixed(1) + " s.";
  const seasons = Astronomy.Seasons(year);
  tableRows(get("season-rows"), Object.values(seasons).map((t, i) =>
    [seasonNames[i], isoMinute(t.date), isoMinute(t.date.getTime() + zone * hour)]));
  const orbit = data.annual.find(row => row.year === year);
  tableRows(get("apsis-rows"), [["Perihelion", orbit.earthPerihelion, orbit.embPerihelion],
    ["Aphelion", orbit.earthAphelion, orbit.embAphelion]]);
  const stamp = date => Date.parse(date.replace(" ", "T") + ":00Z");
  const gap = label => signed((stamp(orbit["earth" + label]) - stamp(orbit["emb" + label])) / hour);
  get("apsis-difference").textContent = "Earth minus barycenter · perihelion " + gap("Perihelion") +
    " h · aphelion " + gap("Aphelion") + " h.";
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  daylight(observer, latitude < 0 ? seasons.jun_solstice : seasons.dec_solstice, zone);
}

function ancient(rows) {
  const matches = nearAphelia(rows, threshold.valueAsNumber);
  get("ancient-threshold").textContent = threshold.value + " h";
  const yearName = y => y > 0 ? y + " CE" : (1 - y) + " BCE";
  get("ancient-summary").textContent = matches.length ? matches.length + " modeled matches. Latest in " +
    yearName(matches[0].year) + "." : "No modeled matches at this tolerance.";
  tableRows(get("ancient-matches"), matches.slice(0, 10).map(row =>
    [yearName(row.year), row.solsticeJD.toFixed(4), row.aphelionJD.toFixed(4), signed(row.offsetHours) + " h"]));
}

const archive = loadData("earth-apsides.json");
bindData(get("solar-config"), Promise.all([archive, loadModel()]),
  ([data, model], values) => showYear(values, data, model));
threshold.disabled = true;
try {
  const data = await archive;
  bindCursor(threshold, "hours", () => ancient(data.near));
  ancient(data.near);
  threshold.disabled = false;
} catch (error) {
  get("ancient-summary").textContent = error.message;
}
