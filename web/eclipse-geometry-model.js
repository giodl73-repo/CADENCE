export const eclipseSource = "https://www.npmjs.com/package/astronomy-engine/v/2.1.19";
const day = 86400000;
const hour = day / 24;
const auKm = 149597870.7;

export function geometryRange(year, years) {
  if (!Number.isInteger(year) || year < 1900 || ![1, 3, 5].includes(years) || year + years > 2101) {
    throw new Error("Choose one, three, or five years entirely within 1900–2100.");
  }
  return { start: Date.UTC(year, 0, 1), end: Date.UTC(year + years, 0, 1) };
}

const eventTime = item => (item.time ?? item.peak).date.getTime();

function collect(first, next, end) {
  const records = [];
  for (let record = first; eventTime(record) < end; record = next(record)) records.push(record);
  return records;
}

function nearest(records, time) {
  return records.reduce((best, item) => Math.abs(eventTime(item) - time) < Math.abs(eventTime(best) - time) ? item : best);
}

export function eclipseGeometry(astronomy, year, years) {
  const { start, end } = geometryRange(year, years);
  const paddedStart = new Date(start - 20 * day);
  const paddedEnd = end + 20 * day;
  const phases = collect(astronomy.SearchMoonQuarter(paddedStart), astronomy.NextMoonQuarter, end)
    .filter(item => (item.quarter === 0 || item.quarter === 2) && eventTime(item) >= start);
  const nodes = collect(astronomy.SearchMoonNode(paddedStart), astronomy.NextMoonNode, paddedEnd);
  const apsides = collect(astronomy.SearchLunarApsis(new Date(start - 30 * day)), astronomy.NextLunarApsis, end + 30 * day);
  const solar = collect(astronomy.SearchGlobalSolarEclipse(paddedStart),
    item => astronomy.NextGlobalSolarEclipse(item.peak), paddedEnd);
  const lunar = collect(astronomy.SearchLunarEclipse(paddedStart),
    item => astronomy.NextLunarEclipse(item.peak), paddedEnd);
  const perigees = apsides.filter(item => item.kind === astronomy.ApsisKind.Pericenter);
  const apogees = apsides.filter(item => item.kind === astronomy.ApsisKind.Apocenter);
  const rows = phases.map(phase => {
    const time = eventTime(phase);
    const full = phase.quarter === 2;
    const node = nearest(nodes, time);
    const perigee = nearest(perigees, time);
    const apogee = nearest(apogees, time);
    const nearestEclipse = nearest(full ? lunar : solar, time);
    const eclipse = nearestEclipse && Math.abs(eventTime(nearestEclipse) - time) < day ?
      { kind: nearestEclipse.kind, time: eventTime(nearestEclipse) } : null;
    const moon = astronomy.EclipticGeoMoon(phase.time);
    return {
      full, time, nodeHours: (time - eventTime(node)) / hour,
      ascending: node.kind === astronomy.NodeEventKind.Ascending,
      perigeeHours: (time - eventTime(perigee)) / hour,
      apogeeHours: (time - eventTime(apogee)) / hour,
      latitude: moon.lat, km: moon.dist * auKm, eclipse,
    };
  });
  const groups = [];
  for (const event of [...solar, ...lunar].sort((a, b) => eventTime(a) - eventTime(b))) {
    const time = eventTime(event);
    const group = groups.at(-1);
    if (!group || time - group.end > 40 * day) groups.push({ start: time, end: time });
    else group.end = time;
  }
  return { start, end, rows, groups: groups.filter(group => group.start < end && group.end >= start) };
}

export const geometryNames = {
  newMoon: "New Moon near lunar node (modeled)",
  fullMoon: "Full Moon near lunar node (modeled)",
  perigee: "New or Full Moon near perigee (modeled)",
  solar: "Solar eclipse (geometry model)",
  lunar: "Lunar eclipse (geometry model)",
};

export function geometryRecords(rows, nodeLimit, apsisLimit) {
  if (![nodeLimit, apsisLimit].every(value => Number.isFinite(value) && value >= 0 && value <= 168)) {
    throw new Error("Choose offsets from 0 to 168 hours.");
  }
  const records = [];
  for (const row of rows) {
    if (Math.abs(row.nodeHours) <= nodeLimit) records.push({
      event: row.full ? geometryNames.fullMoon : geometryNames.newMoon, time: row.time,
    });
    if (Math.abs(row.perigeeHours) <= apsisLimit) records.push({ event: geometryNames.perigee, time: row.time });
    if (row.eclipse) records.push({ event: row.full ? geometryNames.lunar : geometryNames.solar, time: row.eclipse.time });
  }
  return records;
}
