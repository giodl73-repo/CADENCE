import { dayMs, localEclipseName, localSolarEclipses, meteorEventName, nominalMeteorPeak, showerConditions, showers } from "./observing-cadences-model.js";

const get = id => document.getElementById("observe-" + id);
const eclipseChart = get("eclipse-chart").getContext("2d");
const meteorChart = get("meteor-chart").getContext("2d");
const teal = "#a1ded7";
const blue = "#a6bfff";
const gold = "#f5cc91";
const ink = "#e7edee";
const grid = "#506476";
const hourMs = dayMs / 24;
const fields = ["lat", "lon", "year", "span", "shower", "radiant"];
const sites = { madrid: [40.4168, -3.7038], bilbao: [43.263, -2.935],
  dallas: [32.7767, -96.797], sydney: [-33.8688, 151.2093] };
const stamp = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");
let eclipseKey;

for (const [key, [name]] of Object.entries(showers)) get("shower").add(new Option(name, key));
get("shower").value = "perseids";
const query = new URLSearchParams(location.search);
for (const id of fields) {
  const field = get(id);
  const value = query.get(id);
  if (value !== null && (!field.options || [...field.options].some(option => option.value === value))) field.value = value;
}
get("place").value = Object.keys(sites).find(key => sites[key][0] === get("lat").valueAsNumber &&
  sites[key][1] === get("lon").valueAsNumber) ?? "";

function path(context, points, color, width = 1) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index) context.lineTo(x, y);
    else context.moveTo(x, y);
  }
  context.stroke();
}

function clear(context) {
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.font = "15px system-ui";
  context.fillStyle = ink;
}

function renderEclipses(settings) {
  const key = JSON.stringify(settings);
  if (key === eclipseKey) return;
  eclipseKey = key;
  clear(eclipseChart);
  const body = get("eclipse-rows");
  body.replaceChildren();
  const link = get("eclipse-overlap");
  link.hidden = true;
  try {
    const { start, end, events } = localSolarEclipses(Astronomy, settings);
    const x = time => 65 + (time - start) / (end - start) * 900;
    const y = fraction => 171 - fraction * 122;
    path(eclipseChart, [[65, 171], [965, 171]], grid);
    eclipseChart.fillText("Obscuration at local peak", 65, 26);
    for (let index = 0; index <= 5; index++) {
      const time = start + (end - start) * index / 5;
      eclipseChart.textAlign = index === 5 ? "right" : index ? "center" : "left";
      eclipseChart.fillText(String(new Date(time).getUTCFullYear()), x(time), 199);
    }
    eclipseChart.textAlign = "left";
    for (const event of events) {
      const color = event.kind === "total" ? gold : event.kind === "annular" ? teal : blue;
      path(eclipseChart, [[x(event.time), 171], [x(event.time), y(event.obscuration)]], color, 2.5);
      eclipseChart.fillStyle = color;
      eclipseChart.beginPath();
      eclipseChart.arc(x(event.time), y(event.obscuration), 4, 0, Math.PI * 2);
      eclipseChart.fill();
      const row = body.insertRow();
      for (const item of [stamp(event.time), event.kind, (event.obscuration * 100).toFixed(2) + "%",
        event.altitude.toFixed(1) + "°", event.gapDays === null ? "—" : event.gapDays.toFixed(1) + " days"]) {
        row.insertCell().textContent = item;
      }
    }
    get("eclipse-summary").textContent = events.length + " modeled local solar eclipses in the search span · " +
      events.filter(event => event.kind === "total").length + " total, " +
      events.filter(event => event.kind === "annular").length + " annular.";
    const target = new URLSearchParams({
      observerCadence: "solar", observerYear: settings.year, observerSpan: settings.span,
      observerLat: settings.latitude, observerLon: settings.longitude, deep: "1", days: "1",
      before: new Date(end - 1).toISOString().slice(0, 10),
    });
    target.append("event", localEclipseName);
    target.append("event", "Solar eclipse (five-millennium model)");
    link.href = "overlap.html?" + target;
    link.hidden = !events.length;
  } catch (error) {
    get("eclipse-summary").textContent = error.message;
  }
}

function renderMeteor({ year, latitude, longitude }) {
  clear(meteorChart);
  const link = get("meteor-overlap");
  link.hidden = true;
  get("meteor-window").textContent = "";
  try {
    const radiant = get("radiant").valueAsNumber;
    if (!get("radiant").checkValidity() || !Number.isFinite(radiant) || !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      throw new Error("Choose valid site coordinates and a radiant cutoff from 0° to 90°.");
    }
    const key = get("shower").value;
    const peak = nominalMeteorPeak(Astronomy, year, key);
    const { samples, windows, atPeak, illumination } = showerConditions(Astronomy, peak, key, latitude, longitude, radiant);
    get("meteor-summary").textContent = showers[key][0] + " · nominal maximum " + stamp(peak) + " UTC · Moon " +
      (illumination * 100).toFixed(1) + "% illuminated · Sun " + atPeak.sun.toFixed(1) + "°, Moon " +
      atPeak.moon.toFixed(1) + "°, radiant " + atPeak.radiant.toFixed(1) + "° at that instant.";
    get("meteor-window").textContent = windows.length ? windows.map(window => stamp(window.start) + " to " +
      stamp(window.end) + " UTC").join(" · ") : "No sample meets all three sky cutoffs within 24 hours of the nominal maximum.";
    const x = time => 65 + ((time - peak) / hourMs + 24) * 900 / 48;
    const y = altitude => 269 - (altitude + 90) / 180 * 219;
    for (const window of windows) {
      meteorChart.fillStyle = "#a1ded733";
      meteorChart.fillRect(x(window.start), 50, Math.max(2, x(window.end) - x(window.start)), 219);
    }
    meteorChart.fillStyle = ink;
    meteorChart.fillText("Altitude (°)", 65, 27);
    for (const altitude of [-90, -18, 0, 45, 90]) {
      path(meteorChart, [[65, y(altitude)], [965, y(altitude)]], grid);
      meteorChart.fillText(String(altitude), 18, y(altitude) + 4);
    }
    for (const offset of [-24, -12, 0, 12, 24]) {
      meteorChart.textAlign = offset === -24 ? "left" : offset === 24 ? "right" : "center";
      meteorChart.fillText(offset + " h", x(peak + offset * hourMs), 294);
    }
    meteorChart.textAlign = "left";
    for (const [key, color] of [["sun", gold], ["moon", blue], ["radiant", teal]]) {
      path(meteorChart, samples.map(sample => [x(sample.time), y(sample[key])]), color, 2);
    }
    path(meteorChart, [[x(peak), 50], [x(peak), 269]], ink);
    const target = new URLSearchParams({
      observerCadence: "meteor", observerYear: year, observerShower: key, modeled: "1",
      before: new Date(peak + 3 * dayMs).toISOString().slice(0, 10), days: "3",
    });
    target.append("event", meteorEventName(key));
    target.append("event", "New Moon (ephemeris)");
    link.href = "overlap.html?" + target;
    link.hidden = false;
  } catch (error) {
    get("meteor-summary").textContent = error.message;
  }
}

function render() {
  const coords = { latitude: get("lat").valueAsNumber, longitude: get("lon").valueAsNumber };
  const year = get("year").valueAsNumber;
  const span = Number(get("span").value);
  renderEclipses({ year, span, ...coords });
  renderMeteor({ year, ...coords });
  get("share").href = "observing-cadences.html?" + new URLSearchParams(fields.map(id => [id, get(id).value]));
}

get("place").addEventListener("change", () => {
  const site = sites[get("place").value];
  if (!site) return;
  get("lat").value = site[0];
  get("lon").value = site[1];
  render();
});
for (const id of fields) get(id).addEventListener("change", () => {
  if (id === "lat" || id === "lon") get("place").value = "";
  render();
});
render();
