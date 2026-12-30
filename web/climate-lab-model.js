// Increasing ages point toward the past. Each interval is [younger, older] in years BP.
export const boundaries = {
  onset: { age: 12896 - 50, error: 138 },
  end: { age: 11703 - 50, error: 99 },
};

export const markers = [
  ["Rancho La Brea · local disappearances", 12890, 13070],
  ["Patagonia · extinction estimate", 12170, 12390],
  ["Northern New Zealand · kauri downturn", 12380, 12500],
];

function relative(lo, hi, boundary, expand) {
  const error = expand ? boundary.error : 0;
  const earliestGap = lo - boundary.age - error;
  const latestGap = hi - boundary.age + error;
  if (earliestGap > 0) return earliestGap + "–" + latestGap + " yr before";
  if (latestGap < 0) return -latestGap + "–" + -earliestGap + " yr after";
  return "Overlaps boundary";
}

export function compareAges({ younger, older, errors }) {
  if (older < younger) throw new Error("The older bound must be the larger BP age.");
  const expand = errors === "counting";
  return [...markers, ["Your interval", younger, older]].map(([label, lo, hi]) => {
    const start = boundaries.onset.age, end = boundaries.end.age;
    const dStart = expand ? boundaries.onset.error : 0;
    const dEnd = expand ? boundaries.end.error : 0;
    let crossing = "Partial or possible overlap";
    if (lo > start + dStart || hi < end - dEnd) crossing = "Outside";
    if (lo >= end + dEnd && hi <= start - dStart) crossing = "Entirely inside";
    return {
      label, lo, hi, crossing,
      onset: relative(lo, hi, boundaries.onset, expand),
      end: relative(lo, hi, boundaries.end, expand),
    };
  });
}

const rad = Math.PI / 180;
export function seasonalFlux(wasm, { latitude, eccentricity, tilt, perihelion }) {
  const scenarios = [
    ["Selected orbit", eccentricity, tilt, perihelion],
    ["Opposite perihelion", eccentricity, tilt, (perihelion + 180) % 360],
    ["Circular orbit", 0, tilt, perihelion],
    ["Lower tilt", eccentricity, 22.1, perihelion],
    ["Higher tilt", eccentricity, 24.5, perihelion],
  ];
  return scenarios.map(([label, e, obliquity, longitude]) => {
    // The Rust model takes heliocentric longitude. The UI uses the Sun's longitude.
    const elements = [e, obliquity * rad, (longitude + 180) * rad];
    const flux = Array.from({ length: 361 }, (_, i) =>
      wasm.daily_insolation(latitude * rad, i * rad, ...elements));
    const summer = wasm.northern_summer_energy(latitude * rad, ...elements, 0);
    return { label, flux, summer, longitude, e, obliquity };
  });
}
