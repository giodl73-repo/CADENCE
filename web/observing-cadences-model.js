export const astronomySource = "https://www.npmjs.com/package/astronomy-engine/v/2.1.19";
export const meteorSource = "https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25";
export const localEclipseName = "Solar eclipse visible at selected site (modeled)";
export const dayMs = 86400000;
const quarterHour = 900000;
const rad = Math.PI / 180;

// Nominal J2000 solar longitude, radiant RA and radiant declination in degrees.
export const showers = {
  quadrantids: ["Quadrantids", 283.15, 230, 49],
  lyrids: ["April Lyrids", 32.32, 271, 34],
  eta: ["Eta Aquariids", 45.5, 338, -1],
  perseids: ["Perseids", 140, 48, 58],
  orionids: ["Orionids", 208, 95, 16],
  southTaurids: ["Southern Taurids", 223, 52, 15],
  northTaurids: ["Northern Taurids", 230, 58, 22],
  leonids: ["Leonids", 235.27, 152, 22],
  geminids: ["Geminids", 262.2, 112, 33],
  ursids: ["Ursids", 270.7, 217, 76],
};

export const meteorEventName = key => showers[key][0] + " nominal maximum";

export function localSolarEclipses(astronomy, { year, span, latitude, longitude }) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100 || ![10, 25, 50].includes(span) ||
    !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error("Choose a valid site, start year from 1900–2100, and search span.");
  }
  const observer = new astronomy.Observer(latitude, longitude, 0);
  const start = new Date(Date.UTC(year, 0, 1));
  const end = Date.UTC(year + span, 0, 1);
  const events = [];
  for (let eclipse = astronomy.SearchLocalSolarEclipse(start, observer);
    eclipse.peak.time.date.getTime() < end;
    eclipse = astronomy.NextLocalSolarEclipse(eclipse.peak.time, observer)) {
    const time = eclipse.peak.time.date.getTime();
    const gapDays = events.length ? (time - events.at(-1).time) / dayMs : null;
    events.push({ time, kind: eclipse.kind, obscuration: eclipse.obscuration,
      altitude: eclipse.peak.altitude, gapDays });
  }
  return { start: start.getTime(), end, events };
}

export function solarLongitudeJ2000(astronomy, date) {
  const vector = astronomy.GeoVector("Sun", date, true);
  const rotated = astronomy.RotateVector(astronomy.Rotation_EQJ_ECL(), vector);
  return astronomy.SphereFromVector(rotated).lon;
}

export function nominalMeteorPeak(astronomy, year, key) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100 || !Object.hasOwn(showers, key)) {
    throw new Error("Choose a shower and a year from 1900 through 2100.");
  }
  const longitude = showers[key][1];
  const approximate = astronomy.SearchSunLongitude(longitude, new Date(Date.UTC(year, 0, 1)), 366);
  if (!approximate) throw new Error("The nominal solar longitude crossing could not be bracketed.");
  let low = approximate.date.getTime() - 4 * dayMs;
  let high = approximate.date.getTime() + 4 * dayMs;
  const offset = time => ((solarLongitudeJ2000(astronomy, new Date(time)) - longitude + 540) % 360) - 180;
  if (offset(low) > 0 || offset(high) < 0) throw new Error("The J2000 longitude crossing was outside the search bracket.");
  while (high - low > 1000) {
    const middle = Math.floor((low + high) / 2);
    if (offset(middle) < 0) low = middle;
    else high = middle;
  }
  return Math.floor((low + high) / 2);
}

export function showerConditions(astronomy, peak, key, latitude, longitude, minRadiant) {
  const observer = new astronomy.Observer(latitude, longitude, 0);
  const [, , ra, dec] = showers[key];
  const evaluate = time => {
    const date = new Date(time);
    const at = astronomy.MakeTime(date);
    const horizon = coordinates => astronomy.Horizon(at, observer, coordinates.ra, coordinates.dec).altitude;
    const sun = horizon(astronomy.Equator("Sun", at, observer, true, true));
    const moon = horizon(astronomy.Equator("Moon", at, observer, true, true));
    const direction = new astronomy.Vector(Math.cos(dec * rad) * Math.cos(ra * rad),
      Math.cos(dec * rad) * Math.sin(ra * rad), Math.sin(dec * rad), at);
    const radiant = horizon(astronomy.EquatorFromVector(astronomy.RotateVector(astronomy.Rotation_EQJ_EQD(at), direction)));
    return { time, sun, moon, radiant, qualifies: sun <= -18 && moon <= 0 && radiant >= minRadiant };
  };
  const samples = [];
  for (let index = -96; index <= 96; index++) samples.push(evaluate(peak + index * quarterHour));
  const windows = [];
  let start;
  for (const [index, sample] of samples.entries()) {
    if (sample.qualifies && start === undefined) start = sample.time;
    if (start !== undefined && (!sample.qualifies || index === samples.length - 1)) {
      const end = sample.qualifies ? sample.time : samples[index - 1].time;
      windows.push({ start, end });
      start = undefined;
    }
  }
  return { samples, windows, atPeak: samples[96], illumination: astronomy.Illumination("Moon", new Date(peak)).phase_fraction };
}
