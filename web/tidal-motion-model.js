// Linear Kelvin modes in a straight channel. All distances in the model are
// metres, time in seconds except for the public hour argument. See Q217.
const rad = Math.PI / 180;
const m2 = 28.984104 * rad / 3600, s2 = 30 * rad / 3600;
export function channel({ depth, lat, width, west, solar }) {
  const speed = Math.sqrt(9.81 * depth);
  const decay = 2 * 7.292115e-5 * Math.sin(lat * rad) / speed;
  const length = 2 * Math.PI * speed / m2, breadth = width * 1000;
  const amplitudes = y => [
    Math.exp(-Math.abs(decay) * (decay >= 0 ? y : breadth - y)),
    west * Math.exp(-Math.abs(decay) * (decay >= 0 ? breadth - y : y))
  ];
  function site(x, y, hours) {
    const [E, W] = amplitudes(y);
    function mode(rate, amplitude) {
      const k = rate / speed, t = rate * hours * 3600;
      const r = amplitude * E * Math.cos(k * x - t), i = amplitude * E * Math.sin(k * x - t);
      const u = amplitude * W * Math.cos(k * x + t), v = -amplitude * W * Math.sin(k * x + t);
      return { height: r + u, q: i + v, current: (r - u) * speed / depth,
        dx: k * (v - i), qx: k * (r - u), dy: decay * (u - r), qy: decay * (v - i),
        dt: rate * (i + v), qt: -rate * (r + u) };
    }
    const lunar = mode(m2, 1), sun = mode(s2, solar);
    const sum = Object.fromEntries(Object.keys(lunar).map(k => [k, lunar[k] + sun[k]]));
    return [lunar, sun, sum].map(velocity);
  }
  // Calculate the complex height at grid points with separable factors.
  function grid(nx, ny, hours) {
    const waves = Array.from({ length: nx + 1 }, (_, j) => {
      const travel = j / nx * length / speed, t = 3600 * hours;
      return [travel - t, -travel - t].flatMap(s => [
        Math.cos(m2 * s) + solar * Math.cos(s2 * s), Math.sin(m2 * s) + solar * Math.sin(s2 * s)
      ]);
    });
    return Array.from({ length: ny + 1 }, (_, i) => {
      const [e, w] = amplitudes(i / ny * breadth);
      return waves.map(([a, b, c, d]) => [e * a + w * c, e * b + w * d]);
    });
  }
  return { site, grid, speed, length, breadth, beatHours: 2 * Math.PI / (s2 - m2) / 3600,
    spinSpeed: 7.292115e-5 * 6371000 * Math.cos(lat * rad) };
}

// For complex height z, Im(conj(z) z') = |z|² phase'. The scale cancels
// in the normal velocity -phase_t grad(phase) / |grad(phase)|².
function velocity({ height, q, current, dx, qx, dy, qy, dt, qt }) {
  const a = height * qx - q * dx, b = height * qy - q * dy, c = height * qt - q * dt;
  const norm = Math.hypot(a, b), result = { height, q, current, speed: null, heading: null };
  if (Math.hypot(height, q) < 1e-6 || norm < 1e-13 * (height ** 2 + q ** 2)) return result;
  result.speed = Math.abs(c) / norm;
  if (result.speed > 1e-6)
    result.heading = (Math.atan2(-c * a, -c * b) / rad + 360) % 360;
  return result;
}

function quantile(list, p) {
  const sorted = list.slice().sort((a, b) => a - b);
  const n = (sorted.length - 1) * p, i = Math.floor(n);
  return sorted[i] + (n - i) * (sorted[Math.ceil(n)] - sorted[i]);
}

export function galwayAudit(data, { anchor, window, tolerance, holdout }) {
  const start = data.anchors[anchor - 1];
  const width = { Three: 180, Short: 150, Long: 210 }[window];
  const all = data.peaks[width];
  const common = Date.UTC(2009, 1, 1) / 60000;
  const rows = [];
  function pairs(base, first, record) {
    let hit = 0, count = 0;
    // Assign each observed maximum to its nearest predicted cycle.
    // Drop an ambiguous cycle when multiple highs pick the same index.
    for (let i = 0; i < all.length; i++) {
      const measured = all[i];
      if (measured < first || measured <= base) continue;
      const cycle = t => Math.round((t - base) / data.period);
      const n = cycle(measured);
      if (n < 1 || (all[i - 1] >= first && cycle(all[i - 1]) === n) || cycle(all[i + 1]) === n) continue;
      const predicted = base + n * data.period, error = measured - predicted;
      const pass = Math.abs(error) <= tolerance;
      if (record) rows.push({ measured, predicted, error, pass, n });
      hit += pass ? 1 : 0;
      count++;
    }
    return { base, hit, count, percent: 100 * hit / count };
  }
  const stats = group => {
    const signed = group.map(r => r.error), abs = signed.map(Math.abs);
    return { median: quantile(signed, .5), typical: quantile(abs, .5), p95: quantile(abs, .95),
      worst: group.reduce((a, b) => Math.abs(a.error) >= Math.abs(b.error) ? a : b) };
  };
  const overall = pairs(start, holdout === "Next" ? start : common, true);
  const byYear = new Map();
  for (const r of rows) {
    const year = new Date(r.measured * 60000).getUTCFullYear();
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(r);
  }
  const years = [...byYear].map(([year, group]) => ({
    year, count: group.length, hit: group.filter(r => r.pass).length, ...stats(group),
  }));
  return { ...overall, ...stats(rows), width, rows, years, sweep: data.anchors.map(a => pairs(a, common, false)) };
}
