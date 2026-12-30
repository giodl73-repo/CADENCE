// Keep the original five measures for the 15 severity tests and 36 timing
// choices. All six available measures share the generator in examples/sunlight.rs.
const lat = 65 * Math.PI / 180;
export const sunlight = {
  solstice: { id: "juneFlux", label: "June solstice sunlight", units: "W/m²",
    read: (wasm, e, tilt, p) => wasm.daily_insolation(lat, Math.PI / 2, e, tilt, p) },
  summer: { id: "summerTotal", label: "March to September energy", units: "MJ/m²",
    read: (wasm, e, tilt, p) => wasm.northern_summer_energy(lat, e, tilt, p, 0) },
  excess: { id: "summerExcess", label: "Energy in excess of 275 W/m²", units: "MJ/m²",
    read: (wasm, e, tilt, p) => wasm.northern_summer_energy(lat, e, tilt, p, 275) },
  qualifying: { id: "brightEnergy", label: "Full energy on days above 275 W/m²", units: "MJ/m²",
    read: (wasm, e, tilt, p) => wasm.summer_threshold_65(e, tilt, p, false) },
  duration: { id: "brightDays", label: "Duration above 275 W/m²", units: "days",
    read: (wasm, e, tilt, p) => wasm.summer_threshold_65(e, tilt, p, true) },
};
export const allSunlight = {
  ...sunlight,
  caloric: { id: "caloricSummer", label: "Brightest half-year", units: "GJ/m²",
    read: (wasm, e, tilt, p) => wasm.caloric_summer_65(e, tilt, p) },
};
export const sunlightMeasures = Object.values(allSunlight).map(({ id, label }) => [id, label]);
export const onsetLink = id => "deep-time.html?example=sunlight&metric=" + id + "#deep-onsets";

export function angularDifference(first, second) {
  return Math.atan2(Math.sin(second - first), Math.cos(second - first));
}

// The input rows have already been converted from J2000 to ka BP.
export function interpolateOrbit(rows, age) {
  const index = Math.floor(age + 0.05);
  const [start, eccentricity, tilt, phase] = rows[index];
  const [, nextEccentricity, nextTilt, nextPhase] = rows[index + 1];
  const fraction = age - start;
  return [tilt + fraction * (nextTilt - tilt), phase + fraction * angularDifference(phase, nextPhase),
    eccentricity + fraction * (nextEccentricity - eccentricity)];
}
