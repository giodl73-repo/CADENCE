const moon = "https://aa.usno.navy.mil/calculated/moon/phases?year=2026";
const planets = "https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_f_en.cgi";
const seasons = "https://aa.usno.navy.mil/calculated/seasons?dst=false&submit=Get+Data&tz=0.00&tz_label=false&tz_sign=-1&year=2026";
const eclipses = "https://eclipse.gsfc.nasa.gov/OH/OH2026.html";
const groups = [
  ["New Moon", moon, "01-18 02-17 03-19 04-17 05-16 06-15 07-14 08-12 09-11 10-10 11-09 12-09"],
  ["Full Moon", moon, "01-03 02-01 03-03 04-02 05-01 05-31 06-29 07-29 08-28 09-26 10-26 11-24 12-24"],
  ["Solar eclipse", eclipses, "02-17 08-12"],
  ["Lunar eclipse", eclipses, "03-03 08-28"],
  ["Earth perihelion", seasons, "01-03"],
  ["Earth aphelion", seasons, "07-06"],
  ["Equinox", seasons, "03-20 09-23"],
  ["Solstice", seasons, "06-21 12-21"],
  ["Mercury inferior conjunction", planets, "03-07 07-13 11-04"],
  ["Venus inferior conjunction", planets, "10-24"],
  ["Mars solar conjunction", planets, "01-09"],
  ["Jupiter opposition", planets, "01-10"],
  ["Saturn opposition", planets, "10-04"],
  ["Uranus opposition", planets, "11-25"],
  ["Neptune opposition", planets, "09-26"],
];

export const skyEvents = groups.flatMap(([event, source, dates]) =>
  dates.split(" ").map(date => ({ event, source, date: "2026-" + date })));
