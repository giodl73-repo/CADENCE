import { dayMs } from "./observing-cadences-model.js";

export const hour = 3600000;
export const isoMinute = time => new Date(time).toISOString().slice(0, 16).replace("T", " ");

export function solarYear(astronomy, solarClock, year) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error("Choose a year from 1900 through 2100.");
  const end = Date.UTC(year + 1, 0, 1);
  const points = [];
  for (let instant = Date.UTC(year, 0, 1, 12); instant < end; instant += dayMs) {
    const at = astronomy.MakeTime(new Date(instant));
    const vector = astronomy.RotateVector(astronomy.Rotation_EQJ_EQD(at), astronomy.GeoVector("Sun", at, true));
    const { ra, dec } = astronomy.EquatorFromVector(vector);
    // At Greenwich mean noon the apparent Sun's signed hour angle gives the time difference.
    const minutes = ((astronomy.SiderealTime(at) - ra + 36) % 24 - 12) * 60;
    const point = (tilt, ellipse) => ({
      minutes: solarClock(at.ut, tilt, ellipse, 0),
      dec: solarClock(at.ut, tilt, ellipse, 1),
    });
    points.push({
      date: isoMinute(instant).slice(0, 10), reference: { minutes, dec },
      both: point(true, true), tilt: point(true, false), ellipse: point(false, true),
    });
  }
  const minutes = points.map(p => p.reference.minutes);
  const errors = points.map(p => Math.abs(p.reference.minutes - p.both.minutes) * 60);
  return {
    points, min: points[minutes.indexOf(Math.min(...minutes))], max: points[minutes.indexOf(Math.max(...minutes))],
    maxError: Math.max(...errors), rms: Math.sqrt(errors.reduce((sum, x) => sum + x * x, 0) / errors.length),
  };
}

export function winterDays(astronomy, observer, solstice, offset) {
  const midnight = Math.floor((solstice + offset * hour) / dayMs) * dayMs - offset * hour;
  return Array.from({ length: 7 }, (_, i) => {
    const start = midnight + (i - 3) * dayMs;
    const date = isoMinute(start + offset * hour).slice(0, 10);
    const rise = astronomy.SearchRiseSet("Sun", observer, 1, new Date(start), 1)?.date.getTime();
    if (rise === undefined || rise >= start + dayMs) return { date };
    const set = astronomy.SearchRiseSet("Sun", observer, -1, new Date(rise), 1)?.date.getTime();
    if (set === undefined) return { date };
    return { date, rise, set, seconds: (set - rise) / 1000 };
  });
}

export function nearAphelia(rows, hours) {
  if (!Number.isFinite(hours) || hours < 0 || hours > 48) throw new Error("Choose 0 to 48 hours.");
  return rows.filter(row => Math.abs(row.offsetHours) <= hours).reverse();
}
