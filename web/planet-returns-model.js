import { dayMs } from "./observing-cadences-model.js";
import { hour } from "./solar-time-model.js";

export function marsEncounter(astronomy, start) {
  const opposition = astronomy.SearchRelativeLongitude("Mars", 0, start);
  const first = astronomy.SearchPlanetApsis("Mars", opposition.AddDays(-370));
  const perihelia = [];
  for (let event = first; event.time.ut < opposition.ut + 370; event = astronomy.NextPlanetApsis("Mars", event)) {
    if (event.kind === astronomy.ApsisKind.Pericenter) perihelia.push(event.time);
  }
  const nearest = perihelia.sort((a, b) => Math.abs(a.ut - opposition.ut) - Math.abs(b.ut - opposition.ut))[0];
  const sample = time => {
    const { mag, geo_dist, helio_dist, phase_angle } = astronomy.Illumination("Mars", new Date(time));
    return { time, magnitude: mag, earthAU: geo_dist, sunAU: helio_dist, phase: phase_angle };
  };
  const aligned = sample(opposition.date.getTime());
  let brightest = aligned;
  let closest = aligned;
  for (let h = -60 * 24; h <= 60 * 24; h++) {
    const point = sample(aligned.time + h * hour);
    if (point.magnitude < brightest.magnitude) brightest = point;
    if (point.earthAU < closest.earthAU) closest = point;
  }
  return { aligned, closest, brightest, perihelion: sample(nearest.date.getTime()) };
}

export function mercuryIntervals(astronomy, start) {
  const dates = [];
  let at = start;
  for (let i = 0; i < 10; i++) {
    const found = astronomy.SearchRelativeLongitude("Mercury", 0, at);
    dates.push(found.date.getTime());
    at = found.AddDays(1);
  }
  return dates.slice(1).map((end, i) => ({ start: dates[i], end, days: (end - dates[i]) / dayMs }));
}

export function venusLoop(astronomy, start) {
  const center = astronomy.SearchRelativeLongitude("Venus", 0, start).date.getTime();
  const position = instant => astronomy.Ecliptic(astronomy.GeoVector("Venus", new Date(instant), true));
  const origin = position(center).elon;
  const points = [];
  for (let i = -60; i <= 60; i++) {
    const time = center + i * dayMs;
    const { elon, elat } = position(time);
    const speed = ((position(time + hour).elon - position(time - hour).elon + 540) % 360 - 180) * 12;
    points.push({ time, longitude: elon, offset: (elon - origin + 540) % 360 - 180, latitude: elat, speed });
  }
  return points;
}

export function regulusWindows(groups, limit, firstYear, lastYear, minElongation) {
  if (!Object.hasOwn(groups, limit) || !Number.isInteger(firstYear) || !Number.isInteger(lastYear) ||
      firstYear < -1 || lastYear > 2015 || firstYear > lastYear ||
      !Number.isFinite(minElongation) || minElongation < 0 || minElongation > 180) {
    throw new Error("Choose an ordered range from astronomical year −1 through 2015 and valid angle limits.");
  }
  return groups[limit].filter(row => {
    const year = jdDate(row[2]).getUTCFullYear();
    return year >= firstYear && year <= lastYear && row[6] >= minElongation;
  });
}

// Use the Date calendar only for formatting these TDB labels. The file is sampled on exact hours.
export function jdDate(jd) {
  return new Date(Math.round((jd - 2440587.5) * 24) * hour);
}
