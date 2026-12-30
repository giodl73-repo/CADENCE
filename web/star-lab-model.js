// Unit vectors use ICRS axes. Angles in degrees, measured proper motions in mas/year.
const rad = Math.PI / 180;
const mas = rad / 3600000;
const dot = (v, w) => v.reduce((s, x, i) => s + x * w[i], 0);
const sub = (v, w) => v.map((x, i) => x - w[i]);
const scale = (v, k) => v.map(x => x * k);
const unit = v => scale(v, 1 / Math.hypot(...v));
const rotate = (r, v) => r.map(row => dot(row, v));
const xyz = v => [v.x, v.y, v.z];
const clamp = x => Math.min(1, Math.max(-1, x));

export const orion = ["Betelgeuse", "Bellatrix", "Mintaka", "Alnilam", "Alnitak", "Rigel", "Saiph"];
const belt = [[2, 3], [3, 4], [2, 4]];

export function angles(v) {
  return { ra: (Math.atan2(v[1], v[0]) / rad + 360) % 360,
    dec: Math.atan2(v[2], Math.hypot(v[0], v[1])) / rad };
}

export function basis(ra, dec) {
  const s = Math.sin(rad * ra), c = Math.cos(rad * ra);
  const a = Math.sin(rad * dec), b = Math.cos(rad * dec);
  return { n: [b * c, b * s, a], east: [-s, c, 0], north: [-a * c, -a * s, b] };
}

export const separation = (v, w) => 2 * Math.asin(clamp(Math.hypot(...sub(v, w)) / 2)) / rad;

export function starPosition(wasm, row, years) {
  const [, ra, dec, px, u, v, rv] = row;
  const n = [0, 1, 2].map(i => wasm.stellar_direction(ra, dec, px, u, v, rv, years, i));
  const radial = 1 + rv * 31557600 / 30856775814913.67 * years * px / 1000;
  const distanceAU = Math.hypot(radial, years * mas * u, years * mas * v) / (px * mas);
  return { n, distanceAU };
}

export function epochMap(wasm, data, epoch) {
  const matrix = data.rotations[epoch];
  if (!matrix) throw new Error("Choose a Julian epoch on the 25-year grid.");
  const dt = epoch - data.epoch;
  const rows = Object.entries(data.stars).map(([name, row]) => {
    const ref = basis(row[1], row[2]).n;
    const { n } = starPosition(wasm, row, dt);
    return {
      name, hip: row[0], ref, n, icrs: angles(n), dated: angles(rotate(matrix, n)),
      shift: separation(n, ref) * 3600, pmScale: Math.abs(dt) * Math.hypot(row[8], row[9]) / 1000,
    };
  });
  const group = orion.map(name => rows.find(r => r.name === name));
  const pairs = belt.map(([i, j]) => {
    const before = separation(group[i].ref, group[j].ref);
    const after = separation(group[i].n, group[j].n);
    return { label: orion[i] + "–" + orion[j], before, after, delta: (after - before) * 3600 };
  });
  return { rows, group, pairs };
}

// ICRS to Galactic, ESA Gaia coordinate convention. Rotate the tangent vector too.
export const gal = [
  [-.0548755604162154, -.873437090234885, -.4838350155487132],
  [.4941094278755837, -.4448296299600112, .7469822444972189],
  [-.8676661490190047, -.1980763734312015, .4559837761750669],
];

export function galacticMotion({ ra, dec, pmra, pmdec }) {
  const frame = basis(ra, dec);
  const n = rotate(gal, frame.n);
  if (Math.hypot(n[0], n[1]) < 1e-10) throw new Error("Longitude is undefined at a Galactic pole.");
  const { ra: l, dec: b } = angles(n);
  const { east, north } = basis(l, b);
  const motion = rotate(gal, frame.east.map((e, i) => pmra * e + pmdec * frame.north[i]));
  return { l, b, pml: dot(motion, east), pmb: dot(motion, north) };
}

export function axisError({ position, motion, correlation, elapsed }) {
  const drift = elapsed * motion;
  return Math.sqrt(Math.max(0, position * position + drift * drift + 2 * correlation * position * drift));
}

function baseline(astronomy, body, time) {
  if (body === "Barycenter") return [0, 0, 0];
  return xyz(astronomy.BaryState(body, time));
}

function shifted({ n, distanceAU }, observer) {
  return unit(sub(n, scale(observer, 1 / distanceAU)));
}

export function observerShift(wasm, astronomy, data, { year, month, body, star }) {
  const date = new Date(Date.UTC(year, Number(month) - 1, 1));
  const epoch = 2000 + (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 31557600000;
  const earth = baseline(astronomy, "Earth", date);
  const other = baseline(astronomy, body, date);
  const rows = Object.entries(data.stars).map(([name, row]) => {
    const state = starPosition(wasm, row, epoch - data.epoch);
    const a = shifted(state, earth), b = shifted(state, other);
    return { name, state, a, b, mas: separation(a, b) * 3600000 };
  });
  const stars = orion.slice(2, 5).map(name => rows.find(r => r.name === name));
  const change = (separation(stars[0].b, stars[2].b) - separation(stars[0].a, stars[2].a)) * 3600000;
  const chosen = rows.find(r => r.name === star);
  const { ra, dec } = angles(chosen.state.n);
  const { east, north } = basis(ra, dec);
  // Freeze the source in space for one year to isolate the observer contribution.
  const path = Array.from({ length: 361 }, (_, i) => {
    const t = new Date(date.getTime() + i / 360 * 31557600000);
    const v = shifted(chosen.state, baseline(astronomy, "Earth", t));
    return { time: t, east: dot(v, east) / mas, north: dot(v, north) / mas };
  });
  return { baseline: Math.hypot(...sub(earth, other)), rows, change, chosen, path };
}
