import { matchingEnds } from "./overlap-windows.js";
import { galacticEventAges } from "./galactic-events.js";

const stepsPerMyr = 1000;
export const tick = age => Math.round(-age * stepsPerMyr);
const ageFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 3 });
export const formatAge = time => ageFormat.format(-time / stepsPerMyr);

export function modelGrid(radial, vertical, phase) {
  return [radial - 10, radial, radial + 10].flatMap(r => [vertical - 8, vertical, vertical + 8].flatMap(v =>
    [phase - 5, phase, phase + 5].map(p => ({ radial: r, vertical: v, phase: p }))));
}

export function modelEvents(type, model) {
  return galacticEventAges(type, model).map(value => {
    const time = tick(value);
    return { startDay: time, day: time };
  });
}

export function survey(scenarios, { width, guaranteed, first, last }) {
  return scenarios.map(series => matchingEnds(series, width, guaranteed, first, last));
}

export function supportBands(results) {
  const changes = new Map();
  for (const ranges of results) {
    for (const [first, last] of ranges) {
      changes.set(first, (changes.get(first) ?? 0) + 1);
      changes.set(last + 1, (changes.get(last + 1) ?? 0) - 1);
    }
  }
  const bands = [];
  let count = 0;
  let previous;
  for (const [time, delta] of [...changes].filter(([, delta]) => delta !== 0).sort((a, b) => a[0] - b[0])) {
    if (count) bands.push({ first: previous, last: time - 1, count });
    count += delta;
    previous = time;
  }
  return bands;
}

export function shiftedBaseline(scenarios, settings, trials = 99) {
  const { first, last } = settings;
  const length = last - first + 1;
  let state = 82191;
  let accepted = 0;
  let atLeast = 0;
  const observed = survey(scenarios, settings).filter(ranges => ranges.length).length;
  for (let attempt = 0; accepted < trials && attempt < trials * 20; attempt++) {
    const shifts = scenarios[0].map((_, index) => {
      if (!index) return 0;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state % length;
    });
    let split = false;
    const shifted = scenarios.map(series => series.map((records, index) =>
      records.map(record => {
        const startDay = first + ((record.startDay - first + shifts[index]) % length);
        const day = startDay + (record.day - record.startDay);
        if (day > last) split = true;
        return { startDay, day };
      })));
    if (split) continue;
    accepted++;
    if (survey(shifted, settings).filter(ranges => ranges.length).length >= observed) atLeast++;
  }
  return { accepted, atLeast, observed };
}
