const bodies = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

// Astronomy Engine returns the conventional north pole of date, expressed
// in J2000 equatorial coordinates. The positive spin direction reverses
// that pole for a negative rate of change of the prime meridian.
export function poleVectors(A, { poleDay, utHour, poleSign }) {
  const ms = Date.parse(poleDay + "T00:00Z") + utHour * 3600000;
  if (!(ms >= Date.UTC(1900, 0, 1) && ms < Date.UTC(2101, 0, 1)))
    throw new Error("Use an epoch in the 1900–2100 teaching range.");
  return bodies.map(body => {
    const t = new Date(ms);
    const p = A.RotationAxis(body, t);
    const retrograde = A.RotationAxis(body, new Date(ms + 86400000)).spin < p.spin;
    const scale = retrograde && poleSign === "Spin" ? -1 : 1;
    const [x, y, z] = [p.north.x, p.north.y, p.north.z].map(v => scale * v);
    return { body, ms, x, y, z, retrograde,
      ra: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360,
      dec: Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI };
  });
}

export function torque(wasm, v, distance = v.au) {
  const days = 365.256 * Math.sqrt(distance ** 3 / v.stellar);
  const locked = v.rotation === "Locked";
  const hours = locked ? 24 * days : v.spin;
  const h = v.shape === "Fixed" ? v.elliptic : v.elliptic * (86164.09 / 3600 / hours) ** 2;
  if (h >= 1) throw new Error("The scaled ellipticity exceeds this model. Slow the spin or reduce the reference value.");
  const rate = wasm.spin_precession(days, hours, h, v.tilt, v.e);
  const flat = v.tilt === 0 || v.tilt === 180;
  const years = !rate || flat ? null : 1296000 / Math.abs(rate);
  const warnings = [];
  if (locked || Math.abs(hours / (days * 24) - 1) < .001)
    warnings.push("The synchronous case omits tidal triaxiality, libration and resonant torques.");
  if (hours < 2 || h > .05) warnings.push("Check rotational breakup and the assumed shape response.");
  if (years && years < 100 * Math.max(days, hours / 24) / 365.25)
    warnings.push("Less than 100 orbits or spins per turn. Slow precession may be a poor approximation.");
  if (flat) warnings.push("An aligned pole has no cone to trace. The quoted rate is the limiting coefficient.");
  return { distance, hours, days, h, rate, years, warnings };
}

export function seasons(wasm, v) {
  const year = Number(v.equinox.slice(0, 4));
  const [period, ecc, peri, rotation] = v.world === "Mars" ?
    [686.9726, .0934, 251 + .0064891 * (year - 2000), 24.622962] :
    v.world === "Earth" ? [365.2422, .0167, 282.94, 86164.09 / 3600] :
    [v.period, v.ecc, v.peri, v.sidereal];
  if (rotation === 0) throw new Error("Give the signed rotation period in hours. Zero is undefined.");
  const rate = Math.abs(24 / rotation - 1 / period);
  const solarDay = rate < 1e-12 ? null : 1 / rate;
  const start = Date.parse(v.equinox + "T00:00Z");
  let elapsed = 0;
  const quarters = [0, 90, 180, 270].map(ls => {
    const days = wasm.season_days(period, ecc, peri, ls, ls + 90);
    const at = start + elapsed * 86400000;
    elapsed += days;
    return { ls, at, days, finish: start + elapsed * 86400000, sols: solarDay ? days / solarDay : null };
  });
  return { period, ecc, peri, rotation, solarDay, quarters };
}

export function seasonPoint(wasm, orbit, fraction) {
  const { period, ecc, peri } = orbit;
  const longitude = wasm.season_angle(fraction, ecc, peri);
  const angle = longitude * Math.PI / 180;
  const distance = (1 - ecc ** 2) / (1 + ecc * Math.cos(angle - peri * Math.PI / 180));
  return { longitude, distance, days: fraction * period,
    x: distance * Math.cos(angle), y: distance * Math.sin(angle) };
}

// Rounded mass ratios and distances from Fitzpatrick's Newtonian Dynamics,
// Table 12.1. Use Mercury as the test orbit so all perturbers are exterior.
export function perihelionTerms(count) {
  const params = [[2.45e-6, .723], [3.04e-6, 1], [3.23e-7, 1.52], [9.55e-4, 5.2],
    [2.86e-4, 9.54], [4.36e-5, 19.19], [5.18e-5, 30.07]];
  return params.map(([ratio, distance], i) => {
    const x = .387 / distance;
    let series = 0, term = 1;
    for (let j = 0; j < count; j++) {
      series += term;
      term *= x * x * (j + 1.5) * (j + 2.5) / ((j + 1) * (j + 2));
    }
    const value = ratio * x ** 3 * series;
    return { body: bodies[i + 1], ratio, distance, value, arcsec: value * 972000 / .241 };
  });
}
