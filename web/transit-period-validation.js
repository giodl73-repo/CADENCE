import { predictTiming, prepareTimings, scanPeriods, strongestShared } from "./transit-period-model.js";

export function chronologicalCheck(observations, split, { short, long, weighted }, fitPower) {
  const early = observations.map(rows => rows.filter(row => row.time < split));
  const late = observations.map(rows => rows.filter(row => row.time >= split));
  if (early.some(rows => rows.length < 4) || late.some(rows => rows.length < 2)) {
    throw new Error("Choose a split with at least four earlier and two later timings for each planet.");
  }
  const training = early.map(rows => prepareTimings(rows, weighted));
  const scan = scanPeriods(training, short, long, fitPower);
  const peak = scan[strongestShared(scan)];
  if (!peak) throw new Error("The earlier measurements gave no solvable shared fit.");
  const residuals = late.map((rows, index) => {
    const fit = training[index];
    let error = 0;
    let baseline = 0;
    let weights = 0;
    for (const row of rows) {
      const weight = weighted ? 1 / row.sigma ** 2 : 1;
      const prediction = predictTiming(fit, peak.period, row.time, fitPower);
      error += weight * (row.minutes - prediction) ** 2;
      baseline += weight * (row.minutes - fit.mean) ** 2;
      weights += weight;
    }
    return { earlier: early[index].length, later: rows.length, sinusoid: Math.sqrt(error / weights), flat: Math.sqrt(baseline / weights) };
  });
  return { period: peak.period, residuals };
}

export function shuffleBaseline(observations, { short, long, weighted }, fitPower, trials = 99) {
  let state = 47083;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  function maximum(rows) {
    const scan = scanPeriods(rows.map(series => prepareTimings(series, weighted)), short, long, fitPower);
    return scan[strongestShared(scan)]?.shared ?? 0;
  }
  const residuals = observations.map(rows => {
    const { mean } = prepareTimings(rows, weighted);
    return rows.map(row => (row.minutes - mean) / (weighted ? row.sigma * 1440 : 1));
  });
  const measured = maximum(observations);
  const peaks = [];
  for (let trial = 0; trial < trials; trial++) {
    const shuffled = observations.map((rows, index) => {
      const values = residuals[index].slice();
      for (let last = values.length - 1; last > 0; last--) {
        const swap = Math.floor(random() * (last + 1));
        [values[last], values[swap]] = [values[swap], values[last]];
      }
      return rows.map((row, rank) => ({
        ...row, minutes: values[rank] * (weighted ? row.sigma * 1440 : 1),
      }));
    });
    peaks.push(maximum(shuffled));
  }
  return { measured, peaks, atLeast: peaks.filter(peak => peak >= measured).length };
}
