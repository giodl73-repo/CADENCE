import { dayMs, longitudeChange, sarosEventName, selectComparison, siteCircumstances } from "./saros-map-model.js";

const get = id => document.getElementById("saros-map-" + id);
const canvas = get("chart");
const chart = canvas.getContext("2d");
const family = get("family");
const event = get("event");
const step = get("step");
const query = new URLSearchParams(location.search);
const ink = "#e7edee";
const colors = ["#a1ded7", "#f5cc91"];
const fallbackDates = { 136: "2027-08-02", 139: "2024-04-08", 145: "2017-08-21" };
const type = { T: "total", A: "annular", H: "hybrid", P: "partial" };
const stamp = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");
const project = (lon, lat) => [12 + (lon + 180) / 360 * 1056, 20 + (90 - lat) / 180 * 528];
let catalogs;
let paths;
let geometry;
let separation;

function registerFamily(id) {
  const rows = catalogs[family.value].rows;
  event.replaceChildren(...rows.map(item => new Option(item.tdDate + " · " + type[item.kind[0]], item.id)));
  event.value = rows.some(row => row.id === id) ? id : rows.find(row => row.tdDate === fallbackDates[family.value])?.id ?? rows[0].id;
  render();
}

function trace(points) {
  for (const [index, [lon, lat]] of points.entries()) {
    const [x, y] = project(lon, lat);
    if (!index) chart.moveTo(x, y);
    else chart.lineTo(x, y);
  }
}

function centralLine(points, color) {
  chart.strokeStyle = color;
  chart.lineWidth = 2.8;
  chart.beginPath();
  let previous;
  for (const [lon, lat] of points) {
    const point = project(lon, lat);
    if (!previous) chart.moveTo(...point);
    else if (Math.abs(lon - previous[0]) > 180) {
      const edge = previous[0] > 0 ? 180 : -180;
      const translated = lon + edge * 2;
      const fraction = (edge - previous[0]) / (translated - previous[0]);
      const crossingLat = previous[1] + (lat - previous[1]) * fraction;
      chart.lineTo(...project(edge, crossingLat));
      chart.moveTo(...project(-edge, crossingLat));
      chart.lineTo(...point);
    } else chart.lineTo(...point);
    previous = [lon, lat];
  }
  chart.stroke();
}

function draw(rows, pair, site) {
  chart.clearRect(0, 0, canvas.width, canvas.height);
  chart.fillStyle = "#112434";
  chart.fillRect(12, 20, 1056, 528);
  chart.save();
  chart.beginPath();
  chart.rect(12, 20, 1056, 528);
  chart.clip();
  chart.strokeStyle = "#385568";
  chart.lineWidth = 1;
  chart.beginPath();
  for (let lon = -180; lon <= 180; lon += 30) trace([[lon, -90], [lon, 90]]);
  for (let lat = -90; lat <= 90; lat += 30) trace([[-180, lat], [180, lat]]);
  chart.stroke();
  chart.fillStyle = "#304e57";
  for (const item of geometry) {
    const polygons = item.type === "Polygon" ? [item.coordinates] : item.coordinates;
    for (const polygon of polygons) {
      chart.beginPath();
      for (const ring of polygon) {
        trace(ring);
        chart.closePath();
      }
      chart.fill("evenodd");
    }
  }
  chart.fillStyle = "#91a4a98c";
  for (const row of rows) {
    const [x, y] = project(row.lon, row.lat);
    chart.beginPath();
    chart.arc(x, y, 3, 0, Math.PI * 2);
    chart.fill();
  }
  chart.font = "17px system-ui";
  for (const [index, row] of pair.entries()) {
    const color = colors[index];
    const line = paths[row.tdDate]?.line;
    if (line) centralLine(line, color);
    const [x, y] = project(row.lon, row.lat);
    chart.fillStyle = color;
    chart.beginPath();
    chart.arc(x, y, 7, 0, Math.PI * 2);
    chart.fill();
    chart.fillText(row.tdDate, x < 930 ? x + 12 : x - 102, y - 12);
  }
  if (site) {
    const [x, y] = project(site.longitude, site.latitude);
    chart.fillStyle = ink;
    chart.beginPath();
    chart.moveTo(x, y - 7);
    chart.lineTo(x + 7, y);
    chart.lineTo(x, y + 7);
    chart.lineTo(x - 7, y);
    chart.closePath();
    chart.fill();
  }
  chart.restore();
}

function render() {
  const catalog = catalogs[family.value];
  const pair = selectComparison(catalog.rows, event.value, Number(step.value));
  const [base, peer] = pair;
  if (!base) return;
  const lat = get("lat");
  const lon = get("lon");
  const valid = lat.checkValidity() && lon.checkValidity() && Number.isFinite(lat.valueAsNumber) && Number.isFinite(lon.valueAsNumber);
  const site = valid ? { latitude: lat.valueAsNumber, longitude: lon.valueAsNumber } : null;
  draw(catalog.rows, pair, site);
  const elapsed = peer ? Math.abs(Date.parse(peer.utc) - Date.parse(base.utc)) / dayMs : null;
  if (peer) {
    const shift = longitudeChange(base.lon, peer.lon);
    const degrees = separation(base.lon / 15, base.lat, peer.lon / 15, peer.lat);
    get("summary").textContent = elapsed.toLocaleString("en", { maximumFractionDigits: 2 }) + " days apart · " +
      Math.abs(shift).toFixed(1) + "° " + (shift < 0 ? "west" : "east") + " in longitude · " +
      degrees.toFixed(1) + "° great-circle separation between the points of greatest eclipse.";
  } else get("summary").textContent = "The comparison member falls outside the 1900–2199 catalog window.";
  const sources = get("paths");
  const source = document.createElement("a");
  source.href = catalog.source;
  source.textContent = "NASA family coordinates";
  sources.replaceChildren(source);
  for (const row of pair) {
    if (paths[row.tdDate]) {
      const link = document.createElement("a");
      link.href = paths[row.tdDate].source;
      link.textContent = row.tdDate + " path table";
      sources.append(" · ", link);
    }
  }
  const result = get("results");
  result.replaceChildren();
  const localEvents = pair.map(row => site ? siteCircumstances(Astronomy, row, site.latitude, site.longitude) : null);
  for (const [index, row] of pair.entries()) {
    const line = result.insertRow();
    const local = localEvents[index];
    line.insertCell().textContent = row.tdDate + " · " + type[row.kind[0]];
    line.insertCell().textContent = stamp(Date.parse(row.utc)) + " · " + row.lat.toFixed(1) + "°, " + row.lon.toFixed(1) + "°";
    line.insertCell().textContent = local ? local.kind + " · " + (local.obscuration * 100).toFixed(2) + "% at local peak · " +
      stamp(local.peak.time.date.getTime()) + " UTC · Sun " + local.peak.altitude.toFixed(1) + "°" :
      site ? "No eclipse at these coordinates in the local model" : "Enter valid coordinates";
  }
  get("site").textContent = site ? "Modeled visible at this site · " + localEvents.filter(Boolean).length +
    " of " + pair.length + " selected family members." : "Enter a latitude from −90° to 90° and longitude from −180° to 180°.";
  get("share").href = "saros-map.html?" + new URLSearchParams({
    family: family.value, event: event.value, step: step.value, lat: lat.value, lon: lon.value,
  });
  const params = new URLSearchParams({
    saros: family.value, modeled: "1", before: pair.map(row => row.tdDate).sort().at(-1), days: "30",
  });
  params.append("event", sarosEventName(family.value));
  params.append("event", "March equinox (ephemeris)");
  get("overlap").href = "overlap.html?" + params;
}

try {
  const [data, land, wasm] = await Promise.all([fetch("data/saros-map.json"), fetch("data/saros-land.json"), fetch("cadence.wasm")]);
  if (!data.ok || !land.ok || !wasm.ok) throw new Error("The eclipse catalog, map, or angular calculator could not load.");
  ({ families: catalogs, paths } = await data.json());
  ({ geometry } = await land.json());
  const { instance } = await WebAssembly.instantiate(await wasm.arrayBuffer());
  separation = instance.exports.sky_separation;
  family.replaceChildren(...Object.keys(catalogs).map(number => new Option("Saros " + number, number)));
  family.value = Object.hasOwn(catalogs, query.get("family")) ? query.get("family") : "139";
  for (const field of [step, get("lat"), get("lon")]) {
    const value = query.get(field.id.replace("saros-map-", ""));
    if (value !== null && (!field.options || [...field.options].some(option => option.value === value))) field.value = value;
    field.addEventListener("change", render);
  }
  family.addEventListener("change", () => registerFamily());
  event.addEventListener("change", render);
  canvas.addEventListener("click", mouse => {
    const rect = canvas.getBoundingClientRect();
    const x = (mouse.clientX - rect.left) / rect.width * canvas.width;
    const y = (mouse.clientY - rect.top) / rect.height * canvas.height;
    const distance = row => {
      const [px, py] = project(row.lon, row.lat);
      return Math.hypot(px - x, py - y);
    };
    const row = catalogs[family.value].rows.reduce((best, candidate) => distance(candidate) < distance(best) ? candidate : best);
    if (distance(row) <= 22) {
      event.value = row.id;
      render();
    }
  });
  registerFamily(query.get("event"));
} catch (error) {
  get("summary").textContent = error.message;
}
