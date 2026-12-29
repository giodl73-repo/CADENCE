import { readFileSync } from 'node:fs';
import { fitPolarPhase, polarPeaks, polarSpectrum, readC04 } from '../web/polar-motion.js';

if (process.argv.length !== 3) throw new Error('Usage: node scripts/check-polar-overlap.mjs PATH_TO_IERS_C04');
const observations = readC04(readFileSync(process.argv[2], 'utf8'));
const archive = readFileSync(new URL('../web/data/modeled-events.tsv', import.meta.url), 'utf8');
const epochMjd = 40587;
const tolerances = [7, 14, 20, 27, 28, 30, 60];

function eventDays(name) {
  return archive.split(/\r?\n/).filter(line => line.startsWith(`${name} (ephemeris)\t`))
    .map(line => epochMjd + Date.parse(line.split('\t')[1]) / 86400000);
}

function compareEvents(start, end, dates, moonDays, referenceDays, widths, family) {
  const length = end - start + 1;
  const intervalMoons = moonDays.filter(day => day >= start && day <= end);
  const intervalReference = referenceDays.filter(day => day >= start && day <= end);
  const offsets = dates.map(day => day - start);
  return widths.map(tolerance => {
    const eligible = new Uint8Array(length);
    const referenceOnly = new Uint8Array(length);
    for (const referenceDay of intervalReference) {
      referenceOnly.fill(1, Math.max(0, referenceDay - start - tolerance),
        Math.min(length, referenceDay - start + tolerance + 1));
      for (const moon of intervalMoons.filter(day => Math.abs(day - referenceDay) <= tolerance)) {
        const first = Math.max(start, Math.max(moon, referenceDay) - tolerance);
        const last = Math.min(end, Math.min(moon, referenceDay) + tolerance);
        eligible.fill(1, first - start, last - start + 1);
      }
    }
    const count = shift => offsets.reduce((total, offset) => total + eligible[(offset + shift) % length], 0);
    const observed = count(0);
    const histogram = new Uint32Array(dates.length + 1);
    const referenceMatches = offsets.reduce((total, offset) => total + referenceOnly[offset], 0);
    const referenceDaysEligible = referenceOnly.reduce((total, day) => total + day, 0);
    const jointDaysEligible = eligible.reduce((total, day) => total + day, 0);
    let atLeast = 0;
    let any = 0;
    let total = 0;
    for (let shift = 0; shift < length; shift++) {
      const matches = count(shift);
      histogram[matches]++;
      any += Number(matches > 0);
      atLeast += Number(matches >= observed);
      total += matches;
    }
    if (family) {
      const tails = histogram.map((_, matches) => histogram.slice(matches).reduce((sum, n) => sum + n, 0));
      family.push(Uint32Array.from({ length }, (_, shift) => tails[count(shift)]));
    }
    return { tolerance, referenceMatches, observed, referenceDaysEligible, jointDaysEligible,
      any, atLeast, meanShiftedMatches: total / length };
  });
}

const newMoons = eventDays('New Moon');
const fullMoons = eventDays('Full Moon');
const perihelia = eventDays('Earth perihelion');
const solstices = eventDays('December solstice');
const perigees = eventDays('Moon perigee');
for (const rows of [observations, observations.filter(([mjd]) => mjd >= 51544)]) {
  const start = rows[0][0];
  const end = rows.at(-1)[0];
  const [annual, chandler] = polarPeaks(polarSpectrum(rows)).map(([period]) => period);
  const { dates } = fitPolarPhase(rows, annual, chandler, -1);
  console.log({ startMjd: start, endMjd: end, alignmentDays: dates.length, shifts: end - start + 1 });
  console.log('New Moon and Earth perihelion');
  console.table(compareEvents(start, end, dates, newMoons, perihelia, tolerances));
  console.table([
    ['Full Moon and Earth perihelion', fullMoons, perihelia],
    ['New Moon and December solstice', newMoons, solstices],
    ['Full Moon and December solstice', fullMoons, solstices],
  ].map(([events, moons, annualDays]) => ({ events, ...compareEvents(start, end, dates, moons, annualDays, [28])[0] })));
  const perigeeFamily = [];
  for (const [phase, moons] of [['New Moon', newMoons], ['Full Moon', fullMoons]]) {
    console.log(`${phase} and lunar perigee`);
    console.table(compareEvents(start, end, dates, moons, perigees, [1, 3, 7], perigeeFamily));
  }
  const observedBest = Math.min(...perigeeFamily.map(tails => tails[0]));
  const familyAtLeast = perigeeFamily[0].reduce((count, _, shift) =>
    count + Number(perigeeFamily.some(tails => tails[shift] <= observedBest)), 0);
  console.log({ perigeeFamilyAtLeast: familyAtLeast, shifts: end - start + 1 });
}
