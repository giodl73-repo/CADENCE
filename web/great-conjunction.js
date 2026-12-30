import { findLatest } from "./overlap-events.js";

const day = 86400000;
const conjunction = "Jupiter–Saturn conjunction";
const solstices = { jun_solstice: "June solstice", dec_solstice: "December solstice" };

export function greatConjunctionEvents(astronomy, firstYear, lastYear) {
  if (!Number.isInteger(firstYear) || !Number.isInteger(lastYear) ||
      firstYear < 1900 || lastYear > 2100 || firstYear > lastYear) {
    throw new Error("Choose an ordered year range within 1900–2100.");
  }
  const start = Date.UTC(firstYear, 0, 1);
  const end = Date.UTC(lastYear + 1, 0, 1);
  const offset = time => (astronomy.PairLongitude("Jupiter", "Saturn", new Date(time)) + 180) % 360 - 180;
  const events = [];
  const add = (event, label, time) => events.push({ event, label, time, day: time / day });
  let leftAngle = offset(start);
  for (let right = start + day; right <= end; right += day) {
    const rightAngle = offset(right);
    // Ignore a sign change at the ±180° wrap. Count a grid-point zero on the left only.
    if (leftAngle === 0) add(conjunction, conjunction, right - day);
    if (leftAngle * rightAngle < 0 && Math.abs(leftAngle - rightAngle) < 180) {
      let lower = right - day;
      let upper = right;
      while (upper - lower > 1000) {
        const middle = Math.floor((lower + upper) / 2);
        if ((offset(middle) < 0) === (leftAngle < 0)) lower = middle;
        else upper = middle;
      }
      add(conjunction, conjunction, Math.floor((lower + upper) / 2));
    }
    leftAngle = rightAngle;
  }
  for (let year = firstYear; year <= lastYear; year++) {
    const seasons = astronomy.Seasons(year);
    for (const [key, label] of Object.entries(solstices)) add("Solstice", label, seasons[key].date.getTime());
  }
  return events;
}

export function latestGreatConjunctionMatch(events, hours) {
  if (!Number.isFinite(hours) || hours < 0 || hours > 720) {
    throw new Error("Choose a maximum span from 0 to 720 hours.");
  }
  return findLatest(events, new Set([conjunction, "Solstice"]), Infinity, hours / 24);
}
