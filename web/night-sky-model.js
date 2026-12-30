import { lunarPhases, hour } from "./harbor-tides-model.js";
import { dayMs } from "./observing-cadences-model.js";

export const planets = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const step = hour / 12;

export function localSky(astronomy, observer, instant, body) {
  const at = astronomy.MakeTime(new Date(instant));
  const coords = astronomy.Equator(body, at, observer, true, true);
  const { altitude, azimuth } = astronomy.Horizon(at, observer, coords.ra, coords.dec);
  return { altitude, azimuth };
}

export function skyDay(astronomy, observer, start) {
  if (!Number.isFinite(start)) throw new Error("Choose a valid date.");
  const samples = [];
  for (let instant = start; instant < start + dayMs; instant += step) {
    const sun = localSky(astronomy, observer, instant, "Sun").altitude;
    const objects = planets.map(body => localSky(astronomy, observer, instant, body));
    samples.push({ instant, sun, objects });
  }
  return samples;
}

export function observingWindows(samples, index, minAltitude, maxSun) {
  const windows = [];
  for (const { instant, sun, objects } of samples) {
    if (sun > maxSun || objects[index].altitude < minAltitude) continue;
    const current = windows.at(-1);
    if (current && current.end + step === instant) current.end = instant;
    else windows.push({ start: instant, end: instant });
  }
  return windows;
}

export function verticalGap(sample) {
  const venus = sample.objects[planets.indexOf("Venus")];
  const jupiter = sample.objects[planets.indexOf("Jupiter")];
  return {
    azimuth: (venus.azimuth - jupiter.azimuth + 540) % 360 - 180,
    altitude: venus.altitude - jupiter.altitude,
    above: Math.min(venus.altitude, jupiter.altitude) > 0,
  };
}

function closestHorizonEvent(astronomy, observer, body, time, direction) {
  const matches = [-1, 1].map(span =>
    astronomy.SearchRiseSet(body, observer, direction, new Date(time), span)?.date.getTime())
    .filter(Number.isFinite);
  return matches.sort((a, b) => Math.abs(a - time) - Math.abs(b - time))[0];
}

export function fullMoonRises(astronomy, observer, year, offset) {
  const start = Date.UTC(year, 0, 1) - offset * hour;
  const end = Date.UTC(year + 1, 0, 1) - offset * hour;
  return lunarPhases(astronomy, start, end).filter(phase => phase.name === "Full Moon").map(({ time }) => {
    const sunset = closestHorizonEvent(astronomy, observer, "Sun", time, -1);
    const moonrise = sunset === undefined ? undefined : closestHorizonEvent(astronomy, observer, "Moon", sunset, 1);
    const lag = moonrise === undefined ? undefined : (moonrise - sunset) / 60000;
    return { time, sunset, moonrise, lag };
  });
}
