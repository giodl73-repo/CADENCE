import { gal, separation } from "./star-lab-model.js";
import { dot, poles, rotate, times } from "./orientation-model.js";

const rad = Math.PI / 180;
const length = v => Math.hypot(...v);
const unit = v => v.map(x => x / length(v));
const delta = (a, b) => a.map((x, i) => x - b[i]);
export const distance = (a, b) => length(delta(a, b));

// Standard heliocentric Galactic north defines the adopted coordinate plane.
// The Galactocentric frame additionally accounts for the Sun's offset and the
// fitted direction of the center. Keep these two rotations separate.
export function inclinations(orientation, stars, tracks) {
  const velocity = tracks.velocityKms[0];
  const apex = unit(velocity);
  return times(orientation).map(epoch => {
    const { spin, ecliptic } = poles(orientation, stars, epoch);
    const north = rotate(tracks.icrsToCenter, spin);
    const angle = separation(north, apex);
    const plane = separation(ecliptic, gal[2]);
    return { epoch, plane: Math.min(plane, 180 - plane), north: angle, south: 180 - angle,
      projection: dot(north, velocity), normal: rotate(tracks.icrsToCenter, ecliptic) };
  });
}

export function angularMomentum(tracks) {
  const { near, velocityKms } = tracks;
  const [x, y] = near.positions[(near.positions.length - 1) / 2][0];
  const [vx, vy] = velocityKms[0];
  return (x * vy - y * vx) / 1000;
}

// Return model points in pc. The translation is applied to the full trail
// at each epoch, not just the cursor. This frame translates without rotating.
export function translate(track, center) {
  if (center === "galaxy") return track.positions;
  if (center !== "sun") throw new Error("Choose the Sun or the Galactic center.");
  return track.positions.map(points => points.map(p => delta(p, points[0])));
}

export function camera(azimuth, elevation) {
  const s = Math.sin(azimuth * rad), c = Math.cos(azimuth * rad);
  const u = Math.sin(elevation * rad), w = Math.cos(elevation * rad);
  const matrix = [[c, -s, 0], [u * s, u * c, w], [-w * s, -w * c, u]];
  return point => rotate(matrix, point);
}

export function rotationPeriods(speed, elapsed) {
  if (!(speed >= 150 && speed <= 300 && elapsed > 0 && elapsed <= 14)) {
    throw new Error("Use a speed of 150–300 km/s and a time up to 14 billion years.");
  }
  return [5, 8.122, 12, 20, 25].map(radius => {
    const period = 2 * Math.PI * radius * 30856775814913670 / speed / 31557600e6;
    return { radius, period, turns: 1000 * elapsed / period };
  });
}
