export const sarosEventName = family => "Solar Saros " + family + " member";
export const dayMs = 86400000;

export function longitudeChange(before, after) {
  return ((after - before + 540) % 360) - 180;
}

export function selectComparison(rows, id, step) {
  const selected = rows.find(row => row.id === id);
  if (!selected) return [];
  return [selected, rows.find(row => row.member === selected.member + step)].filter(Boolean);
}

export function siteCircumstances(astronomy, row, latitude, longitude) {
  const expected = Date.parse(row.utc);
  const observer = new astronomy.Observer(latitude, longitude, 0);
  const event = astronomy.SearchLocalSolarEclipse(new Date(expected - dayMs), observer);
  return Math.abs(event.peak.time.date.getTime() - expected) < dayMs / 2 ? event : null;
}
