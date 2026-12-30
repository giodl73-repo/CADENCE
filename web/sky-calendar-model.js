import { dayMs, hourMs, delta, midnight, localStamp, location, horizontal, starOfDate, crossings, minimize } from "./site-time.js";

export const targets = {
  "Sgr A*": [266.41683, -29.00781],
  Sirius: [101.28716, -16.71612],
  Arcturus: [213.9153, 19.1824],
  Vega: [279.2347, 38.7837],
};
export function starSky(A, site, ms) {
  return Object.entries(targets).map(([name, [ra, dec]]) => {
    const s = starOfDate(A, ms, ra, dec);
    const { azimuth, altitude } = A.Horizon(new Date(ms), site, s.ra, s.dec);
    return { name, azimuth, altitude };
  });
}

export function dayView(A, { latitude, longitude, zone, date, lock, minute }) {
  const site = location(A, latitude, longitude, zone);
  const start = midnight(date, zone);
  if (date < "1900-01-01" || date > "2100-12-31" || !["Clock", "Sunrise", "Sunset"].includes(lock) ||
      !Number.isInteger(minute) || minute < 0 || minute >= 1440) throw new Error("Check the date, time and lock.");
  const track = Array.from({ length: 145 }, (_, i) => horizontal(A, site, start + i * 600000, "Sun"));
  const events = crossings(A, "Sun", site, start, start + dayMs);
  const instant = lock === "Clock" ? start + minute * 60000 : events.find(e =>
    e.direction === (lock === "Sunrise" ? 1 : -1))?.ms;
  const sky = instant === undefined ? [] : objectsNow(A, site, instant);
  return { track, events, instant, sky, start, site };
}
export function objectsNow(A, site, instant) {
  return [
    ...["Sun", "Moon", "Venus", "Jupiter"].map(name => ({ name, ...horizontal(A, site, instant, name) })),
    ...starSky(A, site, instant),
  ];
}

export function sunMatches(A, { lat, lon, offset, targetDate, clock, tolerance, back }) {
  const start = midnight(targetDate, offset), site = location(A, lat, lon, offset);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock) || !(tolerance > 0 && tolerance <= 15) ||
      !Number.isInteger(back) || back < 1 || back > 366) throw new Error("Use a clock time, an angle up to 15° and 1–366 previous dates.");
  const [h, m] = clock.split(":").map(Number);
  const position = t => horizontal(A, site, t, "Sun");
  const goal = position(start + (60 * h + m) * 60000);
  const score = t => {
    const p = position(t);
    return Math.max(Math.abs(p.altitude - goal.altitude), Math.abs(delta(p.azimuth, goal.azimuth)));
  };
  const rows = [];
  for (let d = 1; d <= back; d++) {
    const s = start - d * dayMs, end = s + dayMs - 1;
    const grid = Array.from({ length: 25 }, (_, j) => Math.min(end, s + j * hourMs));
    const scores = grid.map(score);
    const candidates = [s, end];
    // Refine every hourly local minimum, including intervals beside midnight.
    for (let i = 0; i < grid.length; i++) {
      if (scores[i] <= (scores[i - 1] ?? Infinity) && scores[i] <= (scores[i + 1] ?? Infinity)) {
        candidates.push(minimize(score, grid[i - 1] ?? s, grid[i + 1] ?? end, 100));
      }
    }
    const t = candidates.map(ms => ({ ms, error: score(ms) })).sort((a, b) => a.error - b.error)[0];
    const p = position(t.ms);
    rows.push({ ...p, error: t.error, azGap: delta(p.azimuth, goal.azimuth), altGap: p.altitude - goal.altitude });
  }
  return { goal, rows: rows.filter(r => r.error <= tolerance), nearest: rows.reduce((a, b) => a.error < b.error ? a : b) };
}

function byDate(A, body, site, start, days) {
  const rows = Array.from({ length: days }, (_, i) => ({ start: start + i * dayMs, rise: [], set: [] }));
  for (const e of crossings(A, body, site, start, start + days * dayMs)) {
    rows[Math.floor((e.ms - start) / dayMs)][e.direction === 1 ? "rise" : "set"].push(e);
  }
  return rows;
}

export function moonTable(A, { moonLat, moonLon, moonZone, first, days }) {
  const start = midnight(first, moonZone), site = location(A, moonLat, moonLon, moonZone);
  if (!Number.isInteger(days) || days < 1 || days > 366) throw new Error("Use 1–366 days.");
  return byDate(A, "Moon", site, start, days);
}

export function extrema(rows, which) {
  const events = rows.flatMap(row => row[which].map(e => ({ ...e, minute: Math.floor((e.ms - row.start) / 60000) })));
  const values = events.map(e => e.minute);
  return { first: events.filter(e => e.minute === Math.min(...values)),
    last: events.filter(e => e.minute === Math.max(...values)), missing: rows.filter(row => !row[which].length).length };
}

export function skyYear(A, { year, north, east, utc, darkness, minimum }) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100 || !(minimum >= 0 && minimum <= 90) ||
    ![-6, -12, -18].includes(+darkness)) throw new Error("Choose a year in 1900–2100, a twilight limit and a height from 0° to 90°.");
  const site = location(A, north, east, utc), start = Date.UTC(year, 0) - utc * hourMs;
  const days = (Date.UTC(year + 1, 0) - Date.UTC(year, 0)) / dayMs;
  const rows = byDate(A, "Sun", site, start, days);
  for (const row of rows) {
    const target = starOfDate(A, row.start + dayMs / 2, ...targets["Sgr A*"]);
    row.max = null;
    row.visible = 0;
    for (let j = 0; j < 72; j++) {
      const ms = row.start + (j + 0.5) * dayMs / 72;
      if (horizontal(A, site, ms, "Sun").altitude > Number(darkness)) continue;
      const { altitude } = A.Horizon(new Date(ms), site, target.ra, target.dec);
      row.max = Math.max(row.max ?? -90, altitude);
      if (altitude >= minimum) row.visible += 20;
    }
  }
  return { rows, rise: extrema(rows, "rise"), set: extrema(rows, "set") };
}

// Worked examples use the same apparent sidereal time and observer model as the charts.
export function sidereal(A, start, hours, longitude = 0) {
  const initial = A.SiderealTime(new Date(start)) + longitude / 15;
  const offset = ((hours - initial) % 24 + 24) % 24;
  const answers = [];
  for (const h of [offset, offset + 24]) {
    let t = start + h * hourMs / 1.00273791;
    for (let j = 0; j < 3; j++) t -= delta((A.SiderealTime(new Date(t)) + longitude / 15) * 15, hours * 15) / 15 * hourMs / 1.00273791;
    t = Math.round(t);
    if (t >= start && t < start + dayMs && !answers.includes(t)) answers.push(t);
  }
  return answers;
}

export function shortestShadow(A, site, ms) {
  const transit = A.SearchHourAngle("Sun", site, 0, new Date(ms)).time.date.getTime();
  const best = minimize(t => -horizontal(A, site, t, "Sun").altitude, transit - hourMs, transit + hourMs);
  const describe = t => {
    const { altitude } = horizontal(A, site, t, "Sun");
    return { time: localStamp(t, 0), altitude, shadow: altitude > 0 ? 1 / Math.tan(altitude * Math.PI / 180) : null };
  };
  return [describe(A.Seasons(new Date(ms).getUTCFullYear()).jun_solstice.date.getTime()), describe(transit), describe(best)];
}
