const calendarGuide = "https://eclipse.gsfc.nasa.gov/SEhelp/calendars.html";
const solarTerms = "https://www.hko.gov.hk/en/gts/time/24solarterms.htm";
const islamicGuide = "https://aa.usno.navy.mil/faq/islamic";
const names = ["Vernal Equinox", "Bright and Clear", "Corn Rain", "Summer Commences", "Corn Forms", "Corn on Ear",
  "Summer Solstice", "Moderate Heat", "Great Heat", "Autumn Commences", "End of Heat", "White Dew", "Autumnal Equinox",
  "Cold Dew", "Frost", "Winter Commences", "Light Snow", "Heavy Snow", "Winter Solstice", "Moderate Cold",
  "Severe Cold", "Spring Commences", "Spring Showers", "Insects Waken"];
const localRamadan = [
  ["2025-03-01", "https://www.spa.gov.sa/en/N2273191"],
  ["2026-02-18", "https://spa.gov.sa/en/N2517924"],
];
const islamicMonths = ["Muharram", "Safar", "Rabi I", "Rabi II", "Jumada I", "Jumada II", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"];
const leapYears = new Set([3, 6, 8, 11, 14, 17, 19]);
const dayMs = 86400000;
const iso = date => date.toISOString().slice(0, 10);
const formatter = (calendar, month) => new Intl.DateTimeFormat("en", { calendar, month, year: "numeric", day: "numeric", timeZone: "UTC" });
const parts = (format, time) => Object.fromEntries(format.formatToParts(time).map(({ type, value }) => [type, value]));

export function calendarEvents(year) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error("Choose a year from 1900 to 2100.");
  const records = [];
  const add = (event, date, source, detail) => records.push({ event, date, source, detail });
  let start = new Date(Date.UTC(year - 1, 11, 31));
  for (let i = 0; i < 24; i++) {
    const slot = (i + 19) % 24;
    const longitude = slot * 15;
    const crossing = Astronomy.SearchSunLongitude(longitude, start, 25);
    if (!crossing) throw new Error("Solar longitude crossing could not be calculated.");
    add("Solar term · " + names[slot], iso(crossing.date), solarTerms, longitude + "° · " + crossing.date.toISOString().slice(11, 16) + " UTC");
    start = new Date(crossing.date.getTime() + dayMs);
  }
  const hebrew = formatter("hebrew", "long");
  const islamic = formatter("islamic-civil", "numeric");
  for (let time = Date.UTC(year, 0, 1); time < Date.UTC(year + 1, 0, 1); time += dayMs) {
    const civil = parts(islamic, time);
    const fixed = parts(hebrew, time);
    if (civil.day === "1") add("Tabular Islamic · " + islamicMonths[Number(civil.month) - 1], iso(new Date(time)), islamicGuide, civil.year + " AH · arithmetic");
    if (fixed.day === "1" && fixed.month === "Adar I") {
      const cycleYear = (Number(fixed.year) - 1) % 19 + 1;
      if (!leapYears.has(cycleYear)) throw new Error("Unexpected Hebrew intercalation.");
      add("Hebrew leap month · Adar I", iso(new Date(time)), calendarGuide, fixed.year + " AM · year " + cycleYear + " of 19");
    }
  }
  for (const [date, source] of localRamadan) {
    if (date.startsWith(String(year))) add("Ramadan · Saudi public observance", date, source, "Local civil date reported by SPA");
  }
  return records.sort((a, b) => a.date.localeCompare(b.date));
}
