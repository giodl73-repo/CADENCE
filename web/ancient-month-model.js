// Williams (1997, 2000), Lantink et al. (2022) and NASA's modern means.
// Sources, calibration and the age distinction are in guides/lunar.md.
export const ancientSettings = {
  lunations: { min: 13, max: 13.2, step: .01, initial: 13.1 },
  localDays: { min: 30, max: 31, step: .1, initial: 30.5 },
  axis: { min: 315300, max: 328300, step: 100, initial: 321800 },
  hours: { min: 16.7, max: 17.1, step: .01, initial: 16.9 },
};

export function monthSettings(params) {
  return Object.fromEntries(Object.entries(ancientSettings).map(([name, { min, max, step, initial }]) => {
    const n = Number(params.get(name));
    const delta = (n - min) / step;
    return [name, n >= min && n <= max && Math.abs(delta - Math.round(delta)) < 1e-8 ? n : initial];
  }));
}

const year = 365.25; // fixed reference year, in 24-hour days
export function months(wasm, { lunations, localDays, axis, hours }) {
  // The two tidal counts are inputs. Derive day length, do not sample
  // the quoted day length a second time as an independent measurement.
  const elatina = year / lunations;
  // At Joffre both values come from the published precession inference.
  const stars = wasm.lunar_sidereal_days(axis);
  const phase = wasm.synodic_days(year, stars);
  return [
    { id: "joffre", age: "Joffre", date: "2.46 billion years ago",
      phase, stars, local: phase * 24 / hours, hours },
    { id: "elatina", age: "Elatina–Reynella", date: "About 640–635 million years ago",
      phase: elatina, stars: year / (lunations + 1), local: localDays, hours: elatina * 24 / localDays },
    { id: "today", age: "Present", date: "Modern means",
      phase: 29.53059, stars: 27.32166, local: 29.53059, hours: 24 },
  ];
}

// Orthographic projection of a sphere lit by a distant Sun. The visible
// terminator is a half ellipse with horizontal radius R |cos(elongation)|.
// Right-lit waxing is the conventional north-up illustration.
export function lunarDisk(elapsed, phase) {
  const turns = elapsed / phase;
  const fraction = turns - Math.floor(turns);
  const cos = Math.cos(fraction * 2 * Math.PI);
  const lit = (1 - cos) / 2;
  const waxing = fraction < .5;
  const limb = waxing ? 1 : 0;
  const inner = cos < 0 ? limb : 1 - limb;
  const d = lit < 1e-10 ? "" : "M0 -42 A42 42 0 0 " + limb + " 0 42 A" +
    (42 * Math.abs(cos)).toFixed(5) + " 42 0 0 " + inner + " 0 -42 Z";
  const name = lit < .001 ? "New Moon" : lit > .999 ? "Full Moon" :
    Math.abs(cos) < .012 ? (waxing ? "First quarter" : "Last quarter") :
      (waxing ? "Waxing " : "Waning ") + (cos > 0 ? "crescent" : "gibbous");
  return { d, name, lit, turns };
}
