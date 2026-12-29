// XHIP V/137D, ICRS positions at J1991.25. Parallax and proper motion in mas
// and mas/Julian year, radial velocity in km/s.
const dipper = [
  [54061, "Dubhe", 165.93265337, 61.75111903, 26.54, -134.11, -34.70, -9.40],
  [53910, "Merak", 165.45996142, 56.38234469, 40.90, 81.43, 33.49, -13.10],
  [58001, "Phecda", 178.45725512, 53.69473297, 39.21, 103.30, 10.30, -11.90],
  [59774, "Megrez", 183.85603762, 57.03259770, 40.51, 104.11, 7.30, -15.30],
  [62956, "Alioth", 193.50680405, 55.95984299, 39.51, 111.91, -8.24, -12.70],
  [65378, "Mizar", 200.98091604, 54.92541525, 41.73, 121.23, -22.01, -6.31],
  [67301, "Alkaid", 206.88560910, 49.31330297, 31.38, -121.17, -14.91, -13.40],
];
const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]];
const pairIndices = dipper.flatMap((_, i) => dipper.slice(i + 1).map((_, offset) => [i, i + 1 + offset]));
const pairName = (i, j) => `${dipper[i][1]} and ${dipper[j][1]}`;
const get = id => document.getElementById(id);
const time = get("stellar-time");
const yearInput = get("stellar-year");
const status = get("stellar-status");
const chart = get("stellar-chart");
const pen = chart.getContext("2d");
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const separation = (a, b) => 360 / Math.PI * Math.asin(Math.min(1,
  Math.hypot(...a.map((value, i) => value - b[i])) / 2));

// Tangent plane centered on RA 185°, Dec 55°, with east to the left.
const ra = 185 * Math.PI / 180, dec = 55 * Math.PI / 180;
const center = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
const east = [-Math.sin(ra), Math.cos(ra), 0];
const north = [-Math.sin(dec) * Math.cos(ra), -Math.sin(dec) * Math.sin(ra), Math.cos(dec)];
const project = vector => [-dot(vector, east) / dot(vector, center), -dot(vector, north) / dot(vector, center)];

async function start() {
  const response = await fetch(new URL("cadence.wasm", import.meta.url));
  if (!response.ok) throw new Error("The stellar model could not be loaded.");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  const direction = (index, years) => [0, 1, 2].map(axis =>
    instance.exports.stellar_direction(...dipper[index].slice(2), years, axis));
  const track = years => dipper.map((_, index) => direction(index, years));
  const reference = track(0);
  // Hold the projection and scale fixed while the date changes.
  const bounds = [...reference, ...track(Number(time.min)), ...track(Number(time.max))].map(project);
  const maxX = Math.max(...bounds.map(([x]) => Math.abs(x)));
  const maxY = Math.max(...bounds.map(([, y]) => Math.abs(y)));
  const scale = Math.min((chart.width / 2 - 85) / maxX, (chart.height / 2 - 45) / maxY);

  function draw(vectors, color, labels) {
    const points = vectors.map(project).map(([x, y]) => [chart.width / 2 + scale * x, chart.height / 2 + scale * y]);
    pen.strokeStyle = color;
    pen.fillStyle = color;
    pen.lineWidth = 2;
    pen.beginPath();
    for (const [a, b] of edges) {
      pen.moveTo(...points[a]);
      pen.lineTo(...points[b]);
    }
    pen.stroke();
    pen.font = "17px system-ui";
    points.forEach(([x, y], i) => {
      pen.beginPath();
      pen.arc(x, y, 4, 0, 2 * Math.PI);
      pen.fill();
      if (labels) pen.fillText(dipper[i][1], x + 7, y - 8);
    });
  }

  function render() {
    const years = Number(time.value);
    const current = track(years);
    yearInput.value = years;
    pen.clearRect(0, 0, chart.width, chart.height);
    draw(reference, "#8295ac", false);
    draw(current, "#93e4d2", true);
    const pairs = pairIndices.map(([i, j]) => {
      const before = separation(reference[i], reference[j]);
      const after = separation(current[i], current[j]);
      return { label: pairName(i, j), before, after, change: after - before };
    }).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
    const body = get("stellar-pairs");
    body.replaceChildren();
    for (const { label, before, after, change } of pairs) {
      const row = body.insertRow();
      for (const value of [label, `${before.toFixed(3)}°`, `${after.toFixed(3)}°`, `${change.toFixed(3)}°`]) {
        row.insertCell().textContent = value;
      }
    }
    const largest = pairs[0];
    status.textContent = `Largest pairwise change ${Math.abs(largest.change).toFixed(3)}° (${largest.label}).`;
  }

  render();
  time.disabled = false;
  yearInput.disabled = false;
  time.addEventListener("input", render);
  yearInput.addEventListener("change", () => {
    if (yearInput.checkValidity() && Number.isFinite(yearInput.valueAsNumber)) {
      time.value = yearInput.value;
    }
    render();
  });

  const pair = get("stellar-pair");
  const angle = get("stellar-angle");
  const results = get("stellar-crossings");
  const crossingStatus = get("stellar-crossing-status");
  pairIndices.forEach(([i, j], index) => pair.add(new Option(pairName(i, j), index)));
  pair.value = pairIndices.findIndex(([i, j]) => i === 0 && j === 5);
  pair.disabled = false;
  get("stellar-find").disabled = false;

  get("stellar-search").addEventListener("submit", event => {
    event.preventDefault();
    const [i, j] = pairIndices[Number(pair.value)];
    const target = angle.valueAsNumber;
    const error = years => separation(direction(i, years), direction(j, years)) - target;
    const crossings = [];
    let left = Number(time.min);
    let leftError = error(left);
    if (leftError === 0) crossings.push(left);
    for (let right = left + 100; right <= Number(time.max); right += 100) {
      const rightError = error(right);
      if (rightError === 0) crossings.push(right);
      if (leftError * rightError < 0) {
        let low = left, high = right;
        while (high - low > 0.01) {
          const middle = (low + high) / 2;
          if (Math.sign(error(middle)) === Math.sign(leftError)) low = middle;
          else high = middle;
        }
        crossings.push(Math.round((low + high) / 2));
      }
      left = right;
      leftError = rightError;
    }
    results.replaceChildren();
    crossingStatus.textContent = crossings.length
      ? `${pairName(i, j)} at ${target}°. Select a modeled crossing below.`
      : `No crossing found for ${pairName(i, j)} at ${target}° within the slider range.`;
    for (const year of new Set(crossings)) {
      const row = document.createElement("li");
      const jump = document.createElement("button");
      jump.type = "button";
      jump.textContent = `${Math.abs(year).toLocaleString()} years ${year < 0 ? "before" : "after"} J1991.25`;
      jump.addEventListener("click", () => {
        time.value = year;
        render();
      });
      row.append(jump);
      results.append(row);
    }
  });
}

start().catch(error => { status.textContent = error.message; });
