const get = id => document.getElementById(id);
const argument = get("stream-argument");
const node = get("stream-node");
const play = get("stream-play");
const semimajor = 2.25;
const eccentricity = 0.83;
const radians = angle => angle * Math.PI / 180;
const projection = Math.cos(radians(5.4));
const turn = 2 * Math.PI;
const teal = "#a1ded7", gold = "#f5cc91", blue = "#82aaff";
let model, frame, previous, angle;

function render() {
  const omega = radians(argument.valueAsNumber);
  const longitude = radians(node.valueAsNumber);
  const first = model.stream_node_radius(semimajor, eccentricity, omega, 0);
  const second = model.stream_node_radius(semimajor, eccentricity, omega, 1);
  get("stream-argument-value").textContent = argument.valueAsNumber.toFixed(1) + "°";
  get("stream-node-value").textContent = node.valueAsNumber.toFixed(1) + "°";
  for (const [id, label, distance] of [["ascending", "Ascending", first], ["descending", "Descending", second]]) {
    const offset = distance - 1;
    const comparison = Math.abs(offset) < 0.0005
      ? "at 1 AU" : Math.abs(offset).toFixed(3) + " AU " + (offset < 0 ? "inside" : "outside") + " Earth's path";
    get(id).textContent = label + " node · " + distance.toFixed(3) + " AU from Sun · " + comparison;
  }

  const canvas = get("stream-orbit");
  const ctx = canvas.getContext("2d");
  const x = canvas.width / 2, y = canvas.height / 2, scale = 46;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#a0aec0";
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(x, y, scale, 0, turn);
  ctx.stroke();
  ctx.setLineDash([]);

  function point(radius, latitude) {
    const along = radius * Math.cos(latitude);
    const across = radius * Math.sin(latitude) * projection;
    return [
      x + scale * (along * Math.cos(longitude) - across * Math.sin(longitude)),
      y - scale * (along * Math.sin(longitude) + across * Math.cos(longitude)),
    ];
  }
  ctx.beginPath();
  for (let step = 0; step <= 360; step++) {
    const anomaly = radians(step);
    const radius = model.ellipse_radius(semimajor, eccentricity, anomaly);
    ctx.lineTo(...point(radius, anomaly + omega));
  }
  ctx.strokeStyle = teal;
  ctx.stroke();
  for (const [center, color, size] of [
    [[x, y], gold, 5], [point(first, 0), gold, 7],
    [point(second, Math.PI), blue, 7],
  ]) {
    ctx.beginPath();
    ctx.arc(...center, size, 0, turn);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function stop() {
  cancelAnimationFrame(frame);
  frame = previous = undefined;
  play.textContent = "Rotate perihelion";
}

function tick(now) {
  const elapsed = previous === undefined ? 0 : Math.min(now - previous, 100);
  angle = (angle + 0.035 * elapsed) % 360;
  previous = now;
  argument.value = angle;
  render();
  frame = requestAnimationFrame(tick);
}

try {
  const response = await fetch("cadence.wasm");
  if (!response.ok) throw new Error("Unable to load the model");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
  model = instance.exports;
  render();
  for (const control of [argument, node]) {
    control.disabled = false;
    control.addEventListener("input", () => { stop(); render(); });
  }
  play.disabled = false;
  play.addEventListener("click", () => {
    if (frame !== undefined) { stop(); return; }
    angle = argument.valueAsNumber;
    play.textContent = "Pause";
    frame = requestAnimationFrame(tick);
  });
  get("stream-status").textContent = "Move either slider to see how the nodes shift.";
} catch (error) {
  get("stream-status").textContent = "The Rust model could not load. The Taurid guide explains the geometry.";
}
