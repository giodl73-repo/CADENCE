export const day = 86400000;
const rad = Math.PI / 180;
const clamp = x => Math.min(1, Math.max(-1, x));

function cosine(lon, lat, lon0, lat0) {
  return clamp(Math.sin(lat * rad) * Math.sin(lat0 * rad) +
    Math.cos(lat * rad) * Math.cos(lat0 * rad) * Math.cos((lon - lon0) * rad));
}

export function featureAngles(lon, lat, row) {
  const [, , obsLon, obsLat, sunLon, sunLat, km] = row;
  const dot = cosine(lon, lat, obsLon, obsLat);
  const earth = Math.atan2(km * dot - 1737.4, km * Math.sqrt(1 - dot * dot)) / rad;
  const sun = Math.asin(cosine(lon, lat, sunLon, sunLat)) / rad;
  return { earth, sun };
}

export function limbSamples(data, { site, lon, lat, light, view }) {
  return data.sites[site].samples.map(row => ({
    time: Date.parse(data.epoch) + row[0] * 3600000,
    altitude: row[1], obsLon: (row[2] + 540) % 360 - 180, obsLat: row[3],
    fraction: row[7], ...featureAngles(lon, lat, row),
  })).filter(row => row.sun >= light && row.earth >= view);
}

function bounds(first, last) {
  if (first > last) throw new Error("The first year must be at or before the last year.");
  const start = Date.UTC(first, 0, 1) / day, end = Date.UTC(last + 1, 0, 1) / day;
  return t => t >= start && t < end;
}

export function foldedTurns(data, { first, last, pole, period }) {
  const inside = bounds(first, last);
  const rows = data.extrema.filter(([t, dec]) => inside(t) && (dec > 0) === (pole === "north"));
  return rows.map(([t, dec], i) => {
    const residual = t - rows[0][0] - i * period;
    const fraction = residual / period;
    return {
      t, dec, residual, phase: fraction - Math.floor(fraction),
      drift: i === 0 ? null : (t - rows[i - 1][0] - period) * 24,
    };
  });
}

export function median(values) {
  const v = [...values].sort((a, b) => a - b);
  return (v[Math.floor((v.length - 1) / 2)] + v[Math.floor(v.length / 2)]) / 2;
}

export function umbralSeasons(data, { from, to }) {
  const inside = bounds(from, to);
  const windows = data.seasons.filter(([lo, hi]) => inside((lo + hi) / 2))
    .map(([lo, hi, peak, kind]) => ({ lo, hi, span: hi - lo, peak, kind }));
  const spans = windows.map(w => w.span);
  return {
    windows, low: Math.min(...spans), high: Math.max(...spans), median: median(spans),
    peaks: windows.filter(w => w.kind).length,
    exceptions: data.exceptions.filter(([t]) => inside(t)),
  };
}

export function seriesStats(pairs, cutoff, shift) {
  return Object.entries(pairs).map(([series, group]) => {
    const rows = group.map(row => ({ ...row, distance: row.distances[shift] }));
    const absolute = key => median(rows.map(row => Math.abs(row[key])));
    return {
      series, rows, matches: rows.filter(row => row.distance <= cutoff).length,
      km: absolute("distance"), gamma: absolute("gamma"), magnitude: absolute("magnitude"),
      duration: absolute("duration"), ut: absolute("utMinutes"),
    };
  });
}
