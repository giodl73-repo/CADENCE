import { loadEphemeris } from "./ephemeris.js";
import { hour, lunarPhases, moonPassages, phaseWindow, quantiles, tidalRanges, tideTurns } from "./harbor-tides-model.js";
import { bindComparison, tableRows } from "./field-tools.js";

const phase = document.getElementById("tides-phase");
const status = document.getElementById("tides-status");
const chart = document.getElementById("tides-chart");
const pen = chart.getContext("2d");
const peaks = document.getElementById("tides-peaks");
const colors = ["#93e4d2", "#f5cc91"];
const stamp = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");

function peakText(window, time) {
  if (!window.peak) return "No complete span";
  const lag = (window.peak.time - time) / hour;
  const direction = lag < 0 ? "before" : "after";
  const tied = window.ties > 1 ? ` · earliest of ${window.ties} tied spans` : "";
  return `${window.peak.range.toFixed(2)} m · ${Math.abs(lag).toFixed(1)} h ${direction}${tied}`;
}

function draw(windows, time) {
  const values = windows.flatMap(station => [station.observed, station.predicted])
    .flatMap(window => window.points.map(point => point.range ?? 0));
  const upper = Math.max(1, Math.ceil(Math.max(...values)));
  const x = days => 62 + (days + 5) * 65;
  const y = range => 300 - range * 250 / upper;
  pen.clearRect(0, 0, chart.width, chart.height);
  pen.font = "18px system-ui";
  pen.fillStyle = "#e7edee";
  pen.lineWidth = 1;
  for (let value = 0; value <= upper; value++) {
    pen.strokeStyle = "#506476";
    pen.beginPath();
    pen.moveTo(x(-5), y(value));
    pen.lineTo(x(5), y(value));
    pen.stroke();
    pen.fillText(`${value} m`, 10, y(value) + 6);
  }
  pen.strokeStyle = "#e7edee";
  pen.beginPath();
  pen.moveTo(x(0), y(0));
  pen.lineTo(x(0), y(upper));
  pen.stroke();
  for (const offset of [-5, -3, -1, 0, 1, 3, 5]) pen.fillText(offset, x(offset) - 8, 327);
  pen.fillText("Days from lunar phase", 279, 355);
  windows.forEach((station, index) => {
    pen.strokeStyle = colors[index];
    pen.fillStyle = colors[index];
    pen.lineWidth = 2;
    for (const [kind, window] of [["predicted", station.predicted], ["observed", station.observed]]) {
      pen.setLineDash(kind === "predicted" ? [6, 5] : []);
      let connected = false;
      pen.beginPath();
      for (const point of window.points) {
        if (point.range === null) {
          connected = false;
          continue;
        }
        const position = x((point.time - time) / (24 * hour));
        if (connected) pen.lineTo(position, y(point.range));
        else pen.moveTo(position, y(point.range));
        connected = true;
      }
      pen.stroke();
    }
    if (station.observed.peak) {
      const peak = station.observed.peak;
      pen.beginPath();
      pen.arc(x((peak.time - time) / (24 * hour)), y(peak.range), 5, 0, 2 * Math.PI);
      pen.fill();
    }
  });
}

try {
  const [, response] = await Promise.all([loadEphemeris(), fetch("data/harbor-tides-2025.json")]);
  if (!response.ok) throw new Error("Could not load the harbor records.");
  const data = await response.json();
  const start = Date.parse(data.startUtc);
  const phases = lunarPhases(Astronomy, start, Date.UTC(2026, 0, 1));
  const stations = Object.values(data.stations).map(station => ({ name: station.name,
    observed: tidalRanges(station.observed.heightsMm, start), predicted: tidalRanges(station.predicted.heightsMm, start) }));
  for (const [index, event] of phases.entries()) phase.add(new Option(`${event.name} · ${stamp(event.time).slice(0, 10)}`, index));
  const requested = new URLSearchParams(location.search).get("phase");
  const selected = phases.findIndex(event => stamp(event.time).startsWith(requested ?? "2025-01-29"));
  phase.selectedIndex = Math.max(0, selected);

  function render() {
    const { name, time } = phases[Number(phase.value)];
    const windows = stations.map(station => ({ name: station.name,
      observed: phaseWindow(station.observed, time), predicted: phaseWindow(station.predicted, time) }));
    draw(windows, time);
    peaks.replaceChildren();
    for (const station of windows) {
      const row = peaks.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = station.name;
      row.append(heading);
      for (const window of [station.observed, station.predicted]) {
        const partial = window.coverage < window.expected;
        row.insertCell().textContent = peakText(window, time) + (partial ? ` (${window.coverage}/${window.expected} spans)` : "");
      }
    }
    status.textContent = `${name} · ${stamp(time)} UTC`;
  }

  render();
  phase.disabled = false;
  phase.addEventListener("change", () => {
    render();
    const url = new URL(location.href);
    url.searchParams.set("phase", stamp(phases[Number(phase.value)].time).slice(0, 10));
    history.replaceState(null, "", url);
  });
  const byGauge = new Map();
  bindComparison(document.getElementById("water"), ({ gauge, source, water, passage }) => {
    if (!byGauge.has(gauge)) byGauge.set(gauge, moonPassages(Astronomy, gauge, start, Date.UTC(2026, 0, 1)));
    const turns = tideTurns(data.stations[gauge][source].heightsMm, start, byGauge.get(gauge), Number(water))
      .filter(row => passage === "Either" || row.previous.type === passage);
    const distribution = key => quantiles(turns.map(row => row[key])).map(n => n.toFixed(1)).join(" / ");
    document.getElementById("water-count").textContent = turns.length +
      " sampled extrema. Hours after the previous crossing (10th / 50th / 90th percentiles) · " +
      distribution("lag") + ". Signed hours from the nearest · " + distribution("offset") + ".";
    document.getElementById("water-gap").textContent =
      "Hours between successive " + (water === "1" ? "highs" : "lows") + " · " + distribution("gap") + ".";
    tableRows(document.getElementById("water-rows"), turns.map(row => [
      stamp(row.time), row.height.toFixed(3), row.previous.type + " " + stamp(row.previous.time),
      row.lag.toFixed(1), row.offset.toFixed(1), row.gap ?? "—", row.change?.toFixed(3) ?? "—",
    ]));
  });
} catch (error) {
  status.textContent = error.message;
  document.querySelector('#water [role="status"]').textContent = error.message;
}
