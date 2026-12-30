import { basis, angles, separation } from "./star-lab-model.js";

const rad = Math.PI / 180;
export const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
export const rotate = (matrix, v) => matrix.map(row => dot(row, v));
export const unwrap = (a, previous) => previous == null ? a : a + Math.round((previous - a) / 360) * 360;
export const times = data => Object.keys(data.eclipticICRS).map(Number).sort((a, b) => a - b);
const dayMs = 86400000;

export function longitudeRates(model, { tilt, ecc, peri }) {
  if (!(tilt > 0 && tilt < 90 && ecc >= 0 && ecc < 1 && peri >= 0 && peri <= 360)) throw new Error("Check tilt, eccentricity and longitude.");
  const rate = (l, mean) => model.solar_torque_rate(l, tilt, ecc, peri, mean);
  return { mean: rate(0, true), points: Array.from({ length: 361 }, (_, l) => [l, rate(l, false)]) };
}

export function poles(data, stars, epoch) {
  const ecliptic = data.eclipticICRS[epoch], spin = stars.rotations[epoch]?.[2];
  if (!ecliptic || !spin) throw new Error("Choose a 25-year grid point.");
  return { epoch, spin, ecliptic, tilt: separation(spin, ecliptic) };
}

export function trail(stars, { star, firstEpoch, lastEpoch, positionAngle }) {
  if (!Object.hasOwn(stars.stars, star) || firstEpoch >= lastEpoch || !(positionAngle >= 0 && positionAngle <= 360) ||
      !stars.rotations[firstEpoch] || !stars.rotations[lastEpoch]) throw new Error("Choose a star and ordered epochs on the 25-year grid.");
  const [, ra, dec] = stars.stars[star];
  const { n, north, east } = basis(ra, dec);
  // Hold both the primary direction and a unit tangent toward a synthetic companion fixed.
  const tangent = north.map((v, i) => v * Math.cos(positionAngle * rad) + east[i] * Math.sin(positionAngle * rad));
  const rows = [];
  for (let year = firstEpoch; year <= lastEpoch; year += 25) {
    const matrix = stars.rotations[year];
    const point = angles(rotate(matrix, n));
    const local = basis(point.ra, point.dec);
    const v = rotate(matrix, tangent);
    const pa = Math.atan2(dot(v, local.east), dot(v, local.north)) / rad;
    rows.push({ year, ra: unwrap(point.ra, rows.at(-1)?.ra), dec: point.dec,
      pa: unwrap((pa + 360) % 360, rows.at(-1)?.pa) });
  }
  return rows;
}

export function nutation(data, { begin, end, component }) {
  const zero = Date.parse(data.startTT);
  const start = (Date.parse(begin) - zero) / dayMs;
  const stop = (Date.parse(end) - zero) / dayMs;
  if (!Number.isInteger(start) || !Number.isInteger(stop) || start < 0 || stop >= data.daily.length ||
      start > stop || !["psi", "epsilon"].includes(component)) throw new Error("Choose ordered TT dates inside 1990–2035 and a component.");
  const i = component === "psi" ? 0 : 1;
  const rows = data.daily.slice(start, stop + 1).map((r, index) => {
    const ms = zero + (index + start) * dayMs;
    // First-order pole displacement in the local tangent plane using mean obliquity.
    const centuries = (ms - Date.UTC(2000, 0, 1, 12)) / dayMs / 36525;
    const eps = (84381.406 - 46.836769 * centuries) * rad / 3600;
    return { ms, a: r[i] / 1e6, b: (r[i] + r[i + 2]) / 1e6, diff: r[i + 2] / 1000,
      pole: Math.hypot(r[2] * Math.sin(eps), r[3]) / 1000 };
  });
  const max = key => rows.reduce((a, b) => Math.abs(a[key]) >= Math.abs(b[key]) ? a : b);
  return { rows, largest: max("diff"), largestPole: max("pole"),
    rms: Math.sqrt(rows.reduce((s, row) => s + row.diff ** 2, 0) / rows.length) };
}
