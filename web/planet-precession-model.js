// JPL Approximate Positions, Table 2a. Each pair is J2000 angle in degrees
// followed by degrees per Julian century, in the mean J2000 ecliptic frame.
export const elements = {
  Mercury: { apsis: [77.45771895, 0.15940013], node: [48.33961819, -0.12214182], inclination: [7.00559432, -0.00590158] },
  Venus: { apsis: [131.76755713, 0.05679648], node: [76.67261496, -0.27274174], inclination: [3.39777545, 0.00043494] },
  Earth: { apsis: [102.93005885, 0.31795260], node: [-5.11260389, -0.24123856], inclination: [-0.00054346, -0.01337178] },
  Mars: { apsis: [-23.91744784, 0.45223625], node: [49.71320984, -0.26852431], inclination: [1.85181869, -0.00724757] },
  Jupiter: { apsis: [14.27495244, 0.18199196], node: [100.29282654, 0.13024619], inclination: [1.29861416, -0.00322699] },
  Saturn: { apsis: [92.86136063, 0.54179478], node: [113.63998702, -0.25015002], inclination: [2.49424102, 0.00451969] },
  Uranus: { apsis: [172.43404441, 0.09266985], node: [73.96250215, 0.05739699], inclination: [0.77298127, -0.00180155] },
  Neptune: { apsis: [46.68158724, 0.01009938], node: [131.78635853, -0.00606302], inclination: [1.77005520, 0.00022400] },
};

export const minimumYear = -2999;
export const maximumYear = 3000;
export const wrap = (angle, cycle = 360) => ((angle % cycle) + cycle) % cycle;
export const direction = ([origin, rate], year) => origin + rate * (year - 2000) / 100;
export const gap = (angleA, angleB, cycle) => Math.abs(wrap(angleA - angleB + cycle / 2, cycle) - cycle / 2);
const rad = Math.PI / 180;

export function orbitalVector(orbit, year, plane) {
  const node = direction(orbit.node, year) * rad;
  const inclination = direction(orbit.inclination, year) * rad;
  const sinNode = Math.sin(node);
  const cosNode = Math.cos(node);
  const sinInclination = Math.sin(inclination);
  const cosInclination = Math.cos(inclination);
  if (plane) return [sinNode * sinInclination, -cosNode * sinInclination, cosInclination];
  const argument = direction(orbit.apsis, year) * rad - node;
  const along = Math.cos(argument);
  const across = Math.sin(argument);
  return [
    cosNode * along - sinNode * across * cosInclination,
    sinNode * along + cosNode * across * cosInclination,
    across * sinInclination,
  ];
}

export function vectorGap([x, y, z], [a, b, c]) {
  return Math.atan2(Math.hypot(y * c - z * b, z * a - x * c, x * b - y * a), x * a + y * b + z * c) / rad;
}

export function vectorCoordinates([x, y, z]) {
  return { longitude: wrap(Math.atan2(y, x) / rad), latitude: Math.atan2(z, Math.hypot(x, y)) / rad };
}

export function obliquity(orbitNormal, spinPole, retrograde = false) {
  const ra = spinPole.ra * rad;
  const dec = spinPole.dec * rad;
  const x = Math.cos(dec) * Math.cos(ra);
  const y = Math.cos(dec) * Math.sin(ra);
  const z = Math.sin(dec);
  const tilt = 23.43928 * rad;
  const pole = [x, y * Math.cos(tilt) + z * Math.sin(tilt), -y * Math.sin(tilt) + z * Math.cos(tilt)];
  return vectorGap(orbitNormal, retrograde ? pole.map(component => -component) : pole);
}

function pairWindows(a, b, period, tolerance, start, end) {
  const initial = direction(a, start) - direction(b, start);
  const slope = (a[1] - b[1]) / 100;
  if (slope === 0) return gap(initial, 0, period) <= tolerance ? [[start, end]] : [];
  const terminal = initial + slope * (end - start);
  const minimum = Math.min(initial, terminal);
  const maximum = Math.max(initial, terminal);
  const windows = [];
  const firstTurn = Math.ceil((minimum - tolerance) / period);
  const lastTurn = Math.floor((maximum + tolerance) / period);
  for (let turn = firstTurn; turn <= lastTurn; turn++) {
    const lower = start + (turn * period - tolerance - initial) / slope;
    const upper = start + (turn * period + tolerance - initial) / slope;
    const lo = Math.max(start, Math.min(lower, upper));
    const hi = Math.min(end, Math.max(lower, upper));
    if (lo <= hi) windows.push([lo, hi]);
  }
  return windows.sort((a, b) => a[0] - b[0]);
}

export function alignmentWindows(angles, period, tolerance, start, end) {
  let shared = [[start, end]];
  for (let i = 0; i < angles.length; i++) {
    for (let j = i + 1; j < angles.length; j++) {
      const windows = pairWindows(angles[i], angles[j], period, tolerance, start, end);
      shared = shared.flatMap(([first, last]) => windows
        .map(([a, b]) => [Math.max(first, a), Math.min(last, b)])
        .filter(([a, b]) => a <= b));
    }
  }
  return shared;
}
