import { dayMs, horizontal, location } from "./site-time.js";

export const names = { N: "Penumbral", P: "Partial", T: "Total", A: "Annular", H: "Hybrid" };
export function yearCounts(text) {
  const years = Array.from({ length: 5000 }, (_, i) => [i - 1999, 0, 0]);
  for (const line of text.trim().split(/\r?\n/).slice(1)) {
    const [event, date] = line.split("\t");
    const year = Number(date.slice(0, -6));
    const key = event.startsWith("Solar") ? 1 : event.startsWith("Lunar") ? 2 : null;
    if (!years[year + 1999] || !key) throw new Error("Unexpected archive entry.");
    years[year + 1999][key]++;
  }
  return years;
}

export function count(years, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < -1999 || to > 3000 || from > to) {
    throw new Error("Enter ordered whole years within −1999 to 3000.");
  }
  const rows = years.slice(from + 1999, to + 2000);
  const sum = index => rows.reduce((s, r) => s + r[index], 0);
  return { rows, solar: sum(1), lunar: sum(2) };
}

export function rank(data, interval, choice) {
  const index = ["penumbra", "umbra", "total"].indexOf(interval);
  if (index < 0) throw new Error("Choose a contact interval.");
  const records = data.lunar.filter(e => e.minutes[index] !== null)
    .map(e => ({ date: e.td.slice(0, 10), duration: e.minutes[index], kind: names[e.kind] }))
    .sort((a, b) => b.duration - a.duration);
  records.forEach((r, i) => {
    r.rank = i && r.duration === records[i - 1].duration ? records[i - 1].rank : i + 1;
  });
  const mid = (records.length - 1) / 2;
  return { records, chosen: records.find(r => r.date === choice),
    median: (records[Math.floor(mid)].duration + records[Math.ceil(mid)].duration) / 2,
    mean: records.reduce((sum, r) => sum + r.duration, 0) / records.length };
}

export function eclipseCalendar(A, data, { first, last, latitude, longitude, mode }) {
  if (!Number.isInteger(first) || !Number.isInteger(last) || first < 2001 || last > 2100 ||
      first > last || !["World", "Site"].includes(mode)) throw new Error("Use ordered years within 2001–2100.");
  const start = Date.UTC(first, 0), end = Date.UTC(last + 1, 0);
  const site = location(A, latitude, longitude, 0);
  const time = e => Date.parse(e.ut + "Z");
  const inRange = e => time(e) >= start && time(e) < end;
  const global = data.solar.filter(inRange);
  const lunar = data.lunar.filter(inRange);
  if (mode === "World") {
    return { rows: global.map(e => ({ ms: time(e), kind: names[e.kind], saros: e.saros, altitude: null })),
      lunar: lunar.length };
  }
  const rows = [];
  for (let t = start - dayMs; t < end;) {
    const item = A.SearchLocalSolarEclipse(new Date(t), site);
    const ms = item.peak.time.date.getTime();
    if (ms >= end) break;
    const altitude = horizontal(A, site, ms, "Sun").altitude;
    if (ms >= start && altitude > 0) {
      const entry = data.solar.find(e => Math.abs(time(e) - ms) < dayMs / 2);
      rows.push({ ms, kind: item.kind[0].toUpperCase() + item.kind.slice(1),
        saros: entry?.saros ?? null, altitude });
    }
    t = ms + 10 * dayMs;
  }
  return { rows, lunar: lunar.filter(e => horizontal(A, site, time(e), "Moon").altitude > 0).length };
}

// RFC 5545. All event text here is fixed ASCII plus finite numbers, so fold by octet.
function fold(line) {
  return line.match(/.{1,72}/g).join("\r\n ");
}
function icalTime(ms) {
  return new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
}

export function iCalendar(rows, { mode, latitude, longitude }, now = Date.now()) {
  const local = mode === "Site";
  const scope = local ? "Site lat " + latitude + " lon " + longitude : "Global";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CADENCE//Solar eclipses//EN", "CALSCALE:GREGORIAN"];
  for (const e of rows) {
    const at = Math.round(e.ms / 60000) * 60000;
    const key = local ? latitude + "_" + longitude : "world";
    const note = local ? "Local peak above geometric horizon. Astronomy Engine 2.1.19."
      : "Greatest eclipse anywhere on Earth. Local visibility varies. NASA GSFC.";
    lines.push("BEGIN:VEVENT", "UID:solar-" + key + "-" + icalTime(at) + "@cadence.invalid",
      "DTSTAMP:" + icalTime(now), "DTSTART:" + icalTime(at), "TRANSP:TRANSPARENT",
      "SUMMARY:" + scope + " - " + e.kind + " solar eclipse peak",
      "DESCRIPTION:" + note + " UT modeled as UTC to nearest minute. Saros " + (e.saros ?? "unmatched") + ".",
      "END:VEVENT");
  }
  return [...lines, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
