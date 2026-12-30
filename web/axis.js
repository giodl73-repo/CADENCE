import { bindCursor } from "./field-tools.js";

const get = id => document.getElementById(id);
const year = get("axis-year");
const origin = get("axis-origin");
const chart = get("axis-chart").getContext("2d");
const play = get("axis-play");
const rad = Math.PI / 180;
const tilt = 23.44 * rad;
const stars = [["Polaris", 2.5303, 89.2641], ["Thuban", 14.0760, 64.3469], ["Vega", 18.6156, 38.7837]];
const signs = "Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces".split(" ");
const status = get("axis-status");
const mod = (value, cycle) => ((value % cycle) + cycle) % cycle;
let model;
let animation;

function point(x, y, label, color) {
  chart.fillStyle = color;
  chart.beginPath();
  chart.arc(340 + 320 * x, 200 - 320 * y, 5, 0, 2 * Math.PI);
  chart.fill();
  chart.fillText(label, 349 + 320 * x, 194 - 320 * y);
}

function render() {
  const offset = year.valueAsNumber;
  const angle = model.axial(-offset / 1000);
  const poleX = -Math.sin(tilt) * Math.sin(angle);
  const poleY = Math.sin(tilt) * Math.cos(angle);
  const poleZ = Math.cos(tilt);
  const ra = mod(Math.atan2(poleY * Math.cos(tilt) - poleZ * Math.sin(tilt), poleX) / rad / 15, 24);
  const dec = Math.asin(Math.min(1, poleY * Math.sin(tilt) + poleZ * Math.cos(tilt))) / rad;
  chart.clearRect(0, 0, 680, 400);
  chart.strokeStyle = "#506476";
  chart.beginPath();
  chart.arc(340, 200, 320 * Math.sin(tilt), 0, 2 * Math.PI);
  chart.stroke();
  chart.font = "15px sans-serif";
  point(0, 0, "Ecliptic pole", "#a1ded7");
  point(poleX, poleY, "Celestial pole", "#f5cc91");
  for (const [name, hours, degrees] of stars) {
    const a = hours * 15 * rad;
    const d = degrees * rad;
    point(Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a) * Math.cos(tilt) + Math.sin(d) * Math.sin(tilt), name, "#e7edee");
  }
  status.textContent = offset === 0 ? "J2000" : Math.abs(offset).toLocaleString() + (offset < 0 ? " years before J2000" : " years after J2000");
  get("axis-stars").textContent = stars.map(([name, hours, degrees]) => name + " " + model.sky_separation(ra, dec, hours, degrees).toFixed(2) + "°").join(" · ") + " from the north celestial pole.";
  const equinoxRa = mod(Math.atan2(Math.sin(angle) * Math.cos(tilt), Math.cos(angle)) / rad / 15, 24);
  const equinoxDec = Math.asin(Math.sin(angle) * Math.sin(tilt)) / rad;
  const constellation = Astronomy.Constellation(equinoxRa, equinoxDec).name;
  const sector = origin.checkValidity() && origin.value ? signs[Math.floor(mod(angle / rad - origin.valueAsNumber, 360) / 30)] : "enter a longitude from 0° to 359°";
  get("axis-equinox").textContent = "March equinox · " + constellation + " (IAU boundary) · " + sector + " (equal sectors)";
}

try {
  const response = await fetch("cadence.wasm");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  const stop = () => {
    if (animation) cancelAnimationFrame(animation);
    animation = undefined;
    play.textContent = "Play";
  };
  bindCursor(year, "years", () => { stop(); render(); });
  bindCursor(origin, "origin", render);
  play.addEventListener("click", () => {
    if (animation) {
      year.dispatchEvent(new Event("input"));
      return;
    }
    const initial = year.valueAsNumber;
    const start = performance.now();
    const frame = now => {
      year.value = -12886 + mod(initial + 12886 + (now - start) * 1.25, 25772);
      render();
      animation = requestAnimationFrame(frame);
    };
    play.textContent = "Pause";
    animation = requestAnimationFrame(frame);
  });
  render();
} catch (error) {
  status.textContent = "The precession view could not load. " + error.message;
}
