export const dayMs = 86400000, hourMs = 3600000;
export const wrap = x => (x % 360 + 360) % 360;
export const delta = (a, b) => wrap(a - b + 180) - 180;
export function midnight(date, zone) {
  const start = Date.parse(date + "T00:00:00Z");
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(start) ||
      new Date(start).toISOString().slice(0, 10) !== date || !(zone >= -12 && zone <= 14)) {
    throw new Error("Use a valid calendar day and UTC offset from −12 to +14 hours.");
  }
  return start - zone * hourMs;
}
export function location(A, latitude, longitude, zone) {
  if (!(latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180 &&
      zone >= -12 && zone <= 14)) throw new Error("Check the latitude, east longitude and UTC offset.");
  return new A.Observer(latitude, longitude, 0);
}
export function localStamp(ms, zone) {
  return new Date(ms + zone * hourMs).toISOString().slice(0, 19).replace("T", " ");
}
export function horizontal(A, site, ms, body) {
  const at = A.MakeTime(new Date(ms));
  const { ra, dec } = A.Equator(body, at, site, true, true);
  const { altitude, azimuth } = A.Horizon(at, site, ra, dec);
  return { ms, altitude, azimuth, dec };
}
export function starOfDate(A, ms, raDeg, decDeg) {
  const at = A.MakeTime(new Date(ms));
  const v = A.VectorFromSphere(new A.Spherical(decDeg, raDeg, 1), at);
  return A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(at), v));
}
export function crossings(A, body, site, start, end) {
  if (!(end > start && end - start <= 367 * dayMs)) throw new Error("Choose a span of up to 367 days.");
  const events = [];
  for (const direction of [1, -1]) {
    let t = start - 1000;
    while (t < end) {
      const evt = A.SearchRiseSet(body, site, direction, new Date(t), (end - t) / dayMs);
      if (!evt) break;
      const ms = evt.date.getTime();
      if (ms <= t) throw new Error("Could not advance the horizon search.");
      if (ms >= end) break;
      if (ms >= start) events.push({ ...horizontal(A, site, ms, body), direction });
      t = ms + 1000;
    }
  }
  return events.sort((a, b) => a.ms - b.ms);
}
export function minimize(score, a, b, precision = 1000) {
  while (b - a > precision) {
    const d = (b - a) / 3;
    if (score(a + d) <= score(b - d)) b -= d;
    else a += d;
  }
  return Math.round((a + b) / 2);
}
